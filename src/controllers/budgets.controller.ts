import type { Request, Response } from "express";
import { isCategory } from "../constants";
import { db } from "../db";
import { budgets } from "../db/schema";

// GET /budgets -> { Food: 150, Transport: 40, ... }
export async function getBudgets(_req: Request, res: Response) {
  const rows = await db.select().from(budgets);
  res.json(Object.fromEntries(rows.map((r) => [r.category, r.monthlyLimit])));
}

// PUT /budgets/:category   body: { "limit": 200 }
export async function setBudget(req: Request, res: Response) {
  const { category } = req.params;
  const { limit } = req.body ?? {};

  if (!isCategory(category)) {
    res.status(400).json({ error: "unknown category" });
    return;
  }
  if (typeof limit !== "number" || !isFinite(limit) || limit < 0) {
    res.status(400).json({ error: "limit must be a number, 0 or greater" });
    return;
  }

  await db
    .insert(budgets)
    .values({ category, monthlyLimit: limit })
    .onConflictDoUpdate({
      target: budgets.category,
      set: { monthlyLimit: limit },
    });

  res.json({ category, limit });
}
