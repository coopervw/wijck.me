import { parseSharePrice } from "app/lib/share-price";
import { describe, expect, it } from "vitest";

// Trimmed from a real response for HUB.AX, 8 Dec 2026.
const meta = {
  regularMarketPrice: 71.43,
  regularMarketChangePercent: 1.926,
  regularMarketTime: 1796706604,
  chartPreviousClose: 70.08,
  currentTradingPeriod: { regular: { start: 1796684400, end: 1796706720 } },
};
const body = (m: object) => ({ chart: { result: [{ meta: m }] } });
const afterClose = 1796706720 * 1000 + 60_000;

describe("parseSharePrice", () => {
  it("reads the price, the move and when it traded", () => {
    expect(parseSharePrice(body(meta), afterClose)).toEqual({
      price: 71.43,
      changePercent: 1.926,
      at: new Date(1796706604 * 1000),
      closed: true,
    });
  });

  it("isn't the close while the market is still open", () => {
    expect(parseSharePrice(body(meta), 1796690000 * 1000)?.closed).toBe(false);
  });

  it("works the move out from the previous close if it isn't given", () => {
    const { regularMarketChangePercent: _, ...rest } = meta;
    expect(parseSharePrice(body(rest), afterClose)?.changePercent).toBeCloseTo(1.926, 2);
  });

  it("gives null for anything it doesn't recognise", () => {
    expect(parseSharePrice(null)).toBeNull();
    expect(parseSharePrice({ chart: { result: null, error: { code: "Not Found" } } })).toBeNull();
    expect(parseSharePrice(body({ ...meta, regularMarketPrice: "71.43" }))).toBeNull();
    expect(
      parseSharePrice(
        body({ ...meta, regularMarketChangePercent: undefined, chartPreviousClose: 0 }),
      ),
    ).toBeNull();
  });
});
