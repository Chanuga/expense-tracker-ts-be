import {
  date,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  amount: numeric("amount", {
    precision: 12,
    scale: 2,
    mode: "number",
  }).notNull(),
  category: text("category").notNull(),
  date: date("date", { mode: "string" }).notNull(), // "YYYY-MM-DD"
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const budgets = pgTable("budgets", {
  category: text("category").primaryKey(),
  monthlyLimit: numeric("monthly_limit", {
    precision: 12,
    scale: 2,
    mode: "number",
  }).notNull(),
});
