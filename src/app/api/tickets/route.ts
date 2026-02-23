import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db/client";
import { categories, tickets, users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "client") {
    return NextResponse.json({ message: "Только для клиентов" }, { status: 401 });
  }

  const formData = await req.formData();
  const title = formData.get("title")?.toString() ?? "";
  const description = formData.get("description")?.toString() ?? "";
  const categoryId = formData.get("categoryId")?.toString() ?? "";

  if (!title || !description || !categoryId) {
    return NextResponse.json({ message: "Заполните поля" }, { status: 400 });
  }

  const client = db as any;
  const [category] = await client.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
  if (!category) {
    return NextResponse.json({ message: "Категория не найдена" }, { status: 404 });
  }

  let executorId: string | null = null;
  if (category.defaultExecutorId) {
    const [exec] = await client.select().from(users).where(eq(users.id, category.defaultExecutorId)).limit(1);
    executorId = exec?.id ?? null;
  }

  await client.insert(tickets).values({
    title,
    description,
    clientId: user.id,
    categoryId,
    executorId,
  });

  revalidateTag("tickets");
  return NextResponse.json({ success: true });
}
