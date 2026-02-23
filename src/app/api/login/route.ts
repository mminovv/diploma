import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/password";
import { createSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.login || !body?.password) {
    return NextResponse.json({ message: "Укажите логин и пароль" }, { status: 400 });
  }

  const client = db as any;
  const [user] = await client.select().from(users).where(eq(users.login, body.login)).limit(1);
  if (!user) {
    return NextResponse.json({ message: "Неверные учетные данные" }, { status: 401 });
  }

  const ok = await verifyPassword(body.password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ message: "Неверные учетные данные" }, { status: 401 });
  }

  await createSessionCookie({ userId: user.id, role: user.role });

  return NextResponse.json({ success: true });
}
