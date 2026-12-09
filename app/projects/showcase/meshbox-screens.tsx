// The Meshbox screens of the Hikes iOS app (hikes-ios Hikes/Meshbox), rebuilt
// at 390 × 844 in iOS's dark grouped style. Every reading and name is sample data.

import {
  LuAntenna,
  LuChevronLeft,
  LuDroplets,
  LuGauge,
  LuGlobe,
  LuMapPin,
  LuMic,
  LuMountain,
  LuPower,
  LuSquarePen,
  LuThermometer,
  LuUsers,
  LuVolume2,
} from "react-icons/lu";
import { StatusBar } from "./app-ui";

const card = "rounded-[18px] bg-[#1c1c1e]";
const muted = "text-[#8e8e93]";

function NavBar({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <div className="relative flex h-[44px] items-center justify-between px-[16px] text-[17px]">
      <span className="flex items-center text-[#5e9cff]">
        <LuChevronLeft size={26} strokeWidth={2.4} />
      </span>
      <span className="absolute left-1/2 -translate-x-1/2 font-semibold">{title}</span>
      <span className="text-[#5e9cff]">{right}</span>
    </div>
  );
}

function TintChip({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-[4px] rounded-full px-[8px] py-[4px] text-[12px] font-medium"
      style={{ color, background: `${color}24` }}
    >
      {children}
    </span>
  );
}

