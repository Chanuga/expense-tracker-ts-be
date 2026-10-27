import { and, desc, eq, gte, lt } from "drizzle-orm";
import type { Request, Response } from "express";
import { CATEGORIES, isCategory } from "../constants";
import { db } from "../db";
import { expenses } from "../db/schema";

// The app expects id as a string
const toDto = (row: typeof expenses.$inferSelect) => ({
  id: String(row.id),
  title: row.title,
  amount: row.amount,
  category: row.category,
  date: row.date,
});

// GET /expenses or GET /expenses?month=2026-10
export async function getExpenses(req: Request, res: Response) {
  const { month } = req.query;

  let where;
  if (month !== undefined) {
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      res.status(400).json({ error: "month must be in YYYY-MM format" });
      return;
    }

    const [year, m] = month.split("-").map(Number);
    const start = `${month}-01`;
    const end =
      m === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(m + 1).padStart(2, "0")}-01`;
    where = and(gte(expenses.date, start), lt(expenses.date, end));
  }

  const rows = await db
    .select()
    .from(expenses)
    .where(where)
    .orderBy(desc(expenses.date), desc(expenses.id));

  res.json(rows.map(toDto));
}

// POST /expenses
export async function createExpense(req: Request, res: Response) {
  const { title, amount, category, date } = req.body ?? {};

  if (typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ error: "title is required" });
    return;
  }
  if (typeof amount !== "number" || !isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: "amount must be a number greater than 0" });
    return;
  }
  if (!isCategory(category)) {
    res
      .status(400)
      .json({ error: `category must be one of: ${CATEGORIES.join(", ")}` });
    return;
  }
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: "date must be in YYYY-MM-DD format" });
    return;
  }

  const [created] = await db
    .insert(expenses)
    .values({ title: title.trim(), amount, category, date })
    .returning();

  res.status(201).json(toDto(created));
}

// DELETE /expenses/:id
export async function deleteExpense(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "invalid id" });
    return;
  }

  const deleted = await db
    .delete(expenses)
    .where(eq(expenses.id, id))
    .returning({ id: expenses.id });

  if (deleted.length === 0) {
    res.status(404).json({ error: "expense not found" });
    return;
  }

  res.status(204).end();
}
