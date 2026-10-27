import { and, count, gte, lt, sql, sum } from "drizzle-orm";
import type { Request, Response } from "express";
import type { Category } from "../constants";
import { db } from "../db";
import { expenses } from "../db/schema";
import { MONTH_REGEX, currentMonth, monthRange } from "../utils/month";

const round2 = (n: number) => Math.round(n * 100) / 100;

// GET /stats or GET /stats?month=2026-10
export async function getStats(req: Request, res: Response) {
  const month =
    req.query.month === undefined ? currentMonth() : req.query.month;

  if (typeof month !== "string" || !MONTH_REGEX.test(month)) {
    res.status(400).json({ error: "month must be in YYYY-MM format" });
    return;
  }

  const { year, monthIndex, start, end, daysInMonth } = monthRange(month);
  const inMonth = and(gte(expenses.date, start), lt(expenses.date, end));

  // Days 1-7 -> 0, 8-14 -> 1, 15-21 -> 2, 22-28 -> 3, 29-31 -> 4
  const weekBucket =
    sql<number>`floor((extract(day from ${expenses.date}) - 1) / 7)`.mapWith(
      Number,
    );

  const [categoryRows, weekRows] = await Promise.all([
    db
      .select({
        category: expenses.category,
        amount: sum(expenses.amount).mapWith(Number),
        count: count(),
      })
      .from(expenses)
      .where(inMonth)
      .groupBy(expenses.category),

    db
      .select({
        week: weekBucket,
        amount: sum(expenses.amount).mapWith(Number),
      })
      .from(expenses)
      .where(inMonth)
      .groupBy(weekBucket),
  ]);

  const total = round2(categoryRows.reduce((s, r) => s + r.amount, 0));
  const totalCount = categoryRows.reduce((s, r) => s + r.count, 0);

  const byCategory = categoryRows
    .map((r) => ({
      category: r.category as Category,
      amount: round2(r.amount),
      percent: total > 0 ? round2((r.amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const weekCount = Math.ceil(daysInMonth / 7);
  const weekly = Array.from({ length: weekCount }, () => 0);
  weekRows.forEach((r) => {
    const index = Math.min(r.week, weekCount - 1);
    weekly[index] = round2(weekly[index] + r.amount);
  });

  // For the current month, average over the days so far; otherwise over the whole month
  const now = new Date();
  const isCurrentMonth =
    year === now.getFullYear() && monthIndex === now.getMonth();
  const daysElapsed = isCurrentMonth ? now.getDate() : daysInMonth;

  res.json({
    month,
    total,
    count: totalCount,
    avgPerDay: round2(total / daysElapsed),
    byCategory,
    weekly,
  });
}
