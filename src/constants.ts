export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_LIMITS: Record<Category, number> = {
  Food: 150,
  Transport: 40,
  Shopping: 50,
  Bills: 100,
  Other: 30,
};

export const isCategory = (value: unknown): value is Category =>
  typeof value === "string" &&
  (CATEGORIES as readonly string[]).includes(value);
