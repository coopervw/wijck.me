import { parseDate } from "app/blog/dates";
import { formatDate } from "app/blog/utils";
import { buildRssFeed } from "app/rss/feed";
import { afterEach, describe, expect, it } from "vitest";

const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = originalTz;
  }
});

const post = (publishedAt: string) => ({
  slug: "x",
  content: "x",
  metadata: { title: "x", publishedAt, summary: "x", draft: false },
});
const pubDate = (publishedAt: string) =>
  /<pubDate>(.*)<\/pubDate>/.exec(buildRssFeed([post(publishedAt)]))?.[1];

// UTC-12 to UTC+14: the calendar day and the feed's instant must hold in all of them.
const zones = ["Pacific/Kiritimati", "Australia/Sydney", "UTC", "America/New_York", "Etc/GMT+12"];

describe("one date parser", () => {
  it("reads a date-only string as UTC midnight and a timestamp as its instant", () => {
    expect(parseDate("2024-08-02").toISOString()).toBe("2024-08-02T00:00:00.000Z");
    expect(parseDate("2024-08-02T10:00:00Z").toISOString()).toBe("2024-08-02T10:00:00.000Z");
  });

  it.each(zones)("keeps the rendered day and the RSS pubDate the same in %s", (zone) => {
    process.env.TZ = zone;

    expect(formatDate("2024-08-02")).toBe("2 August 2024");
    expect(formatDate("2024-01-01")).toBe("1 January 2024");
    expect(formatDate("2024-12-31")).toBe("31 December 2024");
    expect(pubDate("2024-08-02")).toBe("Fri, 02 Aug 2024 00:00:00 GMT");
    expect(pubDate("2024-08-02T09:30:00Z")).toBe("Fri, 02 Aug 2024 09:30:00 GMT");
  });

  it.each(zones)("counts relative age by calendar day in %s", (zone) => {
    process.env.TZ = zone;
    const now = new Date(2024, 7, 3, 12);

    expect(formatDate("2024-08-02", true, now)).toBe("2 August 2024 (1d ago)");
    expect(formatDate("2024-07-03", true, now)).toBe("3 July 2024 (1mo ago)");
    expect(formatDate("2024-08-03", true, now)).toBe("3 August 2024 (Today)");
  });
});
