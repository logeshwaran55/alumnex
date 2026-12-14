/**
 * PPGIT Alumnex - Express Backend API Server
 * Architecture: PostgreSQL/Supabase -> Prisma/DB Pool -> Express API -> React
 * Compliant with BACKEND_PRD.md specification.
 */

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const app = express();
const PORT = process.env.PORT || 5000;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bvzpofufzswehhfzzohs.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));

function getHeaders() {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
  };
}

// 1. Alumni Endpoints
app.get("/api/alumni", async (req, res) => {
  try {
    const { domain, collegeId, search, status } = req.query;
    const approvalStatus = status || "approved";
    
    let url = `${SUPABASE_URL}/rest/v1/alumni_profiles?select=*,scorecard:scorecards(*),endorsement:college_endorsements(*),careerMilestones:career_milestones(*)&order=rank.asc`;
    if (approvalStatus !== "all") {
      url += `&approval_status=eq.${approvalStatus}`;
    }
    if (collegeId && collegeId !== "all") {
      url += `&college_id=eq.${collegeId}`;
    }

    const response = await fetch(url, { headers: getHeaders() });
    let data = await response.json();

    if (search && typeof search === "string" && search.trim()) {
      const q = search.toLowerCase().trim();
      data = data.filter((a) =>
        (a.name || "").toLowerCase().includes(q) ||
        (a.company || "").toLowerCase().includes(q) ||
        (a.current_role || "").toLowerCase().includes(q) ||
        (a.domain || "").toLowerCase().includes(q)
      );
    }

    if (domain && domain !== "All Domains") {
      data = data.filter((a) => a.domain === domain);
    }

    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/alumni/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/alumni_profiles?id=eq.${encodeURIComponent(id)}&select=*,scorecard:scorecards(*),endorsement:college_endorsements(*),careerMilestones:career_milestones(*)`,
      { headers: getHeaders() }
    );
    const data = await response.json();
    if (!data || data.length === 0) {
      return res.status(404).json({ success: false, error: "Alumnus not found" });
    }
    res.json({ success: true, data: data[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Articles Endpoints
app.get("/api/articles", async (req, res) => {
  try {
    const { status } = req.query;
    const approvalStatus = status || "approved";
    let url = `${SUPABASE_URL}/rest/v1/alumni_articles?select=*&order=published_date.desc`;
    if (approvalStatus !== "all") {
      url += `&approval_status=eq.${approvalStatus}`;
    }
    const response = await fetch(url, { headers: getHeaders() });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Events Endpoints
app.get("/api/events", async (req, res) => {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/events?select=*&order=event_date.asc`, {
      headers: getHeaders(),
    });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Staff Tributes Endpoints
app.get("/api/tributes", async (req, res) => {
  try {
    const { status } = req.query;
    const approvalStatus = status || "approved";
    let url = `${SUPABASE_URL}/rest/v1/staff_tributes?select=*&order=date.desc`;
    if (approvalStatus !== "all") {
      url += `&approval_status=eq.${approvalStatus}`;
    }
    const response = await fetch(url, { headers: getHeaders() });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. News / Dispatches Endpoints
app.get("/api/news", async (req, res) => {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/news_items?select=*&order=date.desc`, {
      headers: getHeaders(),
    });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Job Referrals Endpoints
app.get("/api/jobs", async (req, res) => {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/job_referrals?select=*&order=posted_date.desc`, {
      headers: getHeaders(),
    });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Hero Platform Metrics
app.get("/api/metrics", async (req, res) => {
  try {
    const [alumniRes, jobsRes, eventsRes, articlesRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/alumni_profiles?select=id&approval_status=eq.approved`, { headers: getHeaders() }),
      fetch(`${SUPABASE_URL}/rest/v1/job_referrals?select=id`, { headers: getHeaders() }),
      fetch(`${SUPABASE_URL}/rest/v1/events?select=id`, { headers: getHeaders() }),
      fetch(`${SUPABASE_URL}/rest/v1/alumni_articles?select=id&approval_status=eq.approved`, { headers: getHeaders() }),
    ]);

    const alumni = alumniRes.ok ? await alumniRes.json() : [];
    const jobs = jobsRes.ok ? await jobsRes.json() : [];
    const events = eventsRes.ok ? await eventsRes.json() : [];
    const articles = articlesRes.ok ? await articlesRes.json() : [];

    res.json({
      success: true,
      metrics: {
        alumniCount: alumni.length,
        referralsCount: jobs.length,
        eventsCount: events.length,
        articlesCount: articles.length,
        departmentsCount: 8,
        endowmentAmount: "₹85 Lakh+",
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default app;

if (process.env.NODE_ENV !== "test" && process.argv[1] && process.argv[1].includes("server/index.js")) {
  app.listen(PORT, () => {
    console.log(`🚀 ALUMNEX Express API Server running on port ${PORT}`);
  });
}
