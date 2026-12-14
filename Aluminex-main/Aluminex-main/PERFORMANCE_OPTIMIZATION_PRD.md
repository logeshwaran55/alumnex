# Product Requirements Document (PRD): Performance Engineering, Image Optimization & Caching Strategy
**Project:** PPGIT Alumnex (Alumni Digital Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Engineering Baseline  
**Scope:** Core Web Vitals (CWV), Image Processing Pipeline, Multi-Tier Caching, Bundle Optimization & Database Query Acceleration  
**Target Audience:** Frontend Engineers, Backend Engineers, DevOps / SRE, Performance Architects & QA Leads  
**Last Updated:** September 2026  

---

## 1. Executive Summary & Core Web Vitals (CWV) Targets

### 1.1 Objective
Collegiate alumni platforms encounter distinct traffic patterns: steady daily usage punctuated by massive traffic spikes during annual homecomings, faculty retirement tributes, campus placements, and alumni awards. The **PPGIT Alumnex Performance Architecture** guarantees instantaneous page transitions, zero visual layout shift, low battery and memory overhead on mobile devices, and lightning-fast media delivery across 3G, 4G, and 5G connections.

### 1.2 Quantitative Service Level Objectives (SLOs)

| Metric | Industry Benchmark | PPGIT Alumnex Target | Measurement Tool | Impact |
| :--- | :---: | :---: | :--- | :--- |
| **LCP (Largest Contentful Paint)** | `< 2.5s` | **`< 1.2s`** | Lighthouse / Chrome UX Report | User perceives instant page load |
| **INP (Interaction to Next Paint)** | `< 200ms` | **`< 45ms`** | Chrome RUM Telemetry | Buttons and filters react immediately |
| **CLS (Cumulative Layout Shift)** | `< 0.1` | **`< 0.02`** | Chrome UX Report | Zero jarring jumps when images load |
| **FCP (First Contentful Paint)** | `< 1.8s` | **`< 0.8s`** | Web Vitals API | Rapid first feedback to user |
| **TTFB (Time to First Byte)** | `< 800ms` | **`< 120ms`** | Edge CDN Telemetry | Fast edge cache response |
| **Total JavaScript Bundle (Gzip)**| `< 350KB` | **`< 145KB`** | Webpack / Next Bundle Analyzer | Fast parsing on low-power devices |
| **Lighthouse Performance Score** | `> 85` | **`>= 96 / 100`** | CI/CD Automated Audit | Top SEO and UX ranking |

---

## 2. Next-Gen Image Processing Pipeline

Images comprise over 72% of total platform bandwidth due to alumni portraits, campus retrospective photo galleries, and institutional banners.

```
┌────────────────────────┐
│  Client Image Request  │
└───────────┬────────────┘
            │ Accept: image/avif,image/webp
            ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Edge Image Optimization Engine                       │
│  - Inspects User-Agent & Device Pixel Ratio (DPR 1x, 2x, 3x)           │
│  - Selects optimal format: AVIF (preferred) -> WebP -> Compressed JPEG │
│  - Dynamically resizes to requested viewport width                     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌──────────────────────────────┐          ┌──────────────────────────────┐
│  Edge CDN Cache Hit (98%)    │          │  Cache Miss / Transform (2%) │
│  - Returns cached image      │          │  - Fetches source (S3 / CDN) │
│  - Response time: < 25ms     │          │  - Sharp / WebP compilation  │
│  - Immutable 1-year headers  │          │  - Writes to Edge Cache      │
└──────────────────────────────┘          └──────────────────────────────┘
```

### 2.1 Image Format Negotiation
1. **AVIF (AV1 Image File Format):**
   - Delivered to modern browsers (Chrome 85+, Safari 16+, Firefox 93+).
   - **50% to 65% smaller** than JPEG at identical structural similarity (SSIM).
2. **WebP:**
   - Fallback for older browsers. 30% smaller than legacy JPEG.
3. **Quality Level:**
   - Default set to `qualities: [75, 85]` in `next.config.ts`. Quality 75 provides visually lossless output while reducing byte size by 40% compared to default quality 100.

### 2.2 Layout Shift Prevention (CLS = 0)
To completely prevent content jumping when images load:
- Every image container must enforce explicit aspect ratios:
  - Profile Avatars: `aspect-square` (`w-16 h-16` or `w-12 h-12`).
  - Faculty Tributes & Campus News: `aspect-[16/9]` or `aspect-[4/3]`.
- Use Next.js `placeholder="blur"` with Low-Quality Image Placeholders (LQIP base64 data URLs) to display a smooth emerald/slate gradient before the high-res image resolves.

### 2.3 Image Component Standards
```tsx
import Image from "next/image";

// 1. Above-the-fold Hero / Banner (High Priority)
<Image
  src="/images/ppg-tech-campus.jpg"
  alt="PPG Institute of Technology Campus"
  fill
  priority={true}
  fetchPriority="high"
  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
  className="object-cover"
/>

// 2. Below-the-fold Alumni Avatars (Lazy Loaded with Blur)
<Image
  src={alumnus.avatarUrl}
  alt={alumnus.name}
  width={80}
  height={80}
  loading="lazy"
  placeholder="blur"
  blurDataURL="data:image/svg+xml;base64,..."
  className="rounded-full object-cover"
/>
```

---

## 3. Multi-Tier Caching Architecture

```
[ User Request ]
       │
       ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Tier 1: Browser / Client Cache (HTTP Headers + Local Storage)         │
│  - Static Hashed Assets: Cache-Control: max-age=31536000, immutable    │
│  - SWR (Stale-While-Revalidate) on client queries                      │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Cache Miss
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Tier 2: Global Edge CDN Cache (Cloudflare / Vercel Edge)              │
│  - Static HTML / ISR pages cached worldwide across 300+ Edge nodes     │
│  - Tag-based invalidation: revalidateTag('alumni') on admin mutation   │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Cache Miss
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Tier 3: In-Memory Server Cache (Redis Cluster)                       │
│  - Leaderboard rankings (top 100 scored alumni)                        │
│  - Active session tokens (sub-millisecond validation)                  │
│  - Database query result cache (TTL: 10 mins)                          │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Cache Miss
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Tier 4: Relational Database (PostgreSQL via PgBouncer)                │
│  - Indexed B-tree queries execution                                   │
└────────────────────────────────────────────────────────────────────────┘
```

### 3.1 HTTP Header Caching Matrix

| Resource Type | Cache-Control Header | Invalidation Strategy |
| :--- | :--- | :--- |
| **Static Bundles (`/_next/static/*`)** | `public, max-age=31536000, immutable` | Content-hash based (automatic on rebuild) |
| **Self-Hosted Web Fonts** | `public, max-age=31536000, immutable` | Never changes |
| **Optimized Images (`/_next/image*`)**| `public, max-age=604800, stale-while-revalidate=86400` | S3 versioning |
| **Public API Data (`/api/alumni`)** | `public, s-maxage=60, stale-while-revalidate=300` | On-demand cache tag revalidation |
| **Admin Endpoints (`/api/admin/*`)** | `private, no-cache, no-store, must-revalidate` | Always dynamic (zero caching) |

### 3.2 Tagged Cache Invalidation Pattern
When an administrator modifies an alumni profile or posts an event in `/admin`, targeted cache invalidation occurs instantly without purging unrelated pages:

```typescript
// src/app/api/alumni/route.ts
import { revalidateTag } from "next/cache";

export async function POST(req: Request) {
  // 1. Create or update profile in DB
  const newProfile = await db.alumni.create({ ... });

  // 2. Invalidate cache tags instantly across Edge CDN
  revalidateTag("alumni-roster");
  revalidateTag("alumni-leaderboard");

  return Response.json({ success: true, data: newProfile });
}
```

---

## 4. JavaScript, CSS & Bundle Optimization

### 4.1 Zero-Cost Dynamic Imports (Code-Splitting)
Heavy interactive modals and admin controls must not block the initial critical rendering path:

```tsx
import dynamic from "next/dynamic";

// Modals are code-split and loaded only when triggered
const SubmitTributeModal = dynamic(
  () => import("@/components/modals/SubmitTributeModal").then((mod) => mod.SubmitTributeModal),
  { ssr: false }
);

const GlobalSearchModal = dynamic(
  () => import("@/components/modals/GlobalSearchModal").then((mod) => mod.GlobalSearchModal),
  { ssr: false }
);
```

### 4.2 Web Font Optimization (`next/font/google`)
External font calls to `fonts.googleapis.com` incur blocking DNS lookups and TLS handshakes. All fonts in PPGIT Alumnex are:
- **Self-Hosted at Build Time:** Fonts (Plus Jakarta Sans, Outfit, Space Grotesk) downloaded and hosted directly on the application server.
- **`font-display: swap`:** Prevents Flash of Invisible Text (FOIT); text renders immediately in system font and smoothly swaps when the font file finishes parsing.
- **Zero External Requests:** Zero outbound network calls to third-party font servers.

### 4.3 Icon Tree-Shaking (Lucide Icons)
- Direct barrel imports from `lucide-react` are compiled down to individual component trees.
- Unused icons are eliminated during build time by Next.js and SWC minifiers.

---

## 5. Database Query Acceleration

### 5.1 Efficient Indexing Plan
To support sub-20ms queries across 50,000+ alumni profiles:

```sql
-- 1. Accelerates Directory multi-filter searches (College + Domain)
CREATE INDEX idx_alumni_college_domain ON alumni_profiles(college_id, domain);

-- 2. Accelerates Leaderboard ordering (High to Low Score)
CREATE INDEX idx_alumni_score_desc ON alumni_profiles(overall_score DESC);

-- 3. Accelerates Department Tribute lookup
CREATE INDEX idx_tributes_dept_date ON staff_tributes(department, created_at DESC);

-- 4. Full-Text Search Index for quick search modal
CREATE INDEX idx_alumni_search_vector ON alumni_profiles 
USING GIN (to_tsvector('english', name || ' ' || company || ' ' || current_role));
```

### 5.2 Keyset (Cursor-Based) Pagination
Traditional `OFFSET 1000 LIMIT 20` forces the database to scan and discard 1,000 rows. PPGIT Alumnex uses **Keyset Pagination** for infinite scrolling:
```sql
-- High-performance cursor pagination
SELECT id, name, company, current_role, overall_score, avatar_url
FROM alumni_profiles
WHERE (overall_score, id) < ($last_score, $last_id)
ORDER BY overall_score DESC, id DESC
LIMIT 20;
```

---

## 6. Network & Transport Protocols

1. **HTTP/3 over QUIC:**
   - Eliminates Head-of-Line blocking over mobile networks.
   - 0-RTT (Zero Round Trip Time) connection resumption when switching between Wi-Fi and mobile data.
2. **Modern Compression (Brotli):**
   - Brotli level 6 compression enabled on reverse proxy for HTML, JS, CSS, and JSON payloads (18% smaller payload than standard Gzip).
3. **103 Early Hints:**
   - Pre-sends `Link: </css/...>; rel=preload` headers to the client while the server is rendering dynamic database queries.

---

## 7. Client-Side Rendering & Memory Optimization

1. **Memoization Guardrails:**
   - Heavy filter operations in `/directory` and `/admin` use `useMemo`:
     ```tsx
     const filteredAlumni = useMemo(() => {
       if (!searchTerm.trim()) return alumniList;
       const q = searchTerm.toLowerCase();
       return alumniList.filter(
         (a) => a.name.toLowerCase().includes(q) || a.company.toLowerCase().includes(q)
       );
     }, [alumniList, searchTerm]);
     ```
2. **Debounced Disk Writes (`localStorage`):**
   - Rapid administrative edits or tribute celebrations are debounced by 250ms to prevent browser main-thread locking caused by synchronous storage operations.

---

## 8. Continuous Performance Auditing (CI/CD Pipeline)

### 8.1 Automated Performance Budget Gate
Every Pull Request must pass an automated GitHub Actions Lighthouse CI check. The build fails if:
- LCP exceeds **1.5s**.
- Total bundle size increases by more than **10KB**.
- Accessibility or Best Practices score drops below **95**.

```yaml
# .github/workflows/lighthouse-budget.yml
name: Performance Budget Audit
on: [pull_request]
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Audit Core Web Vitals
        uses: treosh/lighthouse-ci-action@v11
        with:
          urls: |
            http://localhost:3000/
            http://localhost:3000/directory
            http://localhost:3000/admin
          budgetPath: ./lighthouse-budget.json
          uploadArtifacts: true
```

### 8.2 Real User Monitoring (RUM) Integration
Captures field data from real mobile and desktop alumni visits using Next.js `useReportWebVitals`:
```typescript
// src/app/reportWebVitals.ts
export function reportWebVitals(metric: any) {
  if (metric.label === "web-vital") {
    // Send metric to analytics endpoint (Datadog, PostHog, or Google Analytics)
    console.debug(`[CWV] ${metric.name}: ${metric.value.toFixed(2)}ms`);
  }
}
```