function Spark({ points, color }: { points: number[]; color: string }) {
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const d = points
    .map(
      (p, i) =>
        `${i ? "L" : "M"}${(i / (points.length - 1)) * 140} ${26 - ((p - lo) / (hi - lo || 1)) * 24}`,
    )
    .join(" ");
  return (
    <svg viewBox="0 0 140 28" className="mt-[8px] h-[28px] w-full" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

function Tile({
  icon,
  title,
  value,
  unit,
  note,
  color,
  points,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  unit: string;
  note: string;
  color: string;
  points: number[];
}) {
  return (
    <div className={`${card} p-[14px]`}>
      <div className="flex items-center gap-[6px] text-[13px] font-semibold" style={{ color }}>
        {icon}
        {title}
      </div>
      <div className="mt-[6px] flex items-baseline gap-[3px]">
        <span className="text-[30px] font-semibold tabular-nums">{value}</span>
        <span className={`text-[15px] ${muted}`}>{unit}</span>
      </div>
      <div className={`text-[12px] ${muted}`}>{note}</div>
      <Spark points={points} color={color} />
    </div>
  );
}

/** MeshboxView: the box at a glance. */
export function BoxScreen() {
  return (
    <div className="h-full bg-black text-white">
      <StatusBar />
      <NavBar title="Meshbox" />
      <div className="space-y-[14px] px-[16px] pt-[8px]">
        <div className={`${card} flex items-center gap-[14px] p-[14px]`}>
          <div className="flex-1">
            <div className="flex items-center gap-[8px] text-[15px] font-medium">
              <span className="size-[8px] rounded-full bg-[#30d158] shadow-[0_0_0_4px_rgba(48,209,88,0.25)]" />
              Connected · syncing log
            </div>
            <div className="mt-[10px] flex flex-wrap gap-[6px]">
              <TintChip color="#409cff">
                <LuMapPin size={12} /> 9 sats
              </TintChip>
              <TintChip color="#bf7af0">3 nearby</TintChip>
              <TintChip color="#ff6961">
                <LuAntenna size={12} /> Radio on
              </TintChip>
            </div>
          </div>
          <svg viewBox="0 0 64 64" className="size-[64px]" aria-hidden="true">
            <circle cx="32" cy="32" r="27" fill="none" stroke="#2c2c2e" strokeWidth="7" />
            <circle
              cx="32"
              cy="32"
              r="27"
              fill="none"
              stroke="#30d158"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${0.78 * 169.6} 169.6`}
              transform="rotate(-90 32 32)"
            />
            <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
              78%
            </text>
          </svg>
        </div>

        <div>
          <div className="flex items-baseline justify-between px-[4px] pb-[8px]">
            <span className="text-[17px] font-semibold">Right Now</span>
            <span className={`text-[12px] ${muted}`}>just now</span>
          </div>
          <div className="grid grid-cols-2 gap-[10px]">
            <Tile
              icon={<LuThermometer size={14} />}
              title="Temperature"
              value="17.4"
              unit="°C"
              note="12°–19° · 6 h"
              color="#ff9f0a"
              points={[12, 12.4, 13.5, 15, 16.2, 17.8, 18.9, 18.4, 17.4]}
            />
            <Tile
              icon={<LuDroplets size={14} />}
              title="Humidity"
              value="64"
              unit="%"
              note="58%–81% · 6 h"
              color="#40c8e0"
              points={[81, 79, 74, 70, 64, 59, 58, 61, 64]}
            />
            <Tile
              icon={<LuGauge size={14} />}
              title="Pressure"
              value="1009"
              unit="hPa"
              note="Falling"
              color="#7d7aff"
              points={[1014, 1013.6, 1013, 1012.1, 1011.5, 1010.6, 1010, 1009.4, 1009]}
            />
            <Tile
              icon={<LuMountain size={14} />}
              title="Altitude"
              value="684"
              unit="m"
              note="Moving"
              color="#93b58b"
              points={[960, 940, 870, 760, 640, 560, 590, 650, 684]}
            />
          </div>
        </div>

        <div className={`${card} p-[14px]`}>
          <div className="text-[17px] font-semibold">Log</div>
          <div className={`mt-[2px] text-[13px] ${muted}`}>
            4,812 records on the box · synced just now
          </div>
          <div className="mt-[10px] h-[6px] overflow-hidden rounded-full bg-[#2c2c2e]">
            <div className="h-full w-[92%] rounded-full bg-[#93b58b]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Meter({ lit, color }: { lit: number; color: (i: number) => string }) {
  return (
    <div className="flex h-[18px] items-end gap-[3px]">
      {Array.from({ length: 20 }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed segments
          key={i}
          className="flex-1 rounded-[1.5px]"
          style={{ height: 8 + i * 0.5, background: i < lit ? color(i) : "rgba(142,142,147,0.18)" }}
        />
      ))}
    </div>
  );
}

function Band({
  band,
  name,
  mhz,
  tag,
  lit,
  selected,
}: {
  band: string;
  name: string;
  mhz: string;
  tag?: "RX";
  lit: number;
  selected?: boolean;
}) {
  return (
    <div
      className={`${card} p-[14px]`}
      style={{
        boxShadow: tag
          ? "inset 0 0 0 2px rgba(48,209,88,0.7), 0 0 24px rgba(48,209,88,0.2)"
          : selected
            ? "inset 0 0 0 1.5px rgba(94,156,255,0.5)"
            : undefined,
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-[6px]">
            <span className={`text-[12px] font-bold ${muted}`}>{band}</span>
            {tag ? (
              <span className="rounded-full bg-[#30d158] px-[5px] py-[1px] text-[9px] font-black text-white">
                {tag}
              </span>
            ) : null}
          </div>
          <div className="text-[17px] font-semibold">{name}</div>
        </div>
        <span className="flex size-[34px] items-center justify-center rounded-full bg-[#2c2c2e] text-[#5e9cff]">
          <LuVolume2 size={17} />
        </span>
      </div>
      <div className="mt-[6px] mb-[10px] flex items-baseline gap-[4px]">
        <span className="font-mono text-[40px] font-semibold tracking-tight">{mhz}</span>
        <span className={`text-[15px] ${muted}`}>MHz</span>
      </div>
      <Meter lit={lit} color={(i) => (i < 12 ? "#30d158" : i < 16 ? "#ffd60a" : "#ff9f0a")} />
    </div>
  );
}

/** RadioView: both bands, and hold to talk. */
export function RadioScreen() {
  return (
    <div className="h-full bg-black text-white">
      <StatusBar />
      <NavBar title="Radio" right={<LuPower size={20} />} />
      <div className="space-y-[12px] px-[16px] pt-[8px]">
        <div className={`${card} flex items-center gap-[10px] rounded-[16px] p-[12px]`}>
          <LuAntenna size={18} className="text-[#ff6961]" />
          <div className="flex-1">
            <div className="text-[15px] font-semibold">Radio on</div>
            <div className={`text-[12px] ${muted}`}>Listening on 2 m</div>
          </div>
          <span className={`flex items-center gap-[3px] text-[12px] tabular-nums ${muted}`}>
            <LuThermometer size={13} /> 38 °C
          </span>
        </div>
        <Band band="2 M" name="APRS" mhz="145.175" tag="RX" lit={9} />
        <Band band="70 CM" name="Simplex" mhz="439.000" lit={0} selected />
        <div className="flex flex-col items-center pt-[6px]">
          <div className="relative flex size-[168px] items-center justify-center rounded-full bg-[rgba(255,69,58,0.08)]">
            <div className="flex size-[132px] flex-col items-center justify-center gap-[4px] rounded-full bg-[linear-gradient(#ff6961,#e5372c)] shadow-[0_4px_10px_rgba(255,69,58,0.25)]">
              <LuMic size={34} strokeWidth={2.4} />
              <span className="text-[12px] font-semibold">Hold to talk</span>
            </div>
          </div>
          <div className={`mt-[10px] text-[12px] ${muted}`}>70 cm · 439.000 MHz · 1 W</div>
        </div>
      </div>
    </div>
  );
}

function Convo({
  avatar,
  title,
  preview,
  when,
  unread,
}: {
  avatar: React.ReactNode;
  title: string;
  preview: string;
  when: string;
  unread?: number;
}) {
  return (
    <div className="flex gap-[12px] px-[16px] py-[10px]">
      {avatar}
      <div className="min-w-0 flex-1 border-b border-white/10 pb-[12px]">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">{title}</span>
          <span className={`text-[12px] ${muted}`}>{when}</span>
        </div>
        <div className="flex items-start justify-between gap-[8px]">
          <span className={`line-clamp-2 text-[15px] ${muted}`}>{preview}</span>
          {unread ? (
            <span className="mt-[2px] rounded-full bg-[#0a84ff] px-[7px] py-[1px] text-[12px] font-bold">
              {unread}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const round = "flex size-[42px] shrink-0 items-center justify-center rounded-full text-white";

/** MessagesView: channels and direct messages on the mesh. */
export function MessagesScreen() {
  return (
    <div className="h-full bg-black text-white">
      <StatusBar />
      <NavBar title="Messages" right={<LuSquarePen size={20} />} />
      <div className="pt-[6px]">
        <Convo
          avatar={
            <span className={`${round} bg-[linear-gradient(#409cff,#0a6cff)]`}>
              <LuGlobe size={18} />
            </span>
          }
          title="LongFast"
          preview="QX7R: Clear up on the tableland, wind picking up from the west"
          when="3 min ago"
          unread={2}
        />
        <Convo
          avatar={
            <span className={`${round} bg-[linear-gradient(#93b58b,#5f7d5f)]`}>
              <LuUsers size={18} />
            </span>
          }
          title="Trip"
          preview="You: Camp by the river, 4 pm"
          when="18 min ago"
        />
        <Convo
          avatar={
            <span
              className={`${round} bg-[linear-gradient(#e0a458,#b57a2c)] text-[13px] font-bold`}
            >
              RDG
            </span>
          }
          title="Ridge Relay"
          preview="Solar node, heard at −9 dB"
          when="1 h ago"
        />
        <Convo
          avatar={
            <span
              className={`${round} bg-[linear-gradient(#bf7af0,#8a4fd0)] text-[13px] font-bold`}
            >
              K2P
            </span>
          }
          title="K2P Base"
          preview="Back at the car park, all good"
          when="Yesterday"
        />
      </div>
    </div>
  );
}
