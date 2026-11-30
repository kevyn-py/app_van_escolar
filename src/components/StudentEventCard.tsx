"use client";

import { memo, useEffect, useState } from "react";
import { BusFront, Check, EllipsisVertical } from "lucide-react";
import { isAwaitingDropoff } from "@/domain/day";
import type { DayStudentEntry, EventKey } from "@/domain/types";
import { Avatar, Pin, StatusBadge } from "./domainUi";

interface Props {
  entry: DayStudentEntry;
  eventKey: EventKey;
  busy: boolean;
  onConfirm: (entry: DayStudentEntry) => void;
  onOpenMenu: (entry: DayStudentEntry) => void;
}

function AwaitingStrip() {
  return (
    <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-lane px-2.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-asphalt">
      <BusFront className="size-4 shrink-0" aria-hidden />
      Na van — aguardando desembarque
    </p>
  );
}

function MenuButton({ entry, busy, onOpenMenu }: Pick<Props, "entry" | "busy" | "onOpenMenu">) {
  return (
    <button
      type="button"
      onClick={() => onOpenMenu(entry)}
      disabled={busy}
      aria-label={`Ajustar status de ${entry.nameSnapshot}`}
      className="flex size-11 shrink-0 items-center justify-center rounded-xl text-mute hover:bg-road2 hover:text-ink disabled:opacity-50"
    >
      <EllipsisVertical className="size-5" aria-hidden />
    </button>
  );
}

/** Parada na estrada: uma criança no evento selecionado. */
export const StudentEventCard = memo(function StudentEventCard({ entry, eventKey, busy, onConfirm, onOpenMenu }: Props) {
  const ev = entry.events[eventKey];
  const awaiting = isAwaitingDropoff(entry, eventKey);
  const pending = ev.status === "pendente";

  return (
    <li className="flex items-center gap-3">
      <span className="flex w-[34px] shrink-0 justify-center">
        <Pin status={ev.status} size={24} />
      </span>
      <div className={`min-w-0 flex-1 rounded-xl bg-road py-2 pl-3 pr-1.5 ${awaiting ? "ring-2 ring-lane" : ""} ${ev.status === "nao_se_aplica" ? "opacity-70" : ""}`}>
        <div className="flex items-center gap-2.5">
          <Avatar icon={entry.avatarIconSnapshot} color={entry.avatarColorSnapshot} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold leading-tight">{entry.nameSnapshot}</p>
            <StatusBadge entry={ev} size="sm" />
          </div>
          {pending && (
            <button
              type="button"
              onClick={() => onConfirm(entry)}
              disabled={busy}
              aria-label={`Confirmar ${entry.nameSnapshot}`}
              className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-lane px-3.5 font-bold uppercase tracking-[0.06em] text-asphalt active:scale-[0.97] disabled:opacity-60"
            >
              <Check className="size-4" strokeWidth={3.2} aria-hidden />
              OK
            </button>
          )}
          <MenuButton entry={entry} busy={busy} onOpenMenu={onOpenMenu} />
        </div>
        {awaiting && (
          <div className="pr-1.5">
            <AwaitingStrip />
          </div>
        )}
      </div>
    </li>
  );
});

/** Cartão de destaque da próxima criança pendente, com botão largo de confirmação. */
export function NextStudentCard({
  entry,
  eventKey,
  verb,
  busy,
  onConfirm,
  onOpenMenu,
}: Props & { verb: string }) {
  const awaiting = isAwaitingDropoff(entry, eventKey);
  // Ao trocar a criança em destaque, o botão fica travado por um instante para evitar
  // que um toque duplo confirme a próxima criança por engano. (O componente é remontado por `key`.)
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <section aria-label="Próxima criança" className="rounded-2xl bg-road p-3.5 ring-2 ring-lane">
      <div className="flex items-center gap-3">
        <Avatar icon={entry.avatarIconSnapshot} color={entry.avatarColorSnapshot} />
        <div className="min-w-0 flex-1">
          <p className="label-up text-lane">Próxima criança</p>
          <p className="truncate text-[21px] font-bold leading-tight">{entry.nameSnapshot}</p>
        </div>
        <MenuButton entry={entry} busy={busy} onOpenMenu={onOpenMenu} />
      </div>
      {awaiting && <AwaitingStrip />}
      <button
        type="button"
        onClick={() => onConfirm(entry)}
        disabled={busy || !armed}
        aria-label={`Confirmar ${entry.nameSnapshot}`}
        className="mt-3 flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-lane text-base font-bold uppercase tracking-[0.06em] text-asphalt active:scale-[0.99] disabled:opacity-60"
      >
        <Check className="size-5" strokeWidth={3.2} aria-hidden />
        {verb}
      </button>
    </section>
  );
}
