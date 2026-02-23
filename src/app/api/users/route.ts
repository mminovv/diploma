import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/password";

const bodySchema = z.object({
  fullName: z.string().min(2),
  role: z.enum(["client", "executor", "admin"]),
  login: z.string().min(3),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ message: "Только администратор" }, { status: 403 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Неверные данные" }, { status: 400 });
  }

  const { fullName, role, login, password } = parsed.data;
  const client = db as any;
  const [existing] = await client.select().from(users).where(eq(users.login, login)).limit(1);
  if (existing) {
    return NextResponse.json({ message: "Логин уже занят" }, { status: 409 });
  }

  const [created] = await client
    .insert(users)
    .values({
      fullName,
      role,
      login,
      passwordHash: await hashPassword(password),
    })
    .returning({ id: users.id, fullName: users.fullName, role: users.role, login: users.login });

  revalidateTag("users");
  return NextResponse.json({ user: created });
}
