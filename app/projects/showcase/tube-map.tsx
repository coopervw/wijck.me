"use client";

import { useState } from "react";
import { LuCalendarPlus, LuMail } from "react-icons/lu";
import { type Status, statusHex } from "./app-tokens";
import { surface, themeClass } from "./app-ui";

// The standard job's line, with each stop's description and the action it
// puts in front of the office, as the backend's lifecycle serves them.
const stations: { name: Status; about: string; action?: [mail: boolean, label: string] }[] = [
  { name: "Quote Scheduled", about: "A visit is booked to measure up and prepare a quote." },
  { name: "To Quote", about: "Measurements are in, and the quote is being prepared." },
  { name: "Quoted", about: "The quote has been sent to the client.", action: [true, "Send quote"] },
  {
    name: "Accepted",
    about: "The client has accepted the quote.",
    action: [true, "Request deposit"],
  },
  {
    name: "Deposit Pending",
    about: "Waiting on the client's deposit before ordering.",
    action: [true, "Request deposit"],
  },
  { name: "Deposit Received", about: "Deposit received, ready to place the order." },
  { name: "Ordered", about: "The product has been ordered from the supplier." },
  {
    name: "Product Arrived",
    about: "The product has arrived and is ready to install.",
    action: [false, "Book install"],
  },
  {
    name: "Install Scheduled",
    about: "An installation date is booked in.",
    action: [true, "Confirm install"],
  },
  { name: "Installed", about: "The product has been installed." },
  { name: "Invoiced", about: "The final invoice has been sent, through Xero." },
  { name: "Complete", about: "The job is finished and closed." },
];
const last = stations.length - 1;
const pct = (i: number) => (i / last) * 100;

/**
 * The job's status as a tube-map line (StatusTubeMap): the picture and the
 * control at once. Tap a stop and the line fills to it in each stage's colour,
 * the puck glides along, and the stop's next action comes up.
 */
export function TubeMap() {
  const [at, setAt] = useState(2);
  const station = stations[at];
  const hex = statusHex[station.name];

  return (
    <div className={`${themeClass("auto")} ${surface} p-4 sm:p-6`}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-semibold">
          Status <span className="font-normal text-(--ui-muted)">· tap a stop</span>
        </p>
        <p className="font-mono text-xs text-(--ui-muted)">SQ-2026-047</p>
      </div>
      <div className="-mx-1 overflow-x-auto px-1 pt-2 pb-1">
        <div className="relative mx-[18px] h-12 min-w-[34rem]">
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-(--ui-track)" />
          {stations.slice(1).map((s, i) => (
            <div
              key={s.name}
              className="absolute top-1/2 h-[3px] -translate-y-1/2 transition-opacity duration-500 ease-out-soft"
              style={{
                left: `${pct(i)}%`,
                width: `${pct(1)}%`,
                background: statusHex[s.name],
                opacity: i + 1 <= at ? 1 : 0,
              }}
            />
          ))}
          <span
            aria-hidden="true"
            className="absolute top-1/2 size-8 -translate-1/2 rounded-full transition-[left,background-color,box-shadow] duration-500 ease-out-soft motion-reduce:transition-none"
            style={{ left: `${pct(at)}%`, background: `${hex}1f`, boxShadow: `0 0 0 3px ${hex}33` }}
          />
          <fieldset aria-label="Job status" className="absolute inset-0 m-0 min-w-0 border-0 p-0">
            {stations.map((s, i) => {
              const reached = i <= at;
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setAt(i)}
                  aria-label={s.name}
                  aria-current={i === at ? "step" : undefined}
                  className="group absolute top-1/2 grid size-10 -translate-1/2 cursor-pointer place-items-center rounded-full"
                  style={{ left: `${pct(i)}%` }}
                >
                  <span
                    className={`block rounded-full border-2 transition-[width,height,background-color,border-color,scale] duration-300 group-hover:scale-125 ${i === at ? "size-4 shadow-sm" : "size-3"} ${reached ? "" : "border-(--ui-faint) bg-(--ui-raised)"}`}
                    style={
                      reached
                        ? { background: statusHex[s.name], borderColor: statusHex[s.name] }
                        : undefined
                    }
                  />
                </button>
              );
            })}
          </fieldset>
        </div>
      </div>
      {/* Every stop's readout, stacked in one cell: the panel is always as tall
          as the longest, so it never grows or shrinks, and the current one
          fades in over the last. */}
      <div className="mt-3 grid border-t border-(--ui-border) pt-4">
        {stations.map((s, i) => (
          <div
            key={s.name}
            aria-hidden={i !== at}
            className={`flex flex-col gap-4 transition-opacity duration-300 ease-out-soft [grid-area:1/1] sm:flex-row sm:items-center sm:justify-between ${i === at ? "opacity-100" : "invisible opacity-0"}`}
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold">
                <span className="size-2 rounded-full" style={{ background: statusHex[s.name] }} />
                {s.name}
                <span className="font-normal text-(--ui-muted)">
                  · {i + 1} of {stations.length}
                </span>
              </p>
              <p className="mt-1 text-sm text-(--ui-muted)">{s.about}</p>
            </div>
            {s.action ? (
              <span className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#c84d04] px-3.5 py-2 text-sm font-semibold text-white sm:self-auto">
                {s.action[0] ? <LuMail size={15} /> : <LuCalendarPlus size={15} />}
                {s.action[1]}
              </span>
            ) : (
              <span className="shrink-0 self-start text-sm text-(--ui-muted) sm:self-auto">
                Nothing to send. Tap the next stop when it's done.
              </span>
            )}
          </div>
        ))}
        <p className="sr-only" aria-live="polite">
          {station.name}: {station.about}
        </p>
      </div>
    </div>
  );
}
