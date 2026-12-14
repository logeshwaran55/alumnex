import { withBasePath } from "@/lib/basePath";

/**
 * Client helpers for logged-in content submission (Alumni Directory, Articles, News, Events, Tributes).
 * The signed session token issued by /api/users at login is kept in localStorage and sent with every request;
 * the server verifies it, so ownership can never be claimed from the browser.
 */

export const USER_TOKEN_KEY = "alumnex_user_token";
export const OPEN_LOGIN_EVENT = "alumnex_open_login";

export type ContentCategory = "alumni" | "article" | "news" | "event" | "tribute";

export const CATEGORY_LABELS: Record<ContentCategory, string> = {
  alumni: "Alumni Directory",
  article: "Alumni Articles",
  news: "Campus News",
  event: "Events & Reunions",
  tribute: "Faculty & Staff Tributes",
};

export function getUserToken(): string | null {
  try {
    return localStorage.getItem(USER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setUserToken(token: string): void {
  try {
    localStorage.setItem(USER_TOKEN_KEY, token);
  } catch {
    // storage blocked
  }
}

export function clearUserToken(): void {
  try {
    localStorage.removeItem(USER_TOKEN_KEY);
  } catch {
    // storage blocked
  }
}

export function isUserLoggedIn(): boolean {
  return Boolean(getUserToken());
}

/**
 * Gate for every Add / Upload action: returns true when a user is logged in; otherwise opens the Log In /
 * Create Account dialog and returns false.
 */
export function ensureLoggedIn(): boolean {
  if (isUserLoggedIn()) return true;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
  return false;
}

export interface ContentResult<T = any> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  code?: string;
}

async function call<T = any>(method: string, query: string, body?: unknown): Promise<ContentResult<T>> {
  const token = getUserToken();
  try {
    const res = await fetch(withBasePath(`/api/content${query}`), {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (res.status === 401) {
      // token expired / account disabled: ask the user to log in again
      clearUserToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("alumnex_auth_changed"));
        window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      }
    }
    return { ok: Boolean(res.ok && json?.success), status: res.status, data: json, error: json?.error, code: json?.code };
  } catch {
    return { ok: false, status: 0, error: "Network error. Please check your connection and try again." };
  }
}

export const createContent = (category: ContentCategory, data: Record<string, unknown>) =>
  call("POST", "", { category, data });

export const updateContent = (category: ContentCategory, id: string, data: Record<string, unknown>) =>
  call("PUT", "", { category, id, data });

export const deleteContent = (category: ContentCategory, id: string) =>
  call("DELETE", `?category=${category}&id=${encodeURIComponent(id)}`);

export interface MyContentItem {
  category: ContentCategory;
  id: string;
  title: string;
  subtitle: string;
  status: "approved" | "pending" | "rejected";
  submittedAt?: string;
  /** raw fields used to prefill the edit form */
  fields: Record<string, any>;
}

export const listMyContent = (category?: ContentCategory) =>
  call<{ items: MyContentItem[] }>("GET", `?mine=1${category ? `&category=${category}` : ""}`);
