import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/(www\.)?thecampusnova\.com$/,
  /^https:\/\/.*\.thecampusnova\.com$/,
  /^http:\/\/localhost:(3000|3001|3002)$/,
];

function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false;
  return ALLOWED_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));
}

export function middleware(request: NextRequest) {
  const origin = request.headers.get("origin");

  // Handle CORS preflight (OPTIONS)
  if (request.method === "OPTIONS") {
    const preflightHeaders = new Headers();
    if (origin && isOriginAllowed(origin)) {
      preflightHeaders.set("Access-Control-Allow-Origin", origin);
      preflightHeaders.set("Access-Control-Allow-Credentials", "true");
    } else {
      preflightHeaders.set("Access-Control-Allow-Origin", "https://www.thecampusnova.com");
      preflightHeaders.set("Access-Control-Allow-Credentials", "true");
    }
    preflightHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
    preflightHeaders.set(
      "Access-Control-Allow-Headers",
      "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization"
    );
    preflightHeaders.set("Access-Control-Max-Age", "86400");
    return new NextResponse(null, { status: 204, headers: preflightHeaders });
  }

  // /alumnex is handled by basePath in next.config.ts
  const response = NextResponse.next();

  // Security Headers: allow iframe embedding exclusively from CampusNova and self
  response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'self' https://www.thecampusnova.com https://thecampusnova.com https://*.thecampusnova.com http://localhost:3000 http://localhost:3001;"
  );

  // CORS headers for incoming requests
  if (origin && isOriginAllowed(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  } else {
    response.headers.set("Access-Control-Allow-Origin", "https://www.thecampusnova.com");
    response.headers.set("Access-Control-Allow-Credentials", "true");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
