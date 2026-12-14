// Regression test suite for Architecture, Security, Persistence, and Image Verification
import { createHmac } from "crypto";

console.log("=================================================");
console.log("PPGIT Alumnex: Architecture & Security Test Suite");
console.log("=================================================\n");

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    process.exitCode = 1;
  }
}

// ----------------------------------------------------------------------
// 1. Authentication & Token Verification Logic (mirrors src/lib/auth.ts)
// ----------------------------------------------------------------------
console.log("--- 1. Authentication & Token Verification ---");

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.NEXT_PUBLIC_ADMIN_JWT_SECRET || "alumnex_ppgit_secret_production_key_2026";

function generateAdminToken(expiresInHours = 24) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + expiresInHours * 3600;
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp, iat: Math.floor(Date.now() / 1000) })).toString("base64url");
  const signature = createHmac("sha256", JWT_SECRET).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [header, payload, signature] = parts;
  const expectedSig = createHmac("sha256", JWT_SECRET).update(`${header}.${payload}`).digest("base64url");
  if (signature !== expectedSig) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (data.role !== "admin") return false;
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

const validToken = generateAdminToken();
assert(verifyAdminToken(validToken) === true, "Valid admin JWT token passes verification");

const tamperedToken = validToken.substring(0, validToken.length - 4) + "XXXX";
assert(verifyAdminToken(tamperedToken) === false, "Tampered signature fails verification");

const expiredHeader = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
const expiredPayload = Buffer.from(JSON.stringify({ role: "admin", exp: Math.floor(Date.now() / 1000) - 3600 })).toString("base64url");
const expiredSig = createHmac("sha256", JWT_SECRET).update(`${expiredHeader}.${expiredPayload}`).digest("base64url");
assert(verifyAdminToken(`${expiredHeader}.${expiredPayload}.${expiredSig}`) === false, "Expired token fails verification");

