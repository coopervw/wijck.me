"use client";

import { useEffect, useState } from "react";

function time(zone: string, now: Date) {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(now)
    .replace(/\s/g, "")
    .toLowerCase();
}

/**
 * "Sydney, 9:14pm · 10:14am in London". Sydney is home; London is where it's
 * headed, so its clock sits beside it, quietly, in a lighter grey. Times are
 * filled in after mount so the server's clock never disagrees with yours.
 */
export function Clocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    // Tick on the minute, not every second: nothing here shows seconds.
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(
      () => {
        setNow(new Date());
        interval = setInterval(() => setNow(new Date()), 60_000);
      },
      60_000 - (Date.now() % 60_000),
    );
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <span>
      Sydney
      <span
        className={`transition-fade duration-slow ${now ? "opacity-100" : "opacity-0"}`}
        suppressHydrationWarning
      >
        {now ? (
          <>
            , <time className="tabular-nums">{time("Australia/Sydney", now)}</time>
            <span className="text-neutral-400 dark:text-neutral-500">
              {" · "}
              <time className="tabular-nums">{time("Europe/London", now)}</time> in London
            </span>
          </>
        ) : null}
      </span>
      .
    </span>
  );
}
