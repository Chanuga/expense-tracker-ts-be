export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Date range for a "YYYY-MM" string: start is inclusive, end is exclusive. */
export function monthRange(month: string) {
  const [year, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end =
    m === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(m + 1).padStart(2, "0")}-01`;
  const daysInMonth = new Date(year, m, 0).getDate();

  return { year, monthIndex: m - 1, start, end, daysInMonth };
}