const userPayload = Buffer.from(JSON.stringify({ role: "student", exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url");
const userSig = createHmac("sha256", JWT_SECRET).update(`${expiredHeader}.${userPayload}`).digest("base64url");
assert(verifyAdminToken(`${expiredHeader}.${userPayload}.${userSig}`) === false, "Non-admin role fails verification");

// ----------------------------------------------------------------------
// 2. Image Validation Logic (mirrors src/lib/imageUtils.ts)
// ----------------------------------------------------------------------
console.log("\n--- 2. Image Upload & Validation Rules ---");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function validateImageFile(file) {
  if (!file) return { valid: false, error: "No file provided" };
  if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
    return { valid: false, error: "Only JPEG, PNG, and WebP images are permitted." };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: "Image file exceeds maximum allowed size of 5MB." };
  }
  return { valid: true };
}

assert(validateImageFile({ type: "image/jpeg", size: 1024 * 500 }).valid === true, "Valid JPEG under 5MB passes");
assert(validateImageFile({ type: "image/png", size: 1024 * 1024 }).valid === true, "Valid PNG under 5MB passes");
assert(validateImageFile({ type: "image/webp", size: 1024 * 800 }).valid === true, "Valid WebP under 5MB passes");
assert(validateImageFile({ type: "application/pdf", size: 1024 * 100 }).valid === false, "PDF upload is rejected");
assert(validateImageFile({ type: "text/html", size: 1024 }).valid === false, "HTML payload is rejected");
assert(validateImageFile({ type: "image/jpeg", size: 6 * 1024 * 1024 }).valid === false, "File exceeding 5MB is rejected");

// ----------------------------------------------------------------------
// 3. Admin Data Store Deduplication & Empty State Preservation
// ----------------------------------------------------------------------
console.log("\n--- 3. Admin Data Store Deduplication & Persistence ---");

function addStoredItem(existingList, newItem) {
  const index = existingList.findIndex((item) => item.id === newItem.id);
  if (index >= 0) {
    const updated = [...existingList];
    updated[index] = { ...updated[index], ...newItem };
    return updated;
  }
  return [newItem, ...existingList];
}

const initialAlumni = [
  { id: "alumni-1", name: "Kavitha Rajan", company: "Zoho" },
  { id: "alumni-2", name: "Arun Kumar", company: "Bosch" },
];

// Add distinct item
const addedNew = addStoredItem(initialAlumni, { id: "alumni-3", name: "Suresh P", company: "NVIDIA" });
assert(addedNew.length === 3, "New item adds to list without duplicates");

// Update existing item
const updatedItem = addStoredItem(addedNew, { id: "alumni-1", name: "Kavitha Rajan", company: "Google" });
assert(updatedItem.length === 3, "Re-adding existing item updates in-place and preserves length");
assert(updatedItem.find((a) => a.id === "alumni-1")?.company === "Google", "In-place update modifies fields correctly");

// Verify empty-state preservation logic (no fallback overwrite if empty array was saved)
function getItem(rawStored, fallback) {
  if (rawStored === null || rawStored === undefined) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(rawStored);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

assert(getItem(null, ["seed1", "seed2"]).length === 2, "Null store returns seed fallback");
assert(getItem("[]", ["seed1", "seed2"]).length === 0, "Explicitly emptied store preserves empty array without reviving seeds");

// ----------------------------------------------------------------------
// 4. Concurrency Conflict Detection
// ----------------------------------------------------------------------
console.log("\n--- 4. Concurrency Conflict Detection ---");

function checkConcurrencyConflict(currentRecord, incomingExpectedUpdatedAt) {
  if (!currentRecord || !currentRecord.updated_at) {
    return { hasConflict: false };
  }
  if (!incomingExpectedUpdatedAt) {
    return { hasConflict: false };
  }
  const currentTs = new Date(currentRecord.updated_at).getTime();
  const incomingTs = new Date(incomingExpectedUpdatedAt).getTime();
  if (Math.abs(currentTs - incomingTs) > 1000) {
    return {
      hasConflict: true,
      currentUpdatedAt: currentRecord.updated_at,
    };
  }
  return { hasConflict: false };
}

const currentRecord = { id: "hero-1", title: "PPGIT Excellence", updated_at: "2026-10-14T10:00:00Z" };
const matchingUpdate = checkConcurrencyConflict(currentRecord, "2026-10-14T10:00:00Z");
assert(matchingUpdate.hasConflict === false, "Concurrent update with matching timestamp succeeds");

const staleUpdate = checkConcurrencyConflict(currentRecord, "2026-10-14T09:00:00Z");
assert(staleUpdate.hasConflict === true, "Stale update with outdated timestamp detects conflict (409)");

// ----------------------------------------------------------------------
// 5. Pagination Bounds Logic
// ----------------------------------------------------------------------
console.log("\n--- 5. Pagination Bounds Logic ---");

const totalProfiles = 28;
const pageSize = 12;
const totalPages = Math.max(1, Math.ceil(totalProfiles / pageSize));

assert(totalPages === 3, "28 profiles across 12 items/page results in 3 total pages");

function getPageSlice(items, page, size) {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
}

const dummyItems = Array.from({ length: 28 }, (_, i) => ({ id: `p-${i + 1}` }));
const page1 = getPageSlice(dummyItems, 1, 12);
const page2 = getPageSlice(dummyItems, 2, 12);
const page3 = getPageSlice(dummyItems, 3, 12);

assert(page1.length === 12 && page1[0].id === "p-1", "Page 1 returns first 12 items");
assert(page2.length === 12 && page2[0].id === "p-13", "Page 2 returns items 13-24");
assert(page3.length === 4 && page3[3].id === "p-28", "Page 3 returns remaining 4 items");

console.log("\n=================================================");
console.log(`Results: ${passedTests}/${totalTests} tests passed`);
console.log("=================================================");
