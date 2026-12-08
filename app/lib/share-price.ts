/**
 * HUB24's share price on the ASX, for the blurb on the home page.
 *
 * It comes from Yahoo Finance's chart endpoint: free and keyless, but not an
 * official API, so anything unexpected gives null and the blurb shows plain
 * "HUB24" instead. Next.js keeps a fetched price for 15 minutes; Cloudflare
 * holds the page longer, until `make invalidate` runs after the close each
 * weekday (see the README).
 */
const SOURCE = "https://query1.finance.yahoo.com/v8/finance/chart/HUB.AX?range=1d&interval=1d";
const KEEP_SECONDS = 900;

export type SharePrice = {
  /** In AUD. */
  price: number;
  /** Change on the previous close, in percent: 1.93 is up 1.93%. */
  changePercent: number;
  /** When the price was last traded. */
  at: Date;
  /** The day's trading is over, so this is the close. */
  closed: boolean;
};

const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/** Read Yahoo's chart response; null if it isn't the shape we expect. */
export function parseSharePrice(body: unknown, now = Date.now()): SharePrice | null {
  // biome-ignore lint/suspicious/noExplicitAny: an untrusted response, checked field by field below
  const meta = (body as any)?.chart?.result?.[0]?.meta;
  if (!meta) return null;
  const { regularMarketPrice: price, regularMarketTime: time } = meta;
  const previous = meta.chartPreviousClose ?? meta.previousClose;
  const changePercent = finite(meta.regularMarketChangePercent)
    ? meta.regularMarketChangePercent
    : finite(previous) && previous > 0 && finite(price)
      ? ((price - previous) / previous) * 100
      : undefined;
  if (!finite(price) || !finite(time) || !finite(changePercent)) return null;
  const end = meta.currentTradingPeriod?.regular?.end;
  return {
    price,
    changePercent,
    at: new Date(time * 1000),
    closed: finite(end) && now >= end * 1000,
  };
}

export async function getSharePrice(): Promise<SharePrice | null> {
  try {
    const response = await fetch(SOURCE, {
      next: { revalidate: KEEP_SECONDS },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    return parseSharePrice(await response.json());
  } catch {
    return null;
  }
}
