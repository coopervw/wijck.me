// The Totals panel from Quotebook's quote builder, rebuilt from the app's own
// markup (JobPricingPanel) and tokens: the stone surface, its hairline border
// and shadow, ink at #1b1a18. The figures are the ones in the app's docs
// screenshot, a sample job, not a real client.
const rows: [string, string][] = [
  ["Internal cost (wholesale, ex GST)", "$911"],
  ["Markup", "$911"],
  ["Installation", "$100"],
  ["GST", "$192.20"],
];
const after: [string, string][] = [
  ["Deposit (one third)", "$704.73"],
  ["Balance on installation", "$1,409.47"],
];

export function QuoteTotals({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl border border-[rgba(24,22,20,0.08)] bg-[#fbfaf9] p-5 font-[system-ui,sans-serif] text-[#1b1a18] shadow-[0_1px_2px_rgba(24,22,20,0.04),0_12px_32px_-16px_rgba(24,22,20,0.18)] sm:p-6 ${className}`}
    >
      <p className="text-[1.05em] font-semibold">Totals</p>
      <dl className="mt-3 flex flex-col gap-1.5 text-[0.875em] tabular-nums">
        {rows.map(([label, value], i) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="truncate text-[#52525b]">{label}</dt>
            <dd className={i === 0 ? "font-medium" : undefined}>{value}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-3 border-t border-[rgba(24,22,20,0.08)] pt-2 text-[1.14em] font-semibold">
          <dt className="whitespace-nowrap">Customer total (inc GST)</dt>
          <dd>$2,114.20</dd>
        </div>
        {after.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="truncate text-[#52525b]">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
