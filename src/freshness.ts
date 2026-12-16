/** Whole calendar days from an ISO date ("2026-12-09") to `today`'s local date. */
export function daysOld(isoDate: string, today: Date): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(y, m - 1, d)) / 86_400_000);
}
