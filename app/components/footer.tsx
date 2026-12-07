import { IoIosMailOpen, IoLogoRss } from "react-icons/io";
import { SiGithub } from "react-icons/si";

// Simple Icons dropped the LinkedIn mark at LinkedIn's request, so no icon
// library ships it any more. This is the same path the site has always used.
function LinkedInIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

// Each icon eases to its own colour, as the old footer did.
const links = [
  {
    href: "https://www.linkedin.com/in/cooper-van-wijck/",
    label: "LinkedIn",
    hover: "hover:text-[#0a66c2]",
    icon: <LinkedInIcon size={20} />,
  },
  {
    href: "https://github.com/coopervw",
    label: "GitHub",
    hover: "hover:text-[#2da44e]",
    icon: <SiGithub size={20} aria-hidden="true" />,
  },
  {
    href: "mailto:cooper@vanwijck.me",
    label: "Email",
    hover: "hover:text-[#ff3b30]",
    icon: <IoIosMailOpen size={22} aria-hidden="true" />,
  },
  {
    href: "/rss",
    label: "RSS",
    hover: "hover:text-[#ff9500]",
    icon: <IoLogoRss size={20} aria-hidden="true" />,
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-5 py-10 sm:flex-row sm:justify-between">
        <p className="order-2 font-mono text-xs text-neutral-400 sm:order-1">
          <span className="sr-only">Sydney and London.</span>
          {/* Sydney, and every few seconds London rolls up in its place. */}
          <span aria-hidden="true" className="places">
            <span>Sydney.</span>
            <span>London.</span>
            <span>Sydney.</span>
          </span>{" "}
          Self-hosted on a Mac mini.
        </p>
        <ul className="order-1 -mx-2 flex items-center text-neutral-400 sm:order-2">
          {links.map(({ href, label, hover, icon }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                title={label}
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={`pressable transition-interactive flex size-10 items-center justify-center hover:-translate-y-0.5 ${hover}`}
              >
                {icon}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
