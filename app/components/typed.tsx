import type { CSSProperties } from "react";

/**
 * Types the text out like a prompt, in CSS alone: every letter is in the
 * server's HTML (so the heading reads in full to crawlers and screen readers)
 * but starts at font-size 0 and snaps to full size on its own beat, uneven
 * like a person typing. The block cursor rides after the last letter shown,
 * solid while typing, then blinks. Reduced motion shows it all at once.
 */
export function TypedText({
  children,
  speed = 200,
  startDelay = 350,
  className = "",
}: {
  children: string;
  speed?: number;
  startDelay?: number;
  className?: string;
}) {
  let at = startDelay;
  const letters = [...children].map((char, i) => {
    const delay = at;
    // A fixed, uneven rhythm: between 0.6 and 1.2 times the speed.
    at += Math.round(speed * (0.6 + ((i * 37 + 11) % 7) / 10));
    return { char, delay };
  });

  return (
    <span className={className}>
      {letters.map(({ char, delay }, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: letters repeat and never reorder
          key={i}
          className="typed-letter"
          style={{ animationDelay: `${delay}ms` }}
        >
          {char}
        </span>
      ))}
      <span
        aria-hidden="true"
        className="prompt-cursor"
        style={{ "--typed-done": `${at}ms` } as CSSProperties}
      />
    </span>
  );
}
