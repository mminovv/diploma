import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db/client";
import { categories, users } from "@/db/schema";
import { eq } from "drizzle-orm";

const schema = z.object({
  name: z.string().min(2).max(120),
  defaultExecutorId: z.string().uuid().optional().or(z.literal("")).transform((v) => v || null),
});

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ message: "Только администратор" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Неверные данные" }, { status: 400 });
  }

  const { name, defaultExecutorId } = parsed.data;
  const client = db as any;

  const [dupe] = await client.select().from(categories).where(eq(categories.name, name)).limit(1);
  if (dupe) {
    return NextResponse.json({ message: "Категория уже существует" }, { status: 409 });
  }

  if (defaultExecutorId) {
    const [exec] = await client.select().from(users).where(eq(users.id, defaultExecutorId)).limit(1);
    if (!exec) {
      return NextResponse.json({ message: "Исполнитель не найден" }, { status: 404 });
    }
  }

  const [created] = await client
    .insert(categories)
    .values({ name, defaultExecutorId })
    .returning({ id: categories.id, name: categories.name, defaultExecutorId: categories.defaultExecutorId });

  revalidateTag("categories");
  return NextResponse.json({ category: created });
}
