"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, ChevronDown, Lock, Search } from "lucide-react";
import { useAppData } from "@/hooks/useAppData";
import { formatDateShort, formatTime, formatWeekday, isValidDateKey } from "@/domain/dateKey";
import { EVENT_LIST, ROUTE_PROFILE_LABELS, STATUS_LABELS } from "@/domain/events";
import { compareNames, matchesSearch } from "@/domain/text";
import type { DailyRecord } from "@/domain/types";
import { getDay } from "@/services/dailyRecordsService";
import { EmptyState, Spinner, primaryLinkClass } from "@/components/ui";
import { Avatar, CountersRow, EVENT_ICON, Pin, Road, STATUS_STYLE } from "@/components/domainUi";

export default function HistoricoDetalhePage() {
  const params = useParams<{ data: string }>();
  const dateKey = params.data;
  const { uid, todayKey, today, todayLoaded } = useAppData();
  const isToday = dateKey === todayKey;
  const valid = isValidDateKey(dateKey);

  const [past, setPast] = useState<{ key: string; record: DailyRecord | null } | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!uid || !valid || isToday) return;
    let alive = true;
    // Registros passados são imutáveis: leitura única, sem listener (economia de leituras).
    getDay(uid, dateKey)
      .then((record) => alive && setPast({ key: dateKey, record }))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [uid, dateKey, valid, isToday]);

  const record = isToday ? today : past?.key === dateKey ? past.record : null;
  const loading = valid && !error && (isToday ? !todayLoaded : past?.key !== dateKey);

  const entries = useMemo(
    () =>
      record
        ? Object.values(record.students)
            .filter((e) => matchesSearch(e.nameSnapshot, query))
            .sort((a, b) => compareNames(a.nameSnapshot, b.nameSnapshot))
        : [],
    [record, query],
  );

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <Link
          href="/historico"
          aria-label="Voltar para o Histórico"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-road text-ink hover:bg-road2"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] font-bold leading-tight">{valid ? `${formatWeekday(dateKey)}, ${formatDateShort(dateKey)}` : "Data inválida"}</h1>
          <p className="label-up mt-0.5 inline-flex items-center gap-1 text-mute">
            <Lock className="size-3" aria-hidden />
            {isToday ? "Hoje — Em andamento (somente leitura)" : "Registro Histórico (Somente leitura)"}
          </p>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p role="alert" className="rounded-xl bg-falta/15 p-4 text-[15px] font-semibold text-falta">
          Não foi possível carregar este dia. Verifique sua conexão.
        </p>
      ) : !record ? (
        <EmptyState
          icon={<CalendarDays className="size-7" aria-hidden />}
          title="Não há registros para esta data"
          description="Nenhum registro encontrado para esta data."
          action={
            <Link href="/historico" className={`mt-1 ${primaryLinkClass}`}>
              Voltar ao Histórico
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {EVENT_LIST.map((ev) => {
              const Icon = EVENT_ICON[ev.key];
              return (
                <div key={ev.key} className="rounded-xl bg-road p-3">
                  <p className="label-up mb-1 flex items-center gap-1.5 text-mute">
                    <Icon className="size-3.5" aria-hidden />
                    {ev.shortLabel}
                  </p>
                  <CountersRow counts={record.summary.events[ev.key]} compact />
                </div>
              );
            })}
          </div>

          <label className="relative">
            <span className="sr-only">Buscar aluno neste dia</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar aluno neste dia"
              className="min-h-12 w-full rounded-xl bg-road pl-10 pr-3 text-base text-ink outline-none ring-2 ring-inset ring-transparent focus:ring-lane"
            />
          </label>

          {entries.length === 0 ? (
            <p className="rounded-xl bg-road p-6 text-center text-[15px] text-mute">Nenhum aluno encontrado.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {entries.map((e) => {
                const expanded = open === e.studentId;
                return (
                  <li key={e.studentId} className={`overflow-hidden rounded-xl bg-road ${expanded ? "ring-2 ring-lane" : ""}`}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : e.studentId)}
                      className="flex min-h-16 w-full items-center gap-3 p-3 text-left hover:bg-road2"
                    >
                      <Avatar icon={e.avatarIconSnapshot} color={e.avatarColorSnapshot} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[17px] font-bold">{e.nameSnapshot}</p>
                        {e.removed && <p className="label-up text-mute">Cadastro desativado/removido</p>}
                      </div>
                      <span className="flex items-center gap-1">
                        {EVENT_LIST.map((ev) => (
                          <span
                            key={ev.key}
                            title={`${ev.label}: ${STATUS_LABELS[e.events[ev.key].status]}`}
                            className={`block size-3 rounded-full ${STATUS_STYLE[e.events[ev.key].status].pin}`}
                          >
                            <span className="sr-only">
                              {ev.label}: {STATUS_LABELS[e.events[ev.key].status]}
                            </span>
                          </span>
                        ))}
                      </span>
                      <ChevronDown className={`size-5 shrink-0 transition-transform ${expanded ? "rotate-180 text-lane" : "text-mute"}`} aria-hidden />
                    </button>
                    {expanded && (
                      <div className="px-3 pb-3">
                        <p className="label-up mb-2 text-mute">Perfil no dia: {ROUTE_PROFILE_LABELS[e.routeProfileSnapshot]}</p>
                        <Road as="ul" x={12} className="gap-1.5">
                          {EVENT_LIST.map((ev) => {
                            const entry = e.events[ev.key];
                            const st = STATUS_STYLE[entry.status];
                            return (
                              <li key={ev.key} className="flex items-center gap-2.5 py-1">
                                <Pin status={entry.status} size={24} />
                                <span className="min-w-0 flex-1 text-[15px] font-semibold">
                                  {ev.order}. {ev.label}
                                </span>
                                <span className={`font-mono text-[12px] ${st.text}`}>{STATUS_LABELS[entry.status]}</span>
                                <span className="w-12 text-right font-mono text-[13px] font-bold tabular-nums">
                                  {entry.updatedAt ? formatTime(entry.updatedAt) : "—"}
                                </span>
                              </li>
                            );
                          })}
                        </Road>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
