import { Browser, Phone } from "./app-ui";
import { Carousel } from "./carousel";
import { PriceGrid } from "./price-grid";
import {
  CalendarScreen,
  DesktopJobs,
  JobScreen,
  JobsScreen,
  MeasureScreen,
  TotalsScreen,
} from "./screens";
import { TubeMap } from "./tube-map";

const heading = "text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.02] font-medium tracking-tight";
const body = "mt-5 text-lg text-neutral-600 dark:text-neutral-400";

const slides: { screen: React.ReactNode; dark?: boolean; caption: string }[] = [
  { screen: <CalendarScreen />, caption: "The day's jobs, each a tap from a call or directions." },
  { screen: <JobScreen />, caption: "Every job on one line, with what to do next." },
  {
    screen: <MeasureScreen />,
    caption: "Measured and priced on site.",
  },
  { screen: <TotalsScreen />, caption: "Priced as it's measured, and sent before leaving." },
  { screen: <JobsScreen />, dark: true, caption: "Every job, searchable. Dark for early starts." },
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    // The figure reads first, but the label is the term, so it comes first in the markup.
    <div className="flex flex-col-reverse justify-end border-t border-black/10 pt-3 dark:border-white/10">
      <dt className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{label}</dt>
      <dd className="font-serif text-5xl leading-none font-extrabold text-(--bg) italic">
        {value}
      </dd>
    </div>
  );
}

/**
 * The app itself, under the three steps: its real screens on the phone and in
 * the office, then the two pieces of engineering that make it work, each one
 * live, and the numbers behind it.
 */
export function QuotebookShowcase() {
  return (
    <>
      <section className="mx-2 pb-28 sm:mx-0">
        <div className="max-w-3xl">
          <h2 className={heading}>Made for the van and the desk.</h2>
          <p className={body}>
            Quotes are written on an iPhone on-site before being handed off to the office. It's one
            app for both.
          </p>
        </div>
        <div className="mt-12">
          <Carousel label="Quotebook on the phone">
            {slides.map((slide) => (
              <figure key={slide.caption} className="w-[16.5rem]">
                <Phone theme={slide.dark ? "dark" : "light"}>{slide.screen}</Phone>
                <figcaption className="mt-5 px-3 text-pretty text-neutral-600 dark:text-neutral-400">
                  {slide.caption}
                </figcaption>
              </figure>
            ))}
          </Carousel>
        </div>
        <figure className="mt-16 max-sm:hidden">
          <Browser url="Quotebook">
            <DesktopJobs />
          </Browser>
          <figcaption className="mt-5 text-neutral-600 dark:text-neutral-400">
            In the office: every job at a glance, filtered by stage, with the total it's worth.
          </figcaption>
        </figure>
      </section>

      <section className="mx-2 grid gap-10 pb-28 sm:mx-0 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className={heading}>Price lists as data, not code.</h2>
          <p className={body}>
            Suppliers price blinds and awnings from printed tables: width by drop, fabric
            categories, trim tiers, motors, and add-ons with rules of their own. Each pricelist
            becomes a versioned document.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-6">
            <Stat value="10" label="Product families, one engine" />
            <Stat value="0" label="Pricebook lookups by hand" />
          </dl>
        </div>
        <PriceGrid />
      </section>

      <section className="mx-2 grid gap-10 pb-28 sm:mx-0 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className={heading}>From first call to paid.</h2>
          <p className={body}>
            A job passes through twelve stages, each step suggests its next action: send the quote,
            chase the deposit, book the install.
          </p>
        </div>
        <TubeMap />
      </section>

      <section className="mx-2 pb-24 sm:mx-0">
        <h2 className={heading}>Built to last.</h2>
        <p className={`${body} max-w-3xl`}>
          It runs a real business, so losing its data isn't an option. The database is constantly
          dumped, encrypted and sent off the Mac mini to Cloudflare R2. Once a week a check reads a
          sample of them back to prove the restore process.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          <Stat value="30" label="Days of daily snapshots" />
          <Stat value="12" label="Months of monthly snapshots" />
          <Stat value="$0" label="To restore" />
        </dl>
      </section>
    </>
  );
}
