import { PageHeader } from "app/components/page-header";
import { pageMetadata } from "app/lib/metadata";
export const metadata = pageMetadata({
  title: "Now",
  description: "What Cooper van Wijck is doing now.",
  path: "/now",
});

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
    <section className="max-w-3xl">
      <PageHeader title="Now">
        Updated {updated}
        {/* The nod to nownownow.com, hidden in plain sight: a pixel asterisk. */}
        <a
          href="https://nownownow.com/about"
          title="What's a now page?"
          aria-label="What's a now page?"
          className="transition-interactive ml-0.5 align-super font-pixel text-[0.7em] text-neutral-500 dark:text-neutral-400 hover:text-accent"
        >
          *
        </a>
      </PageHeader>
      <ul className="space-y-5 text-2xl leading-snug tracking-tight">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
