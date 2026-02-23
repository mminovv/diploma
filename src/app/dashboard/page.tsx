import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { Dashboard } from "./ui";
import {
  getCategoriesWithDefaults,
  getTicketsForUser,
  getUserDirectory,
  getUsersByRole,
} from "@/lib/data";

export default async function DashboardPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/api/logout");

  const [categories, tickets, executors, userDirectory] = await Promise.all([
    getCategoriesWithDefaults(),
    getTicketsForUser({ userId: user.id, role: user.role }),
    getUsersByRole("executor"),
    user.role === "admin" ? getUserDirectory() : Promise.resolve([]),
  ]);

  return (
    <Dashboard
      user={user}
      categories={categories}
      tickets={tickets}
      executors={executors}
      userDirectory={userDirectory}
    />
  );
}
