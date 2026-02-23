import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db/client";
import { tickets } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const status = body?.status;
  if (status !== "new" && status !== "done") {
    return NextResponse.json({ message: "Некорректный статус" }, { status: 400 });
  }

  const client = db as any;
  const [ticket] = await client.select().from(tickets).where(eq(tickets.id, id)).limit(1);
  if (!ticket) return NextResponse.json({ message: "Не найдено" }, { status: 404 });

  if (user.role === "executor" && ticket.executorId !== user.id) {
    return NextResponse.json({ message: "Нет доступа" }, { status: 403 });
  }
  if (user.role === "client" && ticket.clientId !== user.id) {
    return NextResponse.json({ message: "Нет доступа" }, { status: 403 });
  }

  await client.update(tickets).set({ status }).where(eq(tickets.id, id));

  revalidateTag("tickets");
  return NextResponse.json({ success: true });
}
