import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(),
  login: text("login").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: false })
    .notNull()
    .defaultNow(),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  defaultExecutorId: text("default_executor_id").references(() => users.id, {
    onDelete: "set null",
  }),
});

export const tickets = pgTable("tickets", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: false })
    .notNull()
    .defaultNow(),
  clientId: text("client_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  executorId: text("executor_id").references(() => users.id, {
    onDelete: "set null",
  }),
  categoryId: text("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
});

export const usersRelations = relations(users, ({ many }) => ({
  ticketsAsClient: many(tickets, { relationName: "client" }),
  ticketsAsExecutor: many(tickets, { relationName: "executor" }),
}));

export const categoriesRelations = relations(categories, ({ many, one }) => ({
  tickets: many(tickets),
  defaultExecutor: one(users, {
    fields: [categories.defaultExecutorId],
    references: [users.id],
  }),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  client: one(users, {
    fields: [tickets.clientId],
    references: [users.id],
    relationName: "client",
  }),
  executor: one(users, {
    fields: [tickets.executorId],
    references: [users.id],
    relationName: "executor",
  }),
  category: one(categories, {
    fields: [tickets.categoryId],
    references: [categories.id],
  }),
}));

export const pgSchema = { users, categories, tickets };
