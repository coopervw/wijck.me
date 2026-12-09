import { getSharePrice } from "app/lib/share-price";
import { employer } from "app/lib/site";

const day = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  day: "numeric",
  month: "short",
});
const time = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  hour: "numeric",
  minute: "2-digit",
});

/**
 * HUB24, linked, with the day's move on the ASX after it: "HUB24 (+1.93%)",
 * green up and red down. The sign says which way too, so it reads without the
 * colour. If the price can't be had, it's just the link.
 */
export async function HubPrice() {
  const quote = await getSharePrice();
  const link = (children: React.ReactNode, title?: string) => (
    <a href={employer.url} target="_blank" rel="noopener noreferrer" className="link" title={title}>
      {children}
    </a>
  );
  if (!quote) return link(employer.name);

  const move = Math.round(quote.changePercent * 100) / 100;
  const shown = `${move > 0 ? "+" : move < 0 ? "−" : ""}${Math.abs(move).toFixed(2)}%`;
  const tone =
    move > 0
      ? "text-[#15803d] dark:text-[#4ade80]"
      : move < 0
        ? "text-[#b91c1c] dark:text-[#f87171]"
        : "text-neutral-500 dark:text-neutral-400";
  const when = quote.closed
    ? `close, ${day.format(quote.at)}`
    : `${time.format(quote.at)}, ${day.format(quote.at)}`;

  return link(
    <>
      {`${employer.name} `}
      <span className={tone}>({shown})</span>
    </>,
    `ASX: HUB $${quote.price.toFixed(2)} (${when})`,
  );
}
