import { NextRequest, NextResponse } from "next/server";
import { insertAttendanceRequestToDb, getAttendanceRequestsFromDb } from "@/lib/serverAttendanceStore";
import { normalizeEventName } from "@/lib/serverAttendanceReward";
import { fetchProfileDirectory, verifyRequest, normalizeEmail } from "@/lib/serverAttendanceMatch";
import { COLLEGES_DATA } from "@/data/mockData";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Names/emails are stored exactly as the profile comparison will see them (trimmed, single spaces, lowercase email)
    const fullName = String(body.fullName || "").trim().replace(/\s+/g, " ");
    const email = normalizeEmail(String(body.email || ""));
    const collegeName = String(body.collegeName || "PPG Institute of Technology").trim();
    const eventName = String(body.eventName || "").trim();
    const eventDate = String(body.eventDate || "").trim();
    const eventTime = String(body.eventTime || "").trim();

    // Field Validations
    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { success: false, error: "Please provide your full legal name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid, active email address." },
        { status: 400 }
      );
    }

    if (!collegeName) {
      return NextResponse.json(
        { success: false, error: "Please provide or select your collegiate institution name." },
        { status: 400 }
      );
    }

    if (!eventName || eventName.length < 3) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid event name (at least 3 characters)." },
        { status: 400 }
      );
    }

    if (!eventDate) {
      return NextResponse.json(
        { success: false, error: "Please provide the event date." },
        { status: 400 }
      );
    }

    if (!eventTime) {
      return NextResponse.json(
        { success: false, error: "Please provide the event time." },
        { status: 400 }
      );
    }

    // Match Alumni Profile by verified email or explicit ID
    // CRITICAL: Do NOT match by name alone! If email does not match, mark as unmatched for manual admin review.
    let matchedAlumniId: string | null = null;
    let matchStatus: "matched" | "unmatched" = "unmatched";

    // Verify BOTH email and name against the Alumni Directory. Only a fully verified submission is linked to a profile;
    // anything else stays unmatched for admin review (never matched by name alone, never by wildcard).
    const directory = await fetchProfileDirectory();
    const verification = verifyRequest({ fullName, email }, directory);
    if (verification.status === "verified" && verification.profileId) {
      matchedAlumniId = verification.profileId;
      matchStatus = "matched";
    }

    // One request per email + event: refuse a second Pending/Approved submission for the same event
    const normEvent = normalizeEventName(eventName);
    const { requests: existingRequests } = await getAttendanceRequestsFromDb();
    const duplicate = existingRequests.find(
      (r) =>
        (r.email || "").trim().toLowerCase() === email &&
        normalizeEventName(r.eventName) === normEvent &&
        r.status !== "Rejected"
    );
    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_REQUEST",
          error:
            duplicate.status === "Approved"
              ? "Attendance for this event has already been approved for this email address."
              : "An attendance request for this event and email address is already pending admin approval.",
        },
        { status: 409 }
      );
    }

    // Insert Request into Database
    const result = await insertAttendanceRequestToDb({
      fullName,
      email,
      collegeName,
      eventName,
      eventDate,
      eventTime,
      alumniId: matchedAlumniId,
      matchStatus,
    });

    if (!result.success) {
      const duplicate = result.error === "DUPLICATE_REQUEST";
      return NextResponse.json(
        {
          success: false,
          code: duplicate ? "DUPLICATE_REQUEST" : "STORE_FAILED",
          error: duplicate
            ? "An attendance request for this event and email address already exists."
            : "We could not save your request right now. Please try again in a moment.",
        },
        { status: duplicate ? 409 : 503 }
      );
    }

    return NextResponse.json({
      success: true,
      requestId: result.request.id,
      status: "Pending",
      // match result is intentionally not returned: the public form must not reveal which emails have profiles
      message:
        "Your event attendance request has been submitted successfully and is pending admin approval. Once verified, +0.5 ★ will be awarded to your Alumni Directory rating.",
    });
  } catch (err: any) {
    console.error("POST /api/events/attendance error:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while processing your attendance request." },
      { status: 500 }
    );
  }
}
