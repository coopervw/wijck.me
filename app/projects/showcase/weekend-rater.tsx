import { LuCalendarDays } from "react-icons/lu";
import { surface, themeClass } from "./app-ui";
import { FIT_LABEL, fitColour, hikes, rate, weatherLine, weekends } from "./hikes-data";

/** Three weekends picked: two inside the forecast, one beyond it. */
const picked = [0, 1, 3];

/**
 * The table view's weekend columns (TableView with WeekendPicker), with three
 * weekends picked: every hike is rated for each, from its season, the
 * forecast while it reaches, and typical weather after that.
 */
export function WeekendRater() {
  return (
    <div className={`${themeClass("auto", "hikes")} ${surface} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="flex h-8 items-center gap-1.5 rounded-xl bg-(--ui-raised) px-2.5 text-[13px] font-medium ring-1 ring-(--ui-border)">
          <LuCalendarDays size={15} className="text-(--ui-sage)" />
          Weekends
        </span>
        {picked.map((w) => (
          <span
            key={w}
            className="flex h-8 items-center rounded-xl bg-(--ui-sage-soft) px-2.5 text-[13px] font-medium text-(--ui-sage-strong) tabular-nums"
          >
            {weekends[w].label}
          </span>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-(--ui-border)">
        {/* table! and max-w-none! undo the site's rule for prose tables, which scroll. */}
        <table className="table! w-full max-w-none! border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-(--ui-border) text-xs text-(--ui-muted)">
              <th className="sticky left-0 z-10 bg-(--ui-surface) px-3 py-2 font-medium">Hike</th>
              {picked.map((w) => (
                <th key={w} className="px-3 py-2 font-medium whitespace-nowrap tabular-nums">
                  {weekends[w].label}
                  <span className="font-normal text-(--ui-muted)">
                    {w < 2 ? " · forecast" : " · typical"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hikes.map((h) => (
              <tr key={h.id} className="border-b border-(--ui-border) align-top last:border-0">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-(--ui-surface) px-3 py-2.5 font-semibold whitespace-nowrap"
                >
                  {h.name}
                  <span className="mt-0.5 block text-xs font-normal text-(--ui-muted) tabular-nums">
                    {h.km} km · ↑ {h.up.toLocaleString("en-AU")} m
                  </span>
                </th>
                {picked.map((w) => {
                  const r = rate(h, w);
                  return (
                    <td key={w} className="px-3 py-2.5 whitespace-nowrap">
                      <span className="flex items-center gap-2 font-semibold">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ background: fitColour(r.fit) }}
                        />
                        {FIT_LABEL[r.fit]}
                      </span>
                      <span className="mt-0.5 block text-xs text-(--ui-muted) tabular-nums">
                        {weatherLine(r.weather)}
                      </span>
                      {r.notes.length ? (
                        <span className="block text-xs font-medium text-(--ui-ochre)">
                          {r.notes.join(" · ")}
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-(--ui-muted)">
        As of Friday 19 February. The forecast reaches 16 days, so later weekends use five years of
        typical weather for that week.
      </p>
    </div>
  );
}
