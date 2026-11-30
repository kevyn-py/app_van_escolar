"use client";

import { useState } from "react";
import { Check, Clock, Minus, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { EVENTS, STATUS_LABELS } from "@/domain/events";
import type { DayStudentEntry, EventKey, EventStatus } from "@/domain/types";
import { Avatar } from "./domainUi";
import { Button, Modal } from "./ui";

const OPTIONS: Record<EventStatus, { label: string; icon: LucideIcon; cls: string; hint?: string }> = {
  confirmado: { label: "Confirmar", icon: Check, cls: "text-ok" },
  nao_compareceu: { label: "Não compareceu", icon: X, cls: "text-falta" },
  nao_se_aplica: { label: "Não se aplica hoje", icon: Minus, cls: "text-mute", hint: "Ex.: a família buscou na escola" },
  pendente: { label: "Voltar para Pendente", icon: Clock, cls: "text-lane" },
};

const ORDER: EventStatus[] = ["confirmado", "nao_compareceu", "nao_se_aplica", "pendente"];

const CURRENT_CLS: Record<EventStatus, string> = {
  pendente: "bg-lane text-asphalt",
  confirmado: "bg-ok text-asphalt",
  nao_compareceu: "bg-falta text-asphalt",
  nao_se_aplica: "bg-road2 text-ink",
};

/** Menu de ajuste de status. Reverter um "Confirmado" exige confirmação leve (RN-11). */
export function StatusMenu({
  entry,
  eventKey,
  onClose,
  onSelect,
}: {
  entry: DayStudentEntry | null;
  eventKey: EventKey;
  onClose: () => void;
  onSelect: (entry: DayStudentEntry, status: EventStatus) => void;
}) {
  const [confirming, setConfirming] = useState<EventStatus | null>(null);
  const current = entry?.events[eventKey];

  function close() {
    setConfirming(null);
    onClose();
  }

  function choose(status: EventStatus) {
    if (!entry || !current) return;
    if (current.status === "confirmado" && status !== "confirmado" && confirming !== status) {
      setConfirming(status);
      return;
    }
    setConfirming(null);
    onSelect(entry, status);
  }

  return (
    <Modal open={Boolean(entry)} onClose={close} title="Ajustar status">
      {entry && current && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar icon={entry.avatarIconSnapshot} color={entry.avatarColorSnapshot} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-bold">{entry.nameSnapshot}</p>
              <p className="label-up text-mute">{EVENTS[eventKey].label}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 font-mono text-[12px] font-bold ${CURRENT_CLS[current.status]}`}>
              {STATUS_LABELS[current.status].toLowerCase()}
            </span>
          </div>

          {confirming ? (
            <div className="rounded-xl bg-road p-4 ring-2 ring-lane">
              <p className="mb-3 flex items-start gap-2 text-[15px] font-bold">
                <TriangleAlert className="mt-0.5 size-5 shrink-0 text-lane" aria-hidden />
                Alterar de “Confirmado” para “{STATUS_LABELS[confirming]}”?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => setConfirming(null)}>
                  Manter
                </Button>
                <Button onClick={() => choose(confirming)}>Sim, alterar</Button>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {ORDER.filter((s) => s !== current.status).map((s) => {
                const o = OPTIONS[s];
                const Icon = o.icon;
                return (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => choose(s)}
                      className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-road px-3.5 py-2 text-left hover:bg-road2"
                    >
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-road2 ${o.cls}`}>
                        <Icon className="size-5" strokeWidth={2.8} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-[17px] font-bold ${o.cls}`}>{o.label}</span>
                        {o.hint && <span className="block text-[13px] text-mute">{o.hint}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Modal>
  );
}
