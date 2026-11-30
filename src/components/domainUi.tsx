"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Bird,
  BookOpen,
  BusFront,
  Check,
  Cloud,
  Fish,
  Flower2,
  Heart,
  House,
  Leaf,
  Minus,
  Music,
  Rocket,
  School,
  Smile,
  Star,
  Sun,
  Sunrise,
  X,
  type LucideIcon,
} from "lucide-react";
import type { AvatarColor, AvatarIcon } from "@/domain/avatars";
import { formatTime } from "@/domain/dateKey";
import { STATUS_LABELS } from "@/domain/events";
import type { Counts, EventEntry, EventKey, EventStatus } from "@/domain/types";

export const AVATAR_ICON_COMPONENTS: Record<AvatarIcon, LucideIcon> = {
  star: Star,
  rocket: Rocket,
  sun: Sun,
  book: BookOpen,
  heart: Heart,
  cloud: Cloud,
  leaf: Leaf,
  music: Music,
  fish: Fish,
  bird: Bird,
  flower: Flower2,
  smile: Smile,
};

/** Tons claros que funcionam sobre o asfalto (ícone do avatar e amostras de cor). */
export const AVATAR_TINT: Record<AvatarColor, string> = {
  sky: "#7DD3FC",
  emerald: "#6EE7B7",
  amber: "#FCD34D",
  rose: "#F59EB5",
  violet: "#C4B5FD",
  teal: "#5EEAD4",
  orange: "#FDBA74",
  indigo: "#A5B4FC",
  lime: "#BEF264",
  pink: "#F9A8D4",
};

export function Avatar({ icon, color, size = "md", dim }: { icon: string; color: string; size?: "sm" | "md" | "lg"; dim?: boolean }) {
  const Icon = AVATAR_ICON_COMPONENTS[icon as AvatarIcon] ?? Star;
  const tint = AVATAR_TINT[color as AvatarColor] ?? AVATAR_TINT.sky;
  const dims = size === "sm" ? "size-9" : size === "lg" ? "size-14" : "size-11";
  const iconDims = size === "sm" ? "size-[18px]" : size === "lg" ? "size-7" : "size-[22px]";
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-road2 ${dims} ${dim ? "opacity-50" : ""}`}>
      <Icon className={iconDims} style={{ color: tint }} strokeWidth={2.1} />
    </span>
  );
}

/** Ícone de cada um dos 4 eventos. */
export const EVENT_ICON: Record<EventKey, LucideIcon> = {
  embarque_escola: Sunrise,
  desembarque_escola: School,
  embarque_casa: BusFront,
  desembarque_casa: House,
};

/** Cor por status: texto (`text`), fundo do marcador (`pin`) e ícone do marcador. */
export const STATUS_STYLE: Record<EventStatus, { text: string; pin: string; icon: LucideIcon | null; hex: string }> = {
  pendente: { text: "text-lane", pin: "bg-lane", icon: null, hex: "#FFD400" },
  confirmado: { text: "text-ok", pin: "bg-ok", icon: Check, hex: "#34D399" },
  nao_compareceu: { text: "text-falta", pin: "bg-falta", icon: X, hex: "#F87171" },
  nao_se_aplica: { text: "text-mute", pin: "bg-na", icon: Minus, hex: "#55575C" },
};

/** Texto de status em mono, com horário quando houver (cor + texto + marcador = RNF-02). */
export function StatusBadge({ entry, size = "md" }: { entry: EventEntry; size?: "sm" | "md" }) {
  const s = STATUS_STYLE[entry.status];
  const time = entry.status !== "pendente" ? formatTime(entry.updatedAt) : "";
  const label = entry.status === "confirmado" && time ? `Confirmado às ${time}` : STATUS_LABELS[entry.status];
  return (
    <span className={`font-mono font-medium ${s.text} ${size === "sm" ? "text-[12px]" : "text-[13px]"}`}>
      {label}
      {entry.status !== "confirmado" && entry.status !== "pendente" && time && <span className="text-mute"> · {time}</span>}
    </span>
  );
}

/** Marcador redondo da estrada. */
export function Pin({
  status,
  size = 22,
  children,
  className = "",
  style,
}: {
  status?: EventStatus;
  size?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const s = status ? STATUS_STYLE[status] : null;
  const Icon = s?.icon;
  return (
    <span
      aria-hidden
      className={`pin flex shrink-0 items-center justify-center rounded-full ${s ? s.pin : ""} ${className}`}
      style={{ width: size, height: size, ...style }}
    >
      {children ?? (Icon ? <Icon className="text-asphalt" style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={3.4} /> : null)}
    </span>
  );
}

/** Estrada: lista com linha tracejada amarela ligando os marcadores. `x` = centro do marcador. */
export function Road({ children, x = 29, className = "", as = "div" }: { children: ReactNode; x?: number; className?: string; as?: "div" | "ul" }) {
  const Tag = as;
  return (
    <Tag className={`road flex flex-col gap-2 ${className}`} style={{ "--road-x": `${x - 1.5}px` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Três contadores Confirmados / Pendentes / Não compareceu em mono. */
export function CountersRow({ counts, compact }: { counts: Counts; compact?: boolean }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const items: [string, number, string][] = [
    ["confirmados", counts.confirmed, "text-ok"],
    ["pendentes", counts.pending, "text-lane"],
    ["não compareceu", counts.absent, "text-falta"],
  ];
  return (
    <dl className={`flex flex-wrap gap-x-4 gap-y-1 font-mono ${compact ? "text-[12px]" : "text-[13px]"}`}>
      {items.map(([label, value, cls]) => (
        <div key={label} className={`flex items-baseline gap-1 ${cls}`}>
          <dd className="font-bold tabular-nums">{pad(value)}</dd>
          <dt>{label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[15px] font-semibold text-ink">{label}</span>
        <span className="font-mono text-sm font-bold tabular-nums text-mute">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
        className="h-1.5 w-full overflow-hidden rounded-full bg-road2"
      >
        <div className="h-full rounded-full bg-lane transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Barra de proporção confirmados / pendentes / faltas (histórico). */
export function ProportionBar({ counts }: { counts: Counts }) {
  const total = counts.confirmed + counts.pending + counts.absent;
  if (total === 0) return <div className="h-1.5 rounded-full bg-road2" aria-hidden />;
  const w = (n: number) => `${(n / total) * 100}%`;
  return (
    <div className="flex h-1.5 overflow-hidden rounded-full bg-road2" aria-hidden>
      <i className="block bg-ok" style={{ width: w(counts.confirmed) }} />
      <i className="block bg-lane" style={{ width: w(counts.pending) }} />
      <i className="block bg-falta" style={{ width: counts.absent ? `max(3%, ${w(counts.absent)})` : "0" }} />
    </div>
  );
}
