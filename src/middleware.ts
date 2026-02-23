import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const PROTECTED = ["/dashboard", "/api/tickets"];
const AUTH_ONLY = ["/login", "/demo"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("session_token")?.value;
  let session: unknown = null;

  if (token) {
    try {
      const secret = new TextEncoder().encode(
        process.env.AUTH_SECRET || "dev-secret-change-me",
      );
      const verified = await jwtVerify(token, secret);
      session = verified.payload;
    } catch (e) {
      session = null;
    }
  }

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY.some((p) => pathname.startsWith(p));

  if (isProtected && !session) {
    const url = new URL("/login", request.url);
    return NextResponse.redirect(url);
  }

  if (isAuthOnly && session) {
    const url = new URL("/dashboard", request.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/login", "/demo"],
};
