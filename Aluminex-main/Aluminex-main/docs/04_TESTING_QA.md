# Quality Assurance & Testing Strategy Specification
**Project:** PPGIT Alumnex (Alumni Digital Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Quality Baseline  
**File:** `TESTING.md`  
**Scope:** Unit Testing, Component Testing, End-to-End (E2E) Journeys, Security Verification, Performance Audits & CI Quality Gates  
**Last Updated:** September 2026  

---

## 1. Executive Summary & Quality Principles

### 1.1 Quality Philosophy
The **PPGIT Alumnex Quality Assurance (QA) Framework** follows a rigorous testing pyramid designed to ensure zero regressions across alumni rosters, real-time data synchronization, faculty tribute celebrations, and password-protected administrative operations.

```
                  ┌────────────────────────┐
                  │    E2E / User Flows    │  (Playwright / Cypress)
                  │   Critical Journeys    │  ~15% of Test Suite
                  ├────────────────────────┤
                  │   Integration Tests    │  (React Testing Library + MSW)
                  │  Component & State Sync│  ~35% of Test Suite
                  ├────────────────────────┤
                  │       Unit Tests       │  (Vitest / Jest)
                  │ Logic, Algorithms, DB  │  ~50% of Test Suite
                  └────────────────────────┘
```

### 1.2 Quality Gates & Target Coverage
- **Unit & Business Logic Coverage:** **>= 90%** (Scorecard algorithms, data store adapters, input sanitizers).
- **Component & State Coverage:** **>= 80%** (Form modals, card filters, tribute celebration clap states).
- **Critical Flow E2E Coverage:** **100%** (Admin login, password change, alumni CRUD, tribute submission).
- **Automated Accessibility:** **100% WCAG 2.1 AA** compliance via `axe-core`.
- **Lighthouse CI Performance Gate:** Minimum **95/100** score on desktop and mobile.

---

## 2. Test Architecture & Tooling Stack

| Testing Layer | Framework / Tool | Purpose |
| :--- | :--- | :--- |
| **Test Runner** | Vitest / Jest | Ultra-fast unit testing with native TypeScript & ESM support. |
| **Component Testing** | React Testing Library (@testing-library/react) | User-centric DOM testing simulating real clicks, typing, and focus. |
| **E2E Automation** | Playwright | Multi-browser headless automation (Chromium, WebKit, Firefox, Mobile Viewports). |
| **API / Network Mocking**| Mock Service Worker (MSW) | Intercepts HTTP requests for deterministic offline integration tests. |
| **Accessibility (a11y)** | jest-axe / Lighthouse CI | Automated WCAG 2.1 contrast, ARIA role, and screen-reader checks. |
| **Load & Stress Testing**| k6 / Artillery | Simulates 1,500+ concurrent users for placement and reunion spikes. |

---

## 3. Granular Test Suites & Verification Scenarios

### 3.1 Admin Authentication & Security (`AdminLoginGate.tsx`)

| Test ID | Test Scenario | Input / Action | Expected Result |
| :---: | :--- | :--- | :--- |
| **AUTH-01** | Initial Gate Display | Navigate to `/admin` without active session | Admin dashboard is hidden; password login card is rendered with autofocus. |
| **AUTH-02** | Correct Master Password | Enter `alumni2026` and submit | Confetti triggers, `sessionStorage` sets `ppgit_admin_auth_status: "true"`, Dashboard opens. |
| **AUTH-03** | Incorrect Password | Enter `wrongpass123` and submit | Card shakes with error: `"Invalid password. Please try again."`, input refocuses. |
| **AUTH-04** | Empty Input Validation | Click "Unlock Admin Portal" with empty field | Validation message: `"Please enter the admin password"`. |
| **AUTH-05** | Password Visibility Toggle | Click the Eye / EyeOff icon | `<input type="password">` switches to `<input type="text">` and vice-versa. |
| **AUTH-06** | Auto-Fill Convenience | Click "alumni2026" quick chip | Password input automatically populates with active master password. |
| **AUTH-07** | Session Persistence | Refresh browser while logged into `/admin` | Session persists; dashboard remains visible without prompting for password. |
| **AUTH-08** | Admin Logout Flow | Click "Log Out" button in dashboard header | Session token cleared from `sessionStorage`; page returns to login gate. |
| **AUTH-09** | Change Master Password | Open "Change Password", enter `newKey99` | `localStorage` updates; subsequent logins succeed only with `newKey99`. |

---

### 3.2 Alumni Directory & Scorecard Rubric (`adminDataStore.ts` & `AlumniCard.tsx`)

| Test ID | Test Scenario | Input / Action | Expected Result |
| :---: | :--- | :--- | :--- |
| **ALUM-01** | Scorecard Calculation | Sum: Leadership (28) + Mentorship (25) + Impact (24) + Support (18) | `overallScore` strictly computes to `95/100`. |
| **ALUM-02** | Score Boundary Guard | Input score `115` or `-10` | Error: Score must be constrained between `0` and `100`. |
| **ALUM-03** | Real-Time Search Filter | Type `"NVIDIA"` into directory search bar | Filters list to only alumni working at NVIDIA or with role matching query. |
| **ALUM-04** | Domain Filter Switching | Click `"DeepTech / AI"` badge filter | Only displays profiles belonging to the DeepTech / AI domain enum. |
| **ALUM-05** | Empty Search State | Search for `"xyznonexistentalumnus"` | Displays friendly empty state: `"No alumni profiles match your search criteria"`. |
| **ALUM-06** | Profile CRUD Lifecycle | Create custom alumnus in `/admin`, verify in `/directory` | Record renders immediately on both pages without requiring full page reload. |

---

### 3.3 Faculty Tributes Feed & Reaction Counter (`StaffTributeFeed.tsx`)

| Test ID | Test Scenario | Input / Action | Expected Result |
| :---: | :--- | :--- | :--- |
| **TRIB-01** | Form Validation | Submit tribute with 10 characters | Error: Story retrospective must be at least 20 characters. |
| **TRIB-02** | Successful Submission | Fill professor name, department, author, and story | Tribute added to store; toast notification `"Tribute published"` displayed. |
| **TRIB-03** | Atomic Celebration Clap | Click the celebration applause icon | Counter increments from `N` to `N + 1`; button changes to active filled state. |
| **TRIB-04** | Cross-Tab Sync | Clap for tribute in Tab A | Tab B receives `DATA_SYNC_EVENT` and increments tally instantaneously. |

---

### 3.4 Campus Events & Career Referrals (`EventsSection.tsx` & `ReferralBoardPreview.tsx`)

| Test ID | Test Scenario | Input / Action | Expected Result |
| :---: | :--- | :--- | :--- |
| **EVT-01** | Filter Upcoming Meets | Toggle between "Upcoming" and "Past" | Accurately segments annual homecomings vs past archives. |
| **EVT-02** | RSVP Registration Counter | Submit RSVP modal with valid email | `attendeesCount` increases by 1; success confirmation displayed. |
| **JOB-01** | Job Referral Creation | Admin submits new software engineer vacancy | Job opens immediately in career hub with alumni referee badge. |
| **JOB-02** | Domain Tagging | Filter jobs by `"Enterprise SaaS"` | Hides core engineering jobs, shows SaaS vacancies. |

---

### 3.5 Mobile Responsiveness & Touch Ergonomics

| Test ID | Viewport | Target Device | Verification Criteria |
| :---: | :--- | :--- | :--- |
| **MOBI-01** | `320px × 568px` | iPhone SE (Compact) | No horizontal scroll overflow; headline scales cleanly; inputs do not clip. |
| **MOBI-02** | `375px × 812px` | iPhone 14/15/16 | Tap targets >= 44×44px; hamburger menu drawer slides in smoothly; bottom padding clears home bar. |
| **MOBI-03** | `768px × 1024px` | iPad Portrait | 2-Column grid renders symmetrically; navigation bar transitions appropriately. |
| **MOBI-04** | `1440px × 900px` | Laptop Desktop | 4-Column showcase grid; horizontal sticky header; hover effects operational. |

---

## 4. Automated Test Implementation Examples

### 4.1 Unit Test: Scorecard Algorithm & Admin Store (`test/scorecard.test.ts`)
```typescript
import { describe, it, expect } from "vitest";
import { calculateOverallScore, validateScorecard } from "@/lib/scorecardEngine";

describe("Alumni Scorecard Algorithm", () => {
  it("computes exact composite score from breakdown components", () => {
    const breakdown = {
      leadershipInnovation: 28, // max 30
      mentorshipContribution: 25, // max 25
      industryImpact: 24, // max 25
      almaMaterSupport: 18, // max 20
    };
    
    const score = calculateOverallScore(breakdown);
    expect(score).toBe(95);
  });

  it("rejects out-of-bounds score components", () => {
    const invalidBreakdown = {
      leadershipInnovation: 35, // exceeds max 30
      mentorshipContribution: 10,
      industryImpact: 10,
      almaMaterSupport: 10,
    };
    
    expect(() => validateScorecard(invalidBreakdown)).toThrowError(
      "Leadership & Innovation score cannot exceed 30"
    );
  });
});
```

### 4.2 Component Test: Admin Login Gate (`test/AdminLoginGate.test.tsx`)
```tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";

describe("<AdminLoginGate />", () => {
  it("renders password input and rejects invalid submissions", async () => {
    const handleSuccess = vi.fn();
    render(<AdminLoginGate onSuccess={handleSuccess} />);

    const passwordInput = screen.getByPlaceholderText(/enter admin password/i);
    const submitBtn = screen.getByRole("button", { name: /unlock admin portal/i });

    // 1. Submit incorrect password
    fireEvent.change(passwordInput, { target: { value: "incorrectPass" } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/invalid password/i)).toBeInTheDocument();
      expect(handleSuccess).not.toHaveBeenCalled();
    });
  });

  it("accepts master password 'alumni2026' and triggers success callback", async () => {
    const handleSuccess = vi.fn();
    render(<AdminLoginGate onSuccess={handleSuccess} />);

    const passwordInput = screen.getByPlaceholderText(/enter admin password/i);
    const submitBtn = screen.getByRole("button", { name: /unlock admin portal/i });

    // 2. Submit valid master password
    fireEvent.change(passwordInput, { target: { value: "alumni2026" } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleSuccess).toHaveBeenCalledTimes(1);
    });
  });
});
```

### 4.3 End-to-End Test: Full Admin Journey (`e2e/admin-journey.spec.ts`)
```typescript
import { test, expect } from "@playwright/test";

test.describe("Admin Authentication & Management Journey", () => {
  test("authenticates with master password, creates alumni, and logs out", async ({ page }) => {
    // 1. Navigate to Admin
    await page.goto("http://localhost:3000/admin");

    // 2. Verify Login Gate is visible
    const passwordInput = page.locator("#admin-password");
    await expect(passwordInput).toBeVisible();

    // 3. Test wrong password
    await passwordInput.fill("wrongKey");
    await page.getByRole("button", { name: /unlock admin portal/i }).click();
    await expect(page.locator("text=Invalid password")).toBeVisible();

    // 4. Test correct password
    await passwordInput.fill("alumni2026");
    await page.getByRole("button", { name: /unlock admin portal/i }).click();

    // 5. Verify Dashboard opens
    await expect(page.locator("text=PPGIT Alumni Administration Central")).toBeVisible();
    await expect(page.getByRole("button", { name: /log out/i })).toBeVisible();

    // 6. Test Logout
    await page.getByRole("button", { name: /log out/i }).click();
    await expect(page.locator("#admin-password")).toBeVisible();
  });
});
```

---

## 5. Performance & Accessibility (a11y) Verification

### 5.1 Automated Accessibility Audit (Axe-Core)
```typescript
import { render } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import Header from "@/components/layout/Header";

expect.extend(toHaveNoViolations);

it("ensures Header has zero accessibility violations", async () => {
  const { container } = render(<Header onOpenSearch={() => {}} onOpenJoinModal={() => {}} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### 5.2 Lighthouse CI Command Checklist
```bash
# Run local production build
npm run build
npm run start

# Execute Lighthouse CI audit across core routes
npx lhci autorun --collect.url="http://localhost:3000" --collect.url="http://localhost:3000/directory"
```

---

## 6. Execution Commands Reference

Add the following scripts to `package.json` for running the test suites:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:a11y": "vitest run test/a11y.test.ts"
  }
}
```

---

## 7. Quality Gate Checklist for Release

Before any production release, all items must be checked:

- [ ] **Unit Tests Passing:** 100% of unit tests pass with zero warnings.
- [ ] **E2E Smoke Tests:** Playwright passes across Chromium, Safari, and Mobile Viewports.
- [ ] **Password Gate Security:** Verified `alumni2026` unlocks dashboard; non-authenticated requests blocked.
- [ ] **No Console Errors:** Zero unhandled exceptions or React hydration mismatches in DevTools.
- [ ] **Zero Layout Shifts:** CLS score verified `< 0.02` across all pages.
- [ ] **Data Sync Integrity:** Adding an item in `/admin` immediately reflects in public directory tabs without page refreshes.
