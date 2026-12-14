import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAuth } from "@/lib/auth";
import {
  getAttendanceRequestsFromDb,
  updateAttendanceRequestInDb,
  deleteRejectedAttendanceRequestFromDb,
} from "@/lib/serverAttendanceStore";
import { EVENT_ATTENDANCE_STAR_BONUS } from "@/lib/algorithms/scorecardAlgorithm";
import { awardEventAttendance } from "@/lib/serverAttendanceReward";
import { fetchProfileDirectory, verifyRequest } from "@/lib/serverAttendanceMatch";

/**
 * GET /api/admin/attendance-requests
 * Fetch all attendance requests with optional status and search filtering.
 */
export async function GET(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Valid administrative session required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || "all";
    const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

    const { requests: rawRequests, fromSupabase, tableExists } = await getAttendanceRequestsFromDb();

    // Live verification of every submission (name AND email) against the Alumni Directory
    const directory = await fetchProfileDirectory();
    const requests = await Promise.all(
      rawRequests.map(async (r) => {
        const verification = verifyRequest(r, directory);
        // Heal requests that were stored as unmatched before the profile (or its email) existed
        if (r.status === "Pending" && verification.status === "verified" && r.matchStatus !== "matched" && r.matchStatus !== "manually_linked") {
          await updateAttendanceRequestInDb(r.id, { alumniId: verification.profileId, matchStatus: "matched" });
          return { ...r, alumniId: verification.profileId, matchStatus: "matched" as const, verification };
        }
        return { ...r, verification };
      })
    );

    let filtered = requests;

    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (r) => r.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (searchQuery) {
      filtered = filtered.filter((r) =>
        [r.fullName, r.email, r.eventName, r.collegeName].some((v) =>
          (v || "").toLowerCase().includes(searchQuery)
        )
      );
    }

    return NextResponse.json({
      success: true,
      requests: filtered,
      total: requests.length,
      fromSupabase,
      tableExists,
      emailColumnReady: directory.emailColumnReady,
    });
  } catch (err: any) {
    console.error("GET /api/admin/attendance-requests error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch attendance requests." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/attendance-requests
 * Actions: "approve" | "reject"
 * Enforces admin authorization, prevents duplicate approvals, and prevents duplicate rewards.
 */
export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Valid administrative session required." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const action = String(body.action || "").toLowerCase();
    const requestId = String(body.requestId || "").trim();
    const overrideAlumniId = body.overrideAlumniId ? String(body.overrideAlumniId).trim() : null;
    const adminNotes = body.adminNotes ? String(body.adminNotes).trim() : null;
    const adminId = body.adminId ? String(body.adminId) : "Admin";

    if (!requestId) {
      return NextResponse.json(
        { success: false, error: "Request ID is required." },
        { status: 400 }
      );
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { success: false, error: "Action must be either 'approve' or 'reject'." },
        { status: 400 }
      );
    }

    // 1. Fetch current request state
    const { requests } = await getAttendanceRequestsFromDb();
    const targetRequest = requests.find((r) => r.id === requestId);

    if (!targetRequest) {
      return NextResponse.json(
        { success: false, error: "Attendance request not found." },
        { status: 404 }
      );
    }

    // 2. Prevent repeated approvals (Idempotency)
    if (action === "approve" && targetRequest.status === "Approved") {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        status: "Approved",
        message: "This attendance request was already approved previously.",
      });
    }

    // 3. Handle REJECTION workflow
    if (action === "reject") {
      // An approved request already paid its reward; it cannot be turned into a rejection afterwards.
      if (targetRequest.status === "Approved") {
        return NextResponse.json(
          { success: false, code: "ALREADY_APPROVED", error: "This request was already approved and cannot be rejected." },
          { status: 409 }
        );
      }
      const updatedReq = await updateAttendanceRequestInDb(requestId, {
        status: "Rejected",
        adminNotes: adminNotes || targetRequest.adminNotes || "Rejected by administrator.",
        reviewedBy: adminId,
        reviewedAt: new Date().toISOString(),
      });

      if (!updatedReq.success) {
        return NextResponse.json(
          { success: false, error: updatedReq.error || "The database could not save the rejection. Please try again." },
          { status: 502 }
        );
      }

      try {
        revalidatePath("/");
        revalidatePath("/directory");
      } catch {}

      return NextResponse.json({
        success: true,
        status: "Rejected",
        message: `Attendance request for "${targetRequest.fullName}" has been rejected. Zero rating points awarded.`,
        request: updatedReq.updated || { ...targetRequest, status: "Rejected" },
      });
    }

    // 4. Handle APPROVAL workflow
    // Verify name AND email against the Alumni Directory right now (never trust a stored status).
    // Only a verified match can be approved; an admin may explicitly link a profile by hand (overrideAlumniId).
    const directory = await fetchProfileDirectory();
    let targetAlumniId: string;
    const isManualLink = Boolean(overrideAlumniId);

    if (overrideAlumniId) {
      if (!directory.profiles.some((p) => p.id === overrideAlumniId)) {
        return NextResponse.json(
          { success: false, code: "PROFILE_NOT_FOUND", error: "The selected alumni profile was not found in the database." },
          { status: 404 }
        );
      }
      targetAlumniId = overrideAlumniId;
    } else {
      const verification = verifyRequest(targetRequest, directory);
      if (verification.status !== "verified" || !verification.profileId) {
        return NextResponse.json(
          {
            success: false,
            code: verification.status === "name_mismatch" ? "NAME_MISMATCH" : "EMAIL_NOT_FOUND",
            error: `Cannot approve: ${verification.message} Fix the profile, or link the correct profile manually in Details.`,
          },
          { status: 422 }
        );
      }
      targetAlumniId = verification.profileId;
    }

    // Award exactly +0.5 ★ to the matching profile. The reward ledger (unique per alumnus + event, i.e. per email +
    // event) guarantees a second approval for the same event and email can never pay out again.
    // For an automatically matched request the profile's email must equal the submitted email.
    const award = await awardEventAttendance({
      alumniId: targetAlumniId,
      eventName: targetRequest.eventName,
      eventDate: targetRequest.eventDate,
      requestId: targetRequest.id,
      approvedBy: adminId,
      expectedEmail: isManualLink ? undefined : targetRequest.email,
      expectedName: isManualLink ? undefined : targetRequest.fullName,
    });

    if (!award.ok) {
      return NextResponse.json(
        { success: false, code: award.code, error: award.error },
        { status: award.status }
      );
    }

    const alumnusData = { name: award.alumnusName };
    const newRating = award.rating;
    const isDuplicateEvent = !award.awarded;
    const starBonusAwarded = award.awarded ? EVENT_ATTENDANCE_STAR_BONUS : 0;

    // 5. Update Attendance Request Status to Approved (the reward is already safely recorded in the ledger)
    const updateResult = await updateAttendanceRequestInDb(requestId, {
      status: "Approved",
      alumniId: targetAlumniId,
      matchStatus: isManualLink ? "manually_linked" : "matched",
      adminNotes: adminNotes || targetRequest.adminNotes || "Approved by administrator.",
      reviewedBy: adminId,
      reviewedAt: new Date().toISOString(),
    });

    if (!updateResult.success) {
      // The reward is already recorded in the ledger, so retrying the approval is safe (it can never pay twice).
      return NextResponse.json(
        {
          success: false,
          code: "STATUS_NOT_SAVED",
          error: "The reward was recorded, but the request status could not be saved. Please click Approve again to finish.",
        },
        { status: 502 }
      );
    }

    try {
      revalidatePath("/");
      revalidatePath("/directory");
    } catch {}

    return NextResponse.json({
      success: true,
      status: "Approved",
      starBonusAwarded,
      newRating,
      isDuplicateEvent,
      message: isDuplicateEvent
        ? `Attendance approved! Notice: Alumnus already received attendance reward for "${targetRequest.eventName}" previously (rating remains ${newRating.toFixed(1)}★).`
        : `Attendance approved! Awarded +0.5★ to ${alumnusData.name || targetRequest.fullName} (New rating: ${newRating.toFixed(1)}/10.0★).`,
      request: updateResult.updated || {
        ...targetRequest,
        status: "Approved",
        alumniId: targetAlumniId,
      },
    });
  } catch (err: any) {
    console.error("POST /api/admin/attendance-requests approval error:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during approval processing." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/attendance-requests?id=<requestId>
 * Permanently deletes a REJECTED request. Pending and Approved requests are protected (409).
 */
export async function DELETE(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Valid administrative session required." },
        { status: 401 }
      );
    }

    const requestId = (new URL(req.url).searchParams.get("id") || "").trim();
    if (!requestId) {
      return NextResponse.json({ success: false, error: "Request ID is required." }, { status: 400 });
    }

    const { requests } = await getAttendanceRequestsFromDb();
    const target = requests.find((r) => r.id === requestId);
    if (!target) {
      return NextResponse.json({ success: false, error: "Attendance request not found." }, { status: 404 });
    }
    if (target.status !== "Rejected") {
      return NextResponse.json(
        {
          success: false,
          code: "ONLY_REJECTED_CAN_BE_DELETED",
          error: `Only rejected requests can be deleted. This request is ${target.status}.`,
        },
        { status: 409 }
      );
    }

    const result = await deleteRejectedAttendanceRequestFromDb(requestId);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Could not delete the request." }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Rejected request deleted permanently." });
  } catch (err: any) {
    console.error("DELETE /api/admin/attendance-requests error:", err);
    return NextResponse.json({ success: false, error: "An unexpected error occurred while deleting the request." }, { status: 500 });
  }
}
