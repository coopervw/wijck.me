import { Phone } from "./app-ui";
import { Harmonics } from "./harmonics";
import { BoxScreen, MessagesScreen, RadioScreen } from "./meshbox-screens";
import { PowerSchematic } from "./power-schematic";
import { SimTerminal } from "./sim-terminal";
import { ThermalTrace } from "./thermal-trace";

const heading =
  "font-bit text-[clamp(2.75rem,6.5vw,5rem)] leading-[0.88] tracking-tight text-white";
const body = "text-lg text-(--ink)";

// A faint 32px grid, like engineering paper.
const grid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

/**
 * One instrument panel: black like the hero, on engineering paper, with a
 * figure number and the file its numbers come from along the top.
 */
function Panel({
  fig,
  source,
  title,
  children,
  intro,
}: {
  fig: string;
  source: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-2 pb-4 sm:mx-0 sm:pb-6">
      <div className="overflow-hidden rounded-[2rem] bg-(--bg) text-(--fg)" style={grid}>
        <div className="flex justify-between gap-4 border-b border-white/10 px-6 py-4 font-mono text-xs text-(--ink) sm:px-10">
          <span>{fig}</span>
          <span className="truncate">{source}</span>
        </div>
        <div className="px-6 pt-10 pb-8 sm:px-10 sm:pt-14 sm:pb-10">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2 lg:items-end lg:gap-14">
            <h2 className={heading}>{title}</h2>
            {intro ? <p className={body}>{intro}</p> : null}
          </div>
          <div className="mt-10 sm:mt-12">{children}</div>
        </div>
      </div>
    </section>
  );
}

const phones: { screen: React.ReactNode; caption: string; link: string }[] = [
  {
    screen: <BoxScreen />,
    caption: "The simple overview of the Meshbox status and metrics.",
    link: "ble",
  },
  {
    screen: <RadioScreen />,
    caption: "Select a channel and push to talk.",
    link: "esp32-s3",
  },
  {
    screen: <MessagesScreen />,
    caption: "See Meshtastic messages and channels.",
    link: "lora 915",
  },
];

/**
 * Meshbox's product bit, under the spec sheet: the phone that's its screen,
 * then the desk analysis, each piece live and drawn from the real files.
 */
export function MeshboxShowcase() {
  return (
    <div className="pb-20">
      <Panel
        fig="fig. 1 · ios app"
        source="hikes-ios/Hikes/Meshbox"
        title="The phone is the screen."
      >
        <div className="-mx-6 flex snap-x snap-mandatory gap-8 overflow-x-auto px-6 pb-2 sm:mx-0 sm:px-0 lg:justify-between">
          {phones.map((p) => (
            <figure key={p.link} className="w-[16.5rem] shrink-0 snap-center">
              <Phone theme="dark" palette="hikes" bare>
                {p.screen}
              </Phone>
              <figcaption className="mt-5 px-3">
                <span className="block font-mono text-xs text-(--pa)">{p.link}</span>
                <span className="mt-1 block text-pretty text-(--ink)">{p.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Panel>

      <Panel
        fig="fig. 2 · power"
        source="SPEC.md §9"
        title="Two halves, one box."
        intro="An always-on half logs and meshes on a few milliamps. The radio half is switched off until it's needed."
      >
        <PowerSchematic />
      </Panel>

      <Panel
        fig="fig. 3 · harmonics"
        source="docs/analysis/rf-coexistence.md"
        title="Where the harmonics land."
        intro="Every transmitter makes harmonics. Where we overlap, the firmware prevents transmission."
      >
        <Harmonics />
      </Panel>

      <Panel
        fig="fig. 4 · thermal"
        source="docs/analysis/thermal_model.py · CalculiX"
        title="Thermal design"
        intro="At 2 W peak thermal output, we don't have much time. A heat model of the case sets the firmware's limits."
      >
        <ThermalTrace />
      </Panel>

      <Panel
        fig="fig. 5 · firmware"
        source="meshbox-radio · host simulator"
        title="Tested before it exists."
        intro="The radio firmware runs on a laptop against simulated modules, pins and heat, so its rules are tested before any hardware arrives."
      >
        <SimTerminal />
      </Panel>
    </div>
  );
}
