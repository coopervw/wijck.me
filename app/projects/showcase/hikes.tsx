import { Browser, Phone } from "./app-ui";
import { Carousel } from "./carousel";
import {
  DesktopMap,
  DetailScreen,
  ListScreen,
  LockScreen,
  OfflineScreen,
  RecordScreen,
} from "./hikes-screens";
import { LiveMap } from "./live-map";
import { WalkTime } from "./walk-time";
import { WeekendRater } from "./weekend-rater";

const heading = "text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.02] font-medium tracking-tight";
const body = "mt-5 text-lg text-neutral-600 dark:text-neutral-400";
const split =
  "mx-2 grid grid-cols-[minmax(0,1fr)] gap-10 pb-28 sm:mx-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:items-center lg:gap-14";
// The same, with the demo on the left on wide screens. The words stay first in
// the markup, so they still read first.
const flipped =
  "mx-2 grid grid-cols-[minmax(0,1fr)] gap-10 pb-28 sm:mx-0 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-center lg:gap-14";

const slides: { screen: React.ReactNode; dark?: boolean; bare?: boolean; caption: string }[] = [
  { screen: <ListScreen />, caption: "Discover new trails." },
  {
    screen: <DetailScreen />,
    bare: true,
    caption: "Each day's walk with calculated walking times.",
  },
  {
    screen: <RecordScreen />,
    dark: true,
    bare: true,
    caption: "Record the hike and see the route while you walk.",
  },
  {
    screen: <OfflineScreen />,
    caption: "Topographic maps, satellite imagery and trail details saved locally.",
  },
  { screen: <LockScreen />, bare: true, caption: "Track everything through a Live Activity." },
];

/**
 * The app itself, under the three features: the phone and the website, then
 * the three pieces of engineering behind them, each one live.
 */
export function HikesShowcase() {
  return (
    <>
      <section className="mx-2 pb-28 sm:mx-0">
        <div className="max-w-3xl">
          <h2 className={heading}>On the trail and at home.</h2>
          <p className={body}>
            The iPhone app keeps going when reception doesn't: maps, plans and recordings all exist
            locally.
          </p>
        </div>
        <div className="mt-12">
          <Carousel label="Hikes on the phone">
            {slides.map((slide) => (
              <figure key={slide.caption} className="w-[16.5rem]">
                <Phone palette="hikes" theme={slide.dark ? "dark" : "light"} bare={slide.bare}>
                  {slide.screen}
                </Phone>
                <figcaption className="mt-5 px-3 text-pretty text-neutral-600 dark:text-neutral-400">
                  {slide.caption}
                </figcaption>
              </figure>
            ))}
          </Carousel>
        </div>
        <figure className="mt-16 max-sm:hidden">
          <Browser palette="hikes" url="Hikes">
            <DesktopMap />
          </Browser>
          <figcaption className="mt-5 text-neutral-600 dark:text-neutral-400">
            On a big screen; the hike on the map, with its days, conditions and best seasons.
          </figcaption>
        </figure>
      </section>

      <section className={split}>
        <div>
          <h2 className={heading}>Every hike, every weekend.</h2>
          <p className={body}>
            Compare the ratings for hikes on upcoming dates. It starts from the season, then weighs
            the forecast, typical weather beyond it, and RFS fire danger.
          </p>
        </div>
        <WeekendRater />
      </section>

      <section className={flipped}>
        <div className="lg:order-2">
          <h2 className={heading}>Walks in your shoes.</h2>
          <p className={body}>
            Walking time estimates are calibrated using past trips, including their altitude change
            data. And lunch breaks.
          </p>
        </div>
        <WalkTime />
      </section>

      <section className={`${split} pb-24`}>
        <div>
          <h2 className={heading}>Out of signal, not out of mind.</h2>
          <p className={body}>
            The app records every step but only attempts check-in at intelligently optimised
            intervals.
          </p>
        </div>
        <LiveMap />
      </section>
    </>
  );
}
