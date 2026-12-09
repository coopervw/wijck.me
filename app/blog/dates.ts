/**
 * The one date parser. A date-only string is that calendar day at UTC midnight,
 * so it is the same instant everywhere (the RSS pubDate) and its day is read
 * back with UTC fields (see `calendarDay`). A timestamp is just that instant.
 */
export function parseDate(date: string): Date {
  return new Date(isTimestamp(date) ? date : `${date}T00:00:00Z`);
}

export function isTimestamp(date: string): boolean {
  return date.includes("T");
}

export type Day = { year: number; month: number; date: number };

/** The calendar day a post date means: UTC for a date-only string, local for a timestamp. */
export function calendarDay(date: string): Day {
  const parsed = parseDate(date);
  return isTimestamp(date)
    ? { year: parsed.getFullYear(), month: parsed.getMonth(), date: parsed.getDate() }
    : { year: parsed.getUTCFullYear(), month: parsed.getUTCMonth(), date: parsed.getUTCDate() };
}
