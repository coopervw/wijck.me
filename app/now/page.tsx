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
      <h1 className="font-display text-7xl leading-none tracking-tight sm:text-9xl">Now</h1>
      <p className="mt-4 font-mono text-sm text-neutral-500">Updated {updated}</p>
      <ul className="mt-12 space-y-5 text-2xl leading-snug tracking-tight">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-16 text-neutral-500">
        A{" "}
        <a className="underline" href="https://nownownow.com/about">
          now page
        </a>
        , after Derek Sivers.
      </p>
    </section>
  );
}
