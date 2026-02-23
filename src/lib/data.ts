import { db } from "@/db/client";
import { categories, tickets, users } from "@/db/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { Role } from "./auth";

export type TicketRow = {
  id: string;
  title: string;
  description: string;
  status: "new" | "done";
  createdAt: number;
  category: { id: string; name: string };
  client: { id: string; fullName: string };
  executor: { id: string | null; fullName: string | null };
};

async function getUserMap(ids: string[]) {
  if (ids.length === 0) return {} as Record<string, { id: string; fullName: string }>;
  const client = db as any;
  const rows = (await client
    .select({ id: users.id, fullName: users.fullName })
    .from(users)
    .where(inArray(users.id, ids))) as { id: string; fullName: string }[];
  return Object.fromEntries(rows.map((u) => [u.id, u]));
}

const _getCategoriesWithDefaults = unstable_cache(
  async () => {
    const client = db as any;
    const rows = (await client
      .select({
        id: categories.id,
        name: categories.name,
        defaultExecutorId: categories.defaultExecutorId,
      })
      .from(categories)
      .orderBy(categories.name)) as {
      id: string;
      name: string;
      defaultExecutorId: string | null;
    }[];

    const executorIds = rows
      .map((r) => r.defaultExecutorId)
      .filter((v): v is string => Boolean(v));
    const executorMap = await getUserMap(executorIds);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      defaultExecutor: row.defaultExecutorId
        ? executorMap[row.defaultExecutorId] ?? null
        : null,
    }));
  },
  ["categories"],
  { tags: ["categories"] },
);

export async function getCategoriesWithDefaults() {
  return _getCategoriesWithDefaults();
}

const _getTicketsForUser = unstable_cache(
  async (userId: string, role: Role): Promise<TicketRow[]> => {
    const client = db as any;
    const rows = (await client
      .select({
        id: tickets.id,
        title: tickets.title,
        description: tickets.description,
        status: tickets.status,
        createdAt: tickets.createdAt,
        categoryId: tickets.categoryId,
        clientId: tickets.clientId,
        executorId: tickets.executorId,
        categoryName: categories.name,
      })
      .from(tickets)
      .leftJoin(categories, eq(tickets.categoryId, categories.id))
      .orderBy(desc(tickets.createdAt))) as {
      id: string;
      title: string;
      description: string;
      status: TicketRow["status"];
      createdAt: number | Date;
      categoryId: string | null;
      clientId: string;
      executorId: string | null;
      categoryName: string | null;
    }[];

    const filtered = rows.filter((row) => {
      if (role === "admin") return true;
      if (role === "executor") return row.executorId === userId;
      return row.clientId === userId;
    });

    const userIds = Array.from(
      new Set(
        filtered.flatMap((t) =>
          [t.clientId, t.executorId].filter((v): v is string => Boolean(v)),
        ),
      ),
    );
    const userMap = await getUserMap(userIds);

    return filtered.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as TicketRow["status"],
      createdAt:
        typeof row.createdAt === "number"
          ? row.createdAt
          : Math.floor(new Date(row.createdAt).getTime() / 1000),
      category: { id: row.categoryId!, name: row.categoryName ?? "" },
      client: {
        id: row.clientId!,
        fullName: userMap[row.clientId!]?.fullName ?? "",
      },
      executor: {
        id: row.executorId,
        fullName: row.executorId ? userMap[row.executorId]?.fullName ?? "" : null,
      },
    }));
  },
  ["tickets"],
  { tags: ["tickets"] },
);

export async function getTicketsForUser({
  userId,
  role,
}: {
  userId: string;
  role: Role;
}): Promise<TicketRow[]> {
  return _getTicketsForUser(userId, role);
}

const _getUsersByRole = unstable_cache(
  async (role: Role) => {
    const client = db as any;
    return client
      .select({ id: users.id, fullName: users.fullName })
      .from(users)
      .where(eq(users.role, role))
      .orderBy(users.fullName);
  },
  ["users-by-role"],
  { tags: ["users"] },
);

export async function getUsersByRole(role: Role) {
  return _getUsersByRole(role);
}

const _getUserDirectory = unstable_cache(
  async () => {
    const client = db as any;
    return client
      .select({
        id: users.id,
        fullName: users.fullName,
        role: users.role,
        login: users.login,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(users.fullName);
  },
  ["user-directory"],
  { tags: ["users"] },
);

export async function getUserDirectory() {
  return _getUserDirectory();
}
