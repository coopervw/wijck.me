import { PageHeader } from "app/components/page-header";
import { pageMetadata } from "app/lib/metadata";
import { siteOwner } from "app/lib/site";
export const metadata = pageMetadata({
  title: "Uses",
  description: `The hardware and software ${siteOwner} uses.`,
  path: "/uses",
});

const groups: { name: string; items: { name: string; note: string }[] }[] = [
  {
    name: "Computer",
    items: [{ name: 'MacBook Pro 16" (M1 Pro, 16 GB)', note: "My personal laptop." }],
  },
  {
    name: "Code",
    items: [
      { name: "CodeEdit", note: "A native Mac editor." },
      { name: "Ghostty", note: "Clean terminal." },
      { name: "OrbStack", note: "Docker and Linux on Mac, on my laptop and my homelab." },
      { name: "GitHub", note: "Code, CI and a preview build for every pull request." },
    ],
  },
  {
    name: "AI",
    items: [{ name: "LM Studio", note: "Running models locally." }],
  },
  {
    name: "Everyday",
    items: [
      { name: "Safari", note: "The browser." },
      { name: "Apple's native apps", note: "Mail, Calendar, Notes and Reminders." },
      { name: "Craft", note: "Longer notes and documents." },
    ],
  },
  {
    name: "Design and making",
    items: [
      { name: "Affinity", note: "Icons and artwork." },
      { name: "FreeCAD", note: "The Meshbox case, driven by Claude over MCP." },
      {
        name: "Pangram Pangram",
        note: "This site's type: Neue Montreal, Air Mono, Neue Gstaad and Kyoto.",
      },
    ],
  },
  {
    name: "Homelab",
    items: [
      { name: "Mac mini (M1)", note: "Runs this site and my other services, in OrbStack." },
      { name: "Raspberry Pi 4", note: "Caddy in front of everything, on its own DMZ." },
      { name: "Cloudflare", note: "DNS and caching, plus Workers, D1 and R2." },
      { name: "Tailscale", note: "Getting home from anywhere." },
    ],
  },
];

export default function Page() {
  return (
    <section>
      <PageHeader title="Uses">Stuff I use day to day.</PageHeader>
      <div className="space-y-16">
        {groups.map((group) => (
          <div key={group.name} className="grid gap-6 md:grid-cols-[14rem_1fr]">
            <h2 className="text-2xl font-medium tracking-tight">{group.name}</h2>
            <dl className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
              {group.items.map((item) => (
                <div key={item.name} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
                  <dt className="font-medium">{item.name}</dt>
                  <dd className="text-neutral-500 dark:text-neutral-400">{item.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
