// The Totals panel from Quotebook's quote builder, rebuilt from the app's own
// markup (JobPricingPanel) and tokens: the stone surface, its hairline border
// and shadow, ink at #1b1a18. The cost is the one in the app's docs
// screenshot, a sample job, not a real client.
const rows: [string, string][] = [
  ["Internal cost (wholesale, ex GST)", "911.00"],
  ["Markup (15%)", "136.65"],
  ["Installation", "100.00"],
  ["GST", "114.77"],
];
const after: [string, string][] = [
  ["Deposit (one third)", "420.81"],
  ["Balance on installation", "841.61"],
];

const muted = "text-[#52525b]";
const rule = "border-t border-[rgba(24,22,20,0.08)] pt-2 mt-1";

/**
 * Laid out accounting style: one grid for every row, so the dollar signs sit
 * in a column of their own and the amounts, all to two places in tabular
 * figures, right-align on the decimal point. The total keeps the same size as
 * the rows so its figures stay in line too; weight and a rule set it apart.
 */
function Row({
  label,
  value,
  className = "",
  labelClass = muted,
}: {
  label: string;
  value: string;
  className?: string;
  labelClass?: string;
}) {
  return (
    <div className="contents">
      <dt className={`min-w-0 truncate ${labelClass} ${className}`}>{label}</dt>
      <dd className={`pr-1 pl-3 ${className}`}>$</dd>
      <dd className={`text-right ${className}`}>{value}</dd>
    </div>
  );
}

export function QuoteTotals({
  className = "",
  padding = "p-5 sm:p-6",
}: {
  className?: string;
  /** Rem by default; the home card passes em so the whole panel scales with its type. */
  padding?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl border border-[rgba(24,22,20,0.08)] bg-[#fbfaf9] ${padding} font-[system-ui,sans-serif] text-[#1b1a18] shadow-[0_1px_2px_rgba(24,22,20,0.04),0_12px_32px_-16px_rgba(24,22,20,0.18)] ${className}`}
    >
      <p className="text-[1.05em] font-semibold">Totals</p>
      <dl className="mt-[0.8em] grid grid-cols-[1fr_auto_auto] gap-y-[0.4em] text-[0.875em] tabular-nums">
        {rows.map(([label, value]) => (
          <Row key={label} label={label} value={value} />
        ))}
        <Row
          label="Customer total (inc GST)"
          value="1,262.42"
          labelClass=""
          className={`font-semibold ${rule}`}
        />
        {after.map(([label, value]) => (
          <Row key={label} label={label} value={value} />
        ))}
      </dl>
    </div>
  );
}
