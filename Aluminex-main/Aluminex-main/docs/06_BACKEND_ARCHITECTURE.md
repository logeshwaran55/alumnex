# Product Requirements Document (PRD): Backend Architecture & API Engine
**Project:** PPGIT Alumnex (Alumni Digital Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Engineering Baseline  
**Scope:** Server Architecture, RESTful API Contracts, Database Connection Pooling, Security, Background Queues & Infrastructure  
**Target Audience:** Backend Engineers, DevOps / SRE, Solution Architects, QA & Security Teams  
**Last Updated:** September 2026  

---

## 1. Executive Summary & System Objectives

### 1.1 Purpose
This document defines the complete technical blueprint for the **PPGIT Alumnex Backend Infrastructure**. While the frontend currently operates with an instant reactive client-storage engine, this specification governs the transition to a enterprise-grade, highly available, and cloud-native backend capable of supporting 50,000+ alumni records, concurrent campus homecoming registration spikes, real-time job referral postings, and faculty tribute moderation.

### 1.2 Core System Metrics & SLAs
- **Availability:** 99.9% uptime SLA across all public and administrative endpoints.
- **Latency Targets:**
  - Read Requests (Profiles, Feed, Events): **p95 < 120ms** (with Redis Edge Caching).
  - Write Requests (Tribute submissions, Profile updates): **p95 < 250ms**.
- **Throughput:** Minimum 1,200 RPS (Requests Per Second) burst capacity for annual placement and reunion announcement events.
- **Data Protection:** Zero-trust administrative auth, Argon2id/bcrypt key hashing, strict CORS policies, and automated daily offsite database backups.

---

## 2. High-Level Backend Architecture

```
                               ┌────────────────────────┐
                               │   Next.js / Mobile PWA │
                               └───────────┬────────────┘
                                           │ HTTPS / TLS 1.3
                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                           Edge API Gateway & Middleware Layer                         │
│  - Cloudflare / Reverse Proxy (DDoS Protection, WAF, SSL Termination)                 │
│  - Next.js Route Handlers / Express Microservices                                     │
│  - Middleware: CORS, Security Headers (CSP, HSTS), Rate Limiter, Correlation ID       │
└──────────────────────────────────────────┬────────────────────────────────────────────┘
                                           │
         ┌─────────────────────────────────┼─────────────────────────────────┐
         ▼                                 ▼                                 ▼
┌──────────────────┐             ┌──────────────────┐             ┌──────────────────┐
│   Auth & Admin   │             │   Core Entities  │             │   Media & Assets │
│   Service        │             │   Service (CRUD) │             │   Service (S3)   │
│ - JWT Session    │             │ - Alumni Roster  │             │ - Profile Avatars│
│ - Argon2id Guard │             │ - Tributes Feed  │             │ - Throwback Pics │
│ - Rate Limiting  │             │ - Job Referrals  │             │ - Event Banners  │
└────────┬─────────┘             └────────┬─────────┘             └────────┬─────────┘
         │                                │                                │
         ▼                                ▼                                ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                Data Persistence Tier                                  │
│  - Primary DB: PostgreSQL 16+ (Managed via Supabase / AWS RDS + PgBouncer Pooler)     │
│  - Cache & Memory: Redis 7+ (Session Tokens, Leaderboards, Rate-Limit Leaky Bucket)   │
│  - Object Storage: AWS S3 / Cloudflare R2 (Presigned Uploads + WebP CDN Delivery)     │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack & Runtime Specifications

| Layer | Recommended Technology | Justification |
| :--- | :--- | :--- |
| **Server Runtime** | Node.js 20+ LTS / Next.js Serverless Route Handlers | Seamless integration with React 19 / Next.js App Router codebase. |
| **Language** | TypeScript 5+ (Strict Mode) | Full type safety matching frontend models (`/src/types/alumnex.ts`). |
| **Primary Database**| PostgreSQL 16+ | ACID compliance, JSONB document flexibility, advanced indexing. |
| **Connection Pool** | PgBouncer | Prevents database connection exhaustion during serverless cold starts. |
| **ORM / Query Layer**| Prisma ORM or Drizzle | Type-safe query generation, migrations, and automated schema syncing. |
| **In-Memory Cache** | Redis 7+ (Upstash or Redis Cloud) | Sub-millisecond latency for rate limiting, session cache, and top ranks. |
| **File Storage** | AWS S3 or Cloudflare R2 | Cost-effective media storage with zero egress fees and presigned URLs. |
| **Email & Alerts** | Resend API or Amazon SES | Transactional emails for event RSVPs and administrative login alerts. |
| **Job Queue** | BullMQ (Redis-backed) | Background image compression, CSV batch alumni imports, and email digests. |

---

## 4. API Specification & Route Handlers

All endpoints follow RESTful conventions, returning structured JSON envelopes:
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "total": 120, "timestamp": "2026-09-10T12:00:00Z" }
}
```

### 4.1 Authentication & Security Endpoints

#### `POST /api/auth/login`
- **Description:** Authenticates administrator via master password.
- **Request Body:**
  ```json
  { "password": "alumni2026" }
  ```
- **Response (200 OK):**
  Sets an `httpOnly`, `Secure`, `SameSite=Strict` cookie containing a signed JWT token (`alumnex_admin_token`, 8-hour expiry).
  ```json
  {
    "success": true,
    "message": "Authenticated successfully",
    "expiresIn": 28800
  }
  ```
- **Rate Limit:** 5 failed attempts per 15 minutes per IP address (enforced via Redis).

#### `POST /api/auth/logout`
- **Description:** Clears the HTTP-only admin session cookie.
- **Response:** `200 OK`.

#### `PUT /api/auth/change-password`
- **Description:** Updates the admin master password (requires active admin session).
- **Request Body:**
  ```json
  { "newPassword": "newSecurePassword2026" }
  ```
- **Response:** `200 OK` (hashes password with `Argon2id` or `bcrypt` before storing).

---

### 4.2 Alumni Profiles API

#### `GET /api/alumni`
- **Query Parameters:**
  - `page` (default: 1), `limit` (default: 20, max: 100)
  - `search` (name, company, role query)
  - `domain` (DeepTech / AI, FinTech, Enterprise SaaS, etc.)
  - `collegeId` (default: `'ppgit'`)
  - `sortBy` (`overallScore` | `rank` | `batchYear`)
- **Response (200 OK):** Paginated array of `AlumniProfile` records.

#### `GET /api/alumni/:id`
- **Response (200 OK):** Complete profile including `ScorecardBreakdown`, career milestones, and endorsements.

#### `POST /api/alumni` *(Admin Protected)*
- **Validation:** Zod schema validation ensuring all required fields and valid score ranges (0–100).
- **Response (201 Created):** Newly created alumni profile.

#### `PUT /api/alumni/:id` *(Admin Protected)*
- **Response (200 OK):** Updated alumni record.

#### `DELETE /api/alumni/:id` *(Admin Protected)*
- **Response (200 OK):** Confirmation of soft or hard deletion.

#### `POST /api/alumni/bulk-import` *(Admin Protected)*
- **Description:** Multipart form-data accepting a `.csv` or `.xlsx` spreadsheet of graduating batches.
- **Processing:** Dispatches an asynchronous queue job (`bulk-alumni-worker`) returning a job ID for progress polling.

---

### 4.3 Faculty Tributes API

#### `GET /api/tributes`
- **Query Parameters:** `department`, `professorName`, `page`, `limit`.
- **Response (200 OK):** Array of `StaffTributePost` records.

#### `POST /api/tributes`
- **Description:** Public submission of a faculty tribute by a verified alumnus or student.
- **Validation:** Minimum 20 characters, professor name, department, author credentials.
- **Security:** Cloudflare Turnstile / reCAPTCHA v3 verification to eliminate bot spam.

#### `POST /api/tributes/:id/celebrate`
- **Description:** Atomic upvote celebration counter.
- **Database Logic:**
  ```sql
  UPDATE staff_tributes 
  SET celebration_count = celebration_count + 1 
  WHERE id = $1 
  RETURNING celebration_count;
  ```
- **Response (200 OK):** `{ "celebrationCount": 42 }`.

---

### 4.4 Job Referrals & Careers API

#### `GET /api/jobs`
- **Query Parameters:** `domain`, `type` (`Full-time`, `Remote`, `Hybrid`), `experience`.
- **Response (200 OK):** Array of `JobReferral` listings.

#### `POST /api/jobs`
- **Validation:** Requires verified alumnus or admin access.

#### `DELETE /api/jobs/:id` *(Admin Protected)*
- **Response (200 OK):** Deletes expired or filled job listing.

---

### 4.5 Campus Events & RSVPs API

#### `GET /api/events`
- **Query Parameters:** `filter=upcoming|past`.
- **Response (200 OK):** Sorted list of summits, webinars, and reunions.

#### `POST /api/events` *(Admin Protected)*
- **Response (201 Created):** Creates official institutional event.

#### `POST /api/events/:id/rsvp`
- **Request Body:** `{ "alumniName": "...", "email": "...", "batchYear": "..." }`
- **Action:** Increments `attendeesCount`, generates a calendar invite (.ics), and sends an automated confirmation email.

---

### 4.6 Media & File Uploads API

#### `POST /api/upload/presigned-url` *(Authenticated)*
- **Description:** Generates a secure, temporary AWS S3 / Cloudflare R2 presigned PUT URL.
- **Supported File Types:** `image/jpeg`, `image/png`, `image/webp`, `image/avif`. Max size: 5MB.
- **Workflow:**
  1. Client requests presigned URL specifying MIME type and file size.
  2. Server generates presigned URL valid for 120 seconds.
  3. Client uploads directly to S3 storage (bypassing backend server memory).
  4. S3 trigger or background worker compresses and converts photo to WebP.

---

## 5. Middleware Pipeline & Request Lifecycle

```
[ Incoming Request ]
        │
        ▼
1. Trace Middleware ────────► Injects `x-request-id` (UUID v4) for end-to-end tracing.
        │
        ▼
2. CORS & Security ─────────► Verifies origin, sets HSTS, X-Content-Type-Options, CSP.
        │
        ▼
3. Rate Limiter ────────────► Checks Redis token bucket (IP / User token key).
        │
        ▼
4. Auth Middleware ─────────► Validates JWT cookie (if route matches `/api/admin/*`).
        │
        ▼
5. Validation Layer ────────► Zod schema parses & sanitizes payload (rejects invalid input).
        │
        ▼
6. Controller & Service ────► Executes transactional database queries via Prisma/PgBouncer.
        │
        ▼
[ Outgoing JSON Response ]
```

---

## 6. Database Connection Pooling & Concurrency

Serverless functions spawn and terminate rapidly, which can overwhelm traditional PostgreSQL connection limits (e.g. 100 max connections).

### 6.1 PgBouncer Configuration Strategy
```ini
[databases]
alumnex_db = host=postgres-primary.internal port=5432 dbname=alumnex

[pgbouncer]
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 25
min_pool_size = 5
reserve_pool_size = 5
reserve_pool_timeout = 5
query_timeout = 15
```

### 6.2 Prisma Client Singleton Pattern
```typescript
// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

---

## 7. Security Architecture & Threat Mitigation

| Threat Vector | Mitigation Mechanism | Implementation Detail |
| :--- | :--- | :--- |
| **Brute Force Attacks** | Redis Leaky Bucket Rate Limiting | Max 5 attempts per 15 min on `/api/auth/login`. IP lockout for 1 hour after 10 failures. |
| **SQL / NoSQL Injection** | Parameterized Queries & ORM | All queries execute through Prisma/Prepared Statements. Direct string concatenation strictly prohibited. |
| **Cross-Site Scripting (XSS)** | Input Sanitization + CSP | Stored HTML stripped with DOMPurify; strict `Content-Security-Policy` header. |
| **Session Hijacking** | Secure Cookie Attributes | JWT stored exclusively in `httpOnly`, `Secure`, `SameSite=Strict` cookies (inaccessible to JavaScript). |
| **DDoS Attacks** | Edge Reverse Proxy | Cloudflare WAF enabled with automated bot detection and JS challenge rules. |
| **Data Breach** | Encryption at Rest & In-Transit | TLS 1.3 enforced for all connections. Database storage encrypted with AES-256. |

---

## 8. Background Workers & Scheduled Cron Jobs

Configured using **BullMQ** or serverless cron triggers (e.g. Vercel Cron / AWS EventBridge):

1. **Daily Analytics Rollup (`0 0 * * *`):**
   - Recalculates alumni engagement scores based on mentorship sessions, tributes received, and profile updates.
2. **Event Reminder Dispatcher (`0 * * * *`):**
   - Polls upcoming events starting in 24 hours; triggers automated email notifications to all registered alumni.
3. **Database Health & Vacuuming (`0 3 * * 0`):**
   - Weekly automated PostgreSQL `VACUUM ANALYZE` to maintain index efficiency.

---

## 9. Telemetry, Logging & Disaster Recovery

### 9.1 Structured JSON Logging
Every API request emits structured JSON logs to standard output (captured by Datadog, Grafana Loki, or CloudWatch):
```json
{
  "timestamp": "2026-09-10T12:30:15.123Z",
  "level": "info",
  "requestId": "c4b3a1d9-7e2f-4a88-912b-3e5f2a1b9c7d",
  "method": "POST",
  "path": "/api/tributes/trib-12/celebrate",
  "statusCode": 200,
  "durationMs": 42.6,
  "ip": "203.0.113.195",
  "userAgent": "Mozilla/5.0..."
}
```

### 9.2 Disaster Recovery & Backup Plan
- **Recovery Point Objective (RPO):** **< 15 minutes** (Continuous Write-Ahead Log / WAL archiving to encrypted S3 bucket).
- **Recovery Time Objective (RTO):** **< 60 minutes** (Automated multi-AZ database failover).
- **Snapshot Retention:** Daily snapshots retained for 30 days; monthly snapshots retained for 1 year.
