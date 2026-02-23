import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export type Role = "client" | "executor" | "admin";

const SESSION_COOKIE = "session_token";
const encoder = new TextEncoder();

function getSecretKey() {
  const secret = process.env.AUTH_SECRET || "dev-secret-change-me";
  return encoder.encode(secret);
}

export type SessionPayload = {
  userId: string;
  role: Role;
};

export async function createSessionCookie(payload: SessionPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionFromCookie(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const verified = await jwtVerify(token, getSecretKey());
    return verified.payload as SessionPayload;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await getSessionFromCookie();
  if (!session) return null;
  const client = db as any;
  const [user] = await client
    .select({
      id: users.id,
      fullName: users.fullName,
      role: users.role,
      login: users.login,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  return user ?? null;
}
