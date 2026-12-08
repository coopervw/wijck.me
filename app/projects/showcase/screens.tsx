// Quotebook's screens, rebuilt at their real size (390pt wide on the phone)
// from the app's own components: CalendarPage and JobDayCard, the job page
// with its StatusTubeMap, ProductForm, JobPricingPanel and the jobs list.
// Sample clients and jobs from the app's seed data, never real ones.
import {
  LuArrowLeft,
  LuArrowUpRight,
  LuCalendar,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuClock,
  LuEllipsisVertical,
  LuMap,
  LuMapPin,
  LuMenu,
  LuPhone,
  LuPlus,
  LuSearch,
  LuSend,
} from "react-icons/lu";
import { QuoteTotals } from "../heroes/quote-totals";
import { Chip, ORANGE, type Status, statusHex, surface } from "./app-ui";

function TopBar() {
  return (
    <div className="flex items-center justify-between px-4 pt-2">
      <span className={`${surface} grid size-10 place-items-center rounded-xl`}>
        <LuMenu size={18} />
      </span>
      <span className="grid size-10 place-items-center rounded-full bg-gradient-to-b from-[#d4d4d8] to-[#a1a1aa] shadow-md" />
    </div>
  );
}

const days = [
  ["SUN", 14],
  ["MON", 15],
  ["TUE", 16],
  ["WED", 17],
  ["THU", 18],
  ["FRI", 19],
  ["SAT", 20],
] as const;

const visits: {
  name: string;
  address: string;
  time: string;
  kind: string;
  status: Status;
  note?: string;
}[] = [
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy NSW",
    time: "8:30 AM – 11:00 AM",
    kind: "Install",
    status: "Install Scheduled",
    note: "Side gate code 4821",
  },
  {
    name: "Li Tan",
    address: "14 Fitzroy St, Balgowlah NSW",
    time: "1:00 PM – 1:45 PM",
    kind: "Quote",
    status: "Quote Scheduled",
    note: "Two storey, bring the long ladder",
  },
  {
    name: "Priya Patel",
    address: "9 Garden Ct, Narrabeen NSW",
    time: "3:30 PM – 4:00 PM",
    kind: "Check Measure",
    status: "Deposit Received",
  },
];

