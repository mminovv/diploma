import { relations, sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    fullName: text("full_name").notNull(),
    role: text("role", { enum: ["client", "executor", "admin"] }).notNull(),
    login: text("login").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(strftime('%s','now'))`),
  },
  (table) => ({
    loginIdx: uniqueIndex("users_login_unique").on(table.login),
  }),
);

export const categories = sqliteTable("categories", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  defaultExecutorId: text("default_executor_id").references(() => users.id, {
    onDelete: "set null",
  }),
});

export const tickets = sqliteTable("tickets", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status", { enum: ["new", "done"] }).notNull().default("new"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(strftime('%s','now'))`),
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

export const sqliteSchema = { users, categories, tickets };
