import { PageHeader } from "app/components/page-header";
import { pageMetadata } from "app/lib/metadata";
export const metadata = pageMetadata({
  title: "Uses",
  description: "The hardware and software Cooper van Wijck uses.",
  path: "/uses",
});

// DRAFT COPY: Cooper to fill in and correct.
const groups: { name: string; items: { name: string; note: string }[] }[] = [
  {
    name: "Homelab",
    items: [
      { name: "Mac mini (M1)", note: "Runs this site and most of the house, in OrbStack." },
      { name: "Raspberry Pi", note: "Caddy at the edge." },
      { name: "UniFi Dream Machine Pro", note: "The network." },
    ],
  },
  {
    name: "Software",
    items: [
      { name: "Claude Code", note: "Most of my side-project hours." },
      { name: "Cloudflare", note: "DNS, Workers, D1, R2." },
      { name: "Tailscale", note: "Getting home from anywhere." },
    ],
  },
  {
    name: "Type",
    items: [{ name: "Pangram Pangram", note: "Neue Montreal, Air Mono, Neue Gstaad, Kyoto." }],
  },
];

export default function Page() {
  return (
    <section>
      <PageHeader title="Uses">The kit, the software and the type.</PageHeader>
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
