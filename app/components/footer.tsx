const links = [
  { href: "https://www.linkedin.com/in/cooper-van-wijck/", name: "LinkedIn" },
  { href: "https://github.com/coopervw", name: "GitHub" },
  { href: "mailto:cooper@vanwijck.me", name: "Email" },
  { href: "/rss", name: "RSS" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-black/5 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono">Sydney, Australia. Self-hosted on a Mac mini.</p>
        <ul className="flex gap-5">
          {links.map(({ href, name }) => (
            <li key={name}>
              <a
                href={href}
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="transition-colors hover:text-black dark:hover:text-white"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