/** The day's appointments: who, where, when, and Call, Directions, Open. */
export function CalendarScreen() {
  return (
    <>
      <TopBar />
      <div className="px-4">
        <div className="mt-6 flex items-center justify-between">
          <h3 className="text-[26px] font-semibold tracking-tight">Calendar</h3>
          <div className="flex gap-2">
            <span className={`${surface} rounded-xl px-4 py-2 text-[15px] font-medium`}>Today</span>
            <span className={`${surface} grid size-10 place-items-center rounded-xl`}>
              <LuChevronLeft size={17} />
            </span>
            <span className={`${surface} grid size-10 place-items-center rounded-xl`}>
              <LuChevronRight size={17} />
            </span>
          </div>
        </div>
        <p className="mt-5 text-[15px] font-semibold text-(--ui-muted)">June 2026</p>
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {days.map(([day, date]) => {
            const today = date === 15;
            return (
              <div
                key={day}
                className={`flex flex-col items-center rounded-xl py-2 ${today ? "text-white shadow-md" : `${surface} rounded-xl`}`}
                style={today ? { background: ORANGE } : undefined}
              >
                <span className={`text-[11px] font-medium ${today ? "" : "text-(--ui-muted)"}`}>
                  {day}
                </span>
                <span className="text-[18px] font-semibold">{date}</span>
                <span
                  className="mt-0.5 size-1 rounded-full"
                  style={{ background: today ? "#fff" : ORANGE }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            [<LuCalendar key="c" size={17} />, "Appointments", "3 jobs"],
            [<LuClock key="t" size={17} />, "Next up", "8:30 AM"],
          ].map(([icon, label, value]) => (
            <div key={label as string} className={`${surface} flex items-center gap-3 p-3`}>
              <span style={{ color: ORANGE }}>{icon}</span>
              <span>
                <span className="block text-[12px] text-(--ui-muted)">{label}</span>
                <span className="block text-[15px] font-semibold">{value}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[15px] font-semibold">Monday, June 15</p>
        <div className="mt-2.5 space-y-3">
          {visits.map((visit) => (
            <div key={visit.name} className={`${surface} overflow-hidden`}>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[17px] font-semibold">{visit.name}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[14px] text-(--ui-muted)">
                      <LuMapPin size={13} className="shrink-0" />
                      <span className="truncate">{visit.address}</span>
                    </p>
                  </div>
                  <Chip status={visit.status} />
                </div>
                <p className="mt-2.5 flex items-center gap-1.5 text-[14px] font-medium">
                  <LuClock size={14} style={{ color: ORANGE }} />
                  {visit.time}
                  <span className="text-(--ui-faint)">·</span>
                  <span className="text-(--ui-muted)">{visit.kind}</span>
                </p>
                {visit.note ? (
                  <p className="mt-2 text-[12px] text-(--ui-muted)">{visit.note}</p>
                ) : null}
              </div>
              <div className="flex border-t border-(--ui-border)">
                {[
                  [<LuPhone key="p" size={17} />, "Call"],
                  [<LuMap key="m" size={17} />, "Directions"],
                  [<LuArrowUpRight key="o" size={17} />, "Open"],
                ].map(([icon, label]) => (
                  <span
                    key={label as string}
                    className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-(--ui-muted)"
                  >
                    <span style={{ color: ORANGE }}>{icon}</span>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const line: Status[] = [
  "Quote Scheduled",
  "To Quote",
  "Quoted",
  "Accepted",
  "Deposit Pending",
  "Deposit Received",
  "Ordered",
  "Product Arrived",
  "Install Scheduled",
  "Installed",
  "Invoiced",
  "Complete",
];

/** A still of the tube map, at a given stop. The interactive one is below. */
function TubeStill({ at }: { at: number }) {
  const pct = (i: number) => (i / (line.length - 1)) * 100;
  return (
    <div className="relative mx-[14px] h-10">
      <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-(--ui-track)" />
      {line.slice(1, at + 1).map((status, i) => (
        <div
          key={status}
          className="absolute top-1/2 h-[3px] -translate-y-1/2"
          style={{ left: `${pct(i)}%`, width: `${pct(1)}%`, background: statusHex[status] }}
        />
      ))}
      <span
        className="absolute top-1/2 size-7 -translate-1/2 rounded-full"
        style={{
          left: `${pct(at)}%`,
          background: `${statusHex[line[at]]}1f`,
          boxShadow: `0 0 0 3px ${statusHex[line[at]]}33`,
        }}
      />
      {line.map((status, i) => (
        <span
          key={status}
          className={`absolute top-1/2 -translate-1/2 rounded-full border-2 ${i === at ? "size-4" : "size-3"} ${i > at ? "border-(--ui-faint) bg-(--ui-raised)" : ""}`}
          style={{
            left: `${pct(i)}%`,
            ...(i <= at ? { background: statusHex[status], borderColor: statusHex[status] } : {}),
          }}
        />
      ))}
    </div>
  );
}

/** One job: its line, its next action, its products. */
export function JobScreen() {
  return (
    <div className="px-4 pt-3">
      <div className="flex items-start gap-3">
        <span className={`${surface} grid size-10 shrink-0 place-items-center rounded-xl`}>
          <LuArrowLeft size={18} />
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-[24px] font-semibold tracking-tight">Priya Patel</h3>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="rounded-md bg-(--ui-raised) px-2 py-0.5 font-mono text-[12px] text-(--ui-muted) ring-1 ring-(--ui-border)">
              SQ-2026-047
            </span>
            <Chip status="To Quote" />
          </div>
        </div>
      </div>

      <div className={`${surface} mt-5 px-3 pt-4 pb-2`}>
        <p className="px-1 text-[13px] font-semibold text-(--ui-muted)">Status</p>
        <TubeStill at={1} />
        <div className="mt-1 flex items-center justify-between gap-3 border-t border-(--ui-border) px-1 pt-3 pb-1.5">
          <p className="text-[13px] text-(--ui-muted)">
            Measurements are in, the quote is being prepared.
          </p>
          <span
            className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-white"
            style={{ background: ORANGE }}
          >
            <LuSend size={14} />
            Send quote
          </span>
        </div>
      </div>

      <div className={`${surface} mt-3 p-4`}>
        <p className="text-[13px] font-semibold text-(--ui-muted)">Address</p>
        <p className="mt-1 text-[16px] font-medium">9 Garden Ct, Narrabeen NSW 2101</p>
        <div className="mt-3 flex gap-2">
          {["Call", "Directions"].map((label) => (
            <span
              key={label}
              className="rounded-full bg-(--ui-raised) px-3 py-1.5 text-[13px] font-medium ring-1 ring-(--ui-border)"
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className={`${surface} mt-3 p-4`}>
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-(--ui-muted)">Products</p>
          <span
            className="flex items-center gap-1 text-[13px] font-semibold"
            style={{ color: ORANGE }}
          >
            <LuPlus size={14} /> Add
          </span>
        </div>
        {[
          ["Roller Blind", "Master Bedroom", "2100 × 1500 · Motorised", "1,769", "#0ea5e9"],
          ["Roller Blind", "Kitchen", "900 × 1200 · Chain", "347", "#0ea5e9"],
          ["Awning", "Back deck", "3500 × 2500 · Folding arm", "2,940", "#f59e0b"],
        ].map(([type, where, spec, price, dot]) => (
          <div
            key={where}
            className="mt-3 flex items-center gap-3 border-t border-(--ui-border) pt-3 first-of-type:border-0"
          >
            <span className="size-2 shrink-0 rounded-full" style={{ background: dot }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium">
                {type} · {where}
              </span>
              <span className="block text-[13px] text-(--ui-muted)">{spec}</span>
            </span>
            <span className="text-[15px] font-semibold tabular-nums">${price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-[15px] font-semibold">{label}</span>
      <span className="mt-1.5 block rounded-2xl bg-(--ui-raised) px-4 py-3 text-[17px] shadow-[0_1px_3px_rgba(24,22,20,0.08)] ring-1 ring-(--ui-border)">
        {value}
      </span>
    </div>
  );
}

const remotes: [string, string][] = [
  ["Somfy Situo RTS 1-channel remote", "$68.70"],
  ["Somfy Situo RTS 5-channel remote", "$103.40"],
  ["Somfy TaHoma Switch hub", "$246.40"],
  ["Somfy Smoove 1 wall switch", "$62.70"],
  ["Somfy solar panel kit", "$155.10"],
];

/** Measuring on site. The pricelist decides what's offered. */
export function MeasureScreen() {
  return (
    <div className="px-4 pt-2">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-[#0ea5e9]" />
        <h3 className="text-[20px] font-semibold tracking-tight">Roller Blind</h3>
        <span className="ml-auto text-[13px] text-(--ui-muted)">Saved</span>
      </div>
      <div className={`${surface} mt-3 space-y-4 p-4`}>
        <Field label="Location" value="Master Bedroom" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Width (mm)" value="2100" />
          <Field label="Drop (mm)" value="1500" />
        </div>
        <Field label="Fabric" value="Sanctuary Blockout · Charcoal" />
        <div>
          <span className="text-[15px] font-semibold">Operation</span>
          <div className="mt-1.5 grid grid-cols-3 rounded-2xl bg-(--ui-raised) p-1 text-center text-[15px] font-medium ring-1 ring-(--ui-border)">
            <span className="py-2.5">Chain</span>
            <span className="py-2.5">Spring</span>
            <span className="rounded-xl py-2.5 text-white" style={{ background: ORANGE }}>
              Motorised
            </span>
          </div>
        </div>
        <div>
          <span className="text-[15px] font-semibold">Motor</span>
          <span className="mt-1.5 flex items-center justify-between rounded-2xl bg-(--ui-raised) px-4 py-3 text-[16px] ring-1 ring-(--ui-border)">
            Somfy Sonesse 30 RTS (battery)
            <LuChevronDown size={16} />
          </span>
        </div>
        <div>
          <span className="text-[15px] font-semibold">Remotes & hubs</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {remotes.map(([name, price], i) => (
              <span
                key={name}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${i === 0 ? "text-white" : "bg-(--ui-raised) ring-1 ring-(--ui-border)"}`}
                style={i === 0 ? { background: ORANGE } : undefined}
              >
                {name} · {price}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The quote's totals, live as products go in, and the send. */
export function TotalsScreen() {
  return (
    <div className="px-4 pt-2">
      <h3 className="text-[20px] font-semibold tracking-tight">Pricing</h3>
      <div className={`${surface} mt-3 grid grid-cols-2 gap-3 p-4`}>
        <Field label="Markup (%)" value="15" />
        <Field label="Install ($)" value="100" />
        <Field label="Bugger factor (%)" value="0" />
        <Field label="GST (%)" value="10" />
        <p className="col-span-2 text-[13px] text-(--ui-muted)">
          Markup, install and bugger factor only change the customer price, never the internal cost.
        </p>
      </div>
      <QuoteTotals className="mt-3 text-[16px]" />
      <div className={`${surface} mt-3 p-4`}>
        <p className="text-[17px] font-semibold">Client Quote PDF</p>
        <p className="mt-1 text-[13px] text-(--ui-muted)">
          The business's own quote form, filled in on the server.
        </p>
        <span
          className="mt-3 flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold text-white"
          style={{ background: ORANGE }}
        >
          <LuSend size={15} />
          Email quote to Priya
        </span>
      </div>
    </div>
  );
}

const jobs: { name: string; address: string; status: Status }[] = [
  { name: "James Ng", address: "12 Barrenjoey Rd, Avalon Beach NSW", status: "To Quote" },
  { name: "Priya Patel", address: "9 Garden Ct, Narrabeen NSW", status: "Deposit Received" },
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy NSW",
    status: "Install Scheduled",
  },
  { name: "Sofia Rossi", address: "22 Via Roma, Mona Vale NSW", status: "Quoted" },
  { name: "Noah Wilson", address: "77 Harbour Rd, Avalon Beach NSW", status: "Ordered" },
  { name: "Emma Clarke", address: "12 Maple Ln, Brookvale NSW", status: "Complete" },
  { name: "Derek Shaw", address: "77 Cedar Rd, Dee Why NSW", status: "Cancelled" },
  { name: "Bright Homes Pty Ltd", address: "45 Pittwater Rd, Mona Vale NSW", status: "Invoiced" },
];

/** Every job, searchable, with a call and the job a tap away. */
export function JobsScreen() {
  return (
    <>
      <TopBar />
      <div className="px-4">
        <h3 className="mt-6 text-[26px] font-semibold tracking-tight">Quotebook</h3>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-(--ui-raised) px-4 py-3 text-[16px] text-(--ui-faint) ring-1 ring-(--ui-border)">
          <LuSearch size={16} /> Search
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[14px] text-(--ui-muted)">Total 20 jobs</span>
          <span
            className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[15px] font-semibold text-white"
            style={{ background: ORANGE }}
          >
            <LuPlus size={16} /> New Job
          </span>
        </div>
        <div className="mt-4 space-y-2.5">
          {jobs.map((job) => (
            <div key={job.name} className={`${surface} flex items-center gap-3 p-4`}>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[16px] font-semibold">{job.name}</p>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-(--ui-muted)">
                  <LuMapPin size={12} className="shrink-0" />
                  <span className="truncate">{job.address}</span>
                </p>
                <Chip status={job.status} className="mt-2" />
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-(--ui-raised) ring-1 ring-(--ui-border)">
                <LuPhone size={15} />
              </span>
              <span
                className="grid size-9 place-items-center rounded-full text-white"
                style={{ background: ORANGE }}
              >
                <LuChevronRight size={17} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const nav = ["Quotebook", "Calendar", "Clients", "Pricing", "Settings"];
const rows: { name: string; address: string; phone: string; total: string; status: Status }[] = [
  {
    name: "James Ng",
    address: "12 Barrenjoey Rd, Avalon Beach",
    phone: "02 9918 1001",
    total: "—",
    status: "To Quote",
  },
  {
    name: "Sofia Rossi",
    address: "22 Via Roma, Mona Vale",
    phone: "0417 987 654",
    total: "$3,480.00",
    status: "Quoted",
  },
  {
    name: "Priya Patel",
    address: "9 Garden Ct, Narrabeen",
    phone: "0422 111 222",
    total: "$5,056.00",
    status: "Deposit Received",
  },
  {
    name: "Noah Wilson",
    address: "77 Harbour Rd, Avalon Beach",
    phone: "02 9976 6655",
    total: "$1,912.50",
    status: "Ordered",
  },
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy",
    phone: "02 9971 4400",
    total: "$12,640.00",
    status: "Install Scheduled",
  },
  {
    name: "Bright Homes Pty Ltd",
    address: "45 Pittwater Rd, Mona Vale",
    phone: "02 9948 2000",
    total: "$7,215.00",
    status: "Invoiced",
  },
  {
    name: "Emma Clarke",
    address: "12 Maple Ln, Brookvale",
    phone: "0414 555 666",
    total: "$1,262.42",
    status: "Complete",
  },
];

/** The office's view: every job in one table, filterable by stage. */
export function DesktopJobs() {
  return (
    <div className="px-5 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8">
      <div className="flex justify-center">
        <div
          className={`${surface} flex gap-1 rounded-full p-1 text-[13px] font-medium sm:text-sm`}
        >
          {nav.map((item, i) => (
            <span
              key={item}
              className={`rounded-full px-3 py-1.5 sm:px-4 ${i === 0 ? "text-white" : ""} ${i > 3 ? "max-sm:hidden" : ""}`}
              style={i === 0 ? { background: ORANGE } : undefined}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
      <h3 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">Quotebook</h3>
      <div className={`${surface} mt-4 p-3 sm:p-4`}>
        <div className="flex items-center gap-2">
          <span className="flex flex-1 items-center gap-2 rounded-xl bg-(--ui-raised) px-3 py-2 text-sm text-(--ui-faint) ring-1 ring-(--ui-border)">
            <LuSearch size={14} /> Search
          </span>
          {["Status", "Columns"].map((label) => (
            <span
              key={label}
              className="flex items-center gap-1.5 rounded-xl bg-(--ui-raised) px-3 py-2 text-sm font-medium ring-1 ring-(--ui-border) max-sm:hidden"
            >
              {label} <LuChevronDown size={13} />
            </span>
          ))}
          <span
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-white"
            style={{ background: ORANGE }}
          >
            <LuPlus size={14} /> New Job
          </span>
        </div>
        <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-(--ui-border)">
          {/* table! and max-w-none! undo the site's rule for prose tables, which scroll. */}
          <table className="table! w-full max-w-none! text-left text-[13px]">
            <thead className="bg-(--ui-bg) text-xs text-(--ui-muted)">
              <tr>
                <th className="px-3 py-2.5 font-medium">Name</th>
                <th className="px-3 py-2.5 font-medium max-md:hidden">Address</th>
                <th className="px-3 py-2.5 font-medium max-lg:hidden">Phone</th>
                <th className="px-3 py-2.5 text-right font-medium max-sm:hidden">Total</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="bg-(--ui-raised)">
              {rows.map((row) => (
                <tr key={row.name} className="border-t border-(--ui-border)">
                  <td className="px-3 py-3 font-semibold whitespace-nowrap">{row.name}</td>
                  <td className="px-3 py-3 whitespace-nowrap max-md:hidden">{row.address}</td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums max-lg:hidden">
                    {row.phone}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums max-sm:hidden">
                    {row.total}
                  </td>
                  <td className="px-3 py-3">
                    <Chip status={row.status} />
                  </td>
                  <td className="pr-3 text-(--ui-muted)">
                    <LuEllipsisVertical size={15} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
