import * as sqlite from "./schema.sqlite";
import * as pg from "./schema.pg";

const url = process.env.DATABASE_URL || "";
export const dialect = url.startsWith("postgres") ? "pg" : "sqlite" as const;

// Export tables aligned with chosen dialect
export const users = dialect === "pg" ? pg.users : sqlite.users;
export const categories = dialect === "pg" ? pg.categories : sqlite.categories;
export const tickets = dialect === "pg" ? pg.tickets : sqlite.tickets;

// Relations are only needed for query builder typing; export matching set
export const usersRelations = dialect === "pg" ? pg.usersRelations : sqlite.usersRelations;
export const categoriesRelations = dialect === "pg" ? pg.categoriesRelations : sqlite.categoriesRelations;
export const ticketsRelations = dialect === "pg" ? pg.ticketsRelations : sqlite.ticketsRelations;

// Schema object for drizzle() config
export const schema = dialect === "pg" ? pg : sqlite;
