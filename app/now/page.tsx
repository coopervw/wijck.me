export const metadata = {
  title: "Now",
  description: "What Cooper van Wijck is doing now.",
};

// DRAFT COPY: Cooper to rewrite in his own words.
const updated = "2026-12-07";
const items = [
  "Leading the AI engineering team at HUB24.",
  "Studying for the TOGAF exam.",
  "Building Meshbox, a mesh radio for walks out of phone range.",
  "Moving my homelab off a Raspberry Pi with a dying USB stick.",
  "Redesigning this site.",
];

export default function Page() {
  return (
    <section className="max-w-3xl pt-16">
      <h1 className="font-display text-[clamp(3.5rem,16vw,8rem)] leading-[0.9] tracking-tight">
        Now
      </h1>
      <p className="mt-4 font-mono text-sm text-neutral-500">
        Updated {updated}
        {/* The nod to nownownow.com, hidden in plain sight: a pixel asterisk. */}
        <a
          href="https://nownownow.com/about"
          title="What's a now page?"
          aria-label="What's a now page?"
          className="transition-interactive ml-0.5 align-super font-pixel text-[0.7em] text-neutral-300 hover:text-accent dark:text-neutral-700"
        >
          *
        </a>
      </p>
      <ul className="mt-12 space-y-5 text-2xl leading-snug tracking-tight">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
