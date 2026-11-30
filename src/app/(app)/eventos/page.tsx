"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, UserPlus } from "lucide-react";
import { useAppData, OfflineError } from "@/hooks/useAppData";
import { useToast } from "@/hooks/useToast";
import { countEvent } from "@/domain/day";
import { formatDateShort, formatWeekday } from "@/domain/dateKey";
import { EVENT_LIST, EVENTS, STATUS_LABELS, isEventKey } from "@/domain/events";
import { filterAndSortEntries } from "@/domain/text";
import type { DayStudentEntry, EventFilter, EventKey, EventStatus } from "@/domain/types";
import { Chip, EmptyState, Segmented, Spinner, primaryLinkClass } from "@/components/ui";
import { CountersRow, Road } from "@/components/domainUi";
import { NextStudentCard, StudentEventCard } from "@/components/StudentEventCard";
import { StatusMenu } from "@/components/StatusMenu";

export default function EventosPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <EventosContent />
    </Suspense>
  );
}

const SHORT: Record<EventKey, string> = {
  embarque_escola: "Embarque",
  desembarque_escola: "Desemb.",
  embarque_casa: "Embarque",
  desembarque_casa: "Desemb.",
};

function EventosContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { todayKey, todayEntries, todayLoaded, studentsLoaded, profile, setStatus, restoreEntry } = useAppData();
  const toast = useToast();

  const [filter, setFilter] = useState<EventFilter>("todos");
  const [query, setQuery] = useState("");
  const [menuEntry, setMenuEntry] = useState<DayStudentEntry | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const param = params.get("evento");
  const eventKey: EventKey = isEventKey(param) ? param : "embarque_escola";

  const selectEvent = useCallback(
    (key: EventKey) => router.replace(`/eventos?evento=${key}`, { scroll: false }),
    [router],
  );

  // Sem parâmetro na URL: posiciona uma única vez no primeiro evento com pendências.
  useEffect(() => {
    if (isEventKey(param) || !todayLoaded || todayEntries.length === 0) return;
    selectEvent(EVENT_LIST.find((e) => countEvent(todayEntries, e.key).pending > 0)?.key ?? "embarque_escola");
  }, [param, todayLoaded, todayEntries, selectEvent]);

  const counts = useMemo(() => countEvent(todayEntries, eventKey), [todayEntries, eventKey]);
  const list = useMemo(
    () =>
      filterAndSortEntries(todayEntries, eventKey, {
        filter,
        query,
        sort: profile?.preferences.defaultEventSort ?? "pending_first",
      }),
    [todayEntries, eventKey, filter, query, profile?.preferences.defaultEventSort],
  );
  // Próxima criança: a primeira pendente da lista, em destaque acima da estrada.
  const next = filter !== "concluidos" ? list.find((e) => e.events[eventKey].status === "pendente") : undefined;
  const rest = next ? list.filter((e) => e !== next) : list;

  const markBusy = (id: string, on: boolean) =>
    setBusyIds((cur) => {
      const n = new Set(cur);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  const change = useCallback(
    async (entry: DayStudentEntry, status: EventStatus) => {
      const id = entry.studentId;
      const key = eventKey;
      markBusy(id, true);
      try {
        const previous = await setStatus(id, key, status);
        const verb = status === "confirmado" ? "confirmado(a)" : `marcado(a) como “${STATUS_LABELS[status]}”`;
        toast.show({
          message: `${entry.nameSnapshot} ${verb}.`,
          tone: "success",
          actionLabel: "Desfazer",
          onAction: () => {
            restoreEntry(id, key, previous).catch((err) =>
              toast.show({
                tone: "error",
                message: err instanceof OfflineError ? "Sem conexão. Não foi possível desfazer." : "Não foi possível desfazer. Tente novamente.",
              }),
            );
          },
        });
      } catch (err) {
        toast.show({
          tone: "error",
          message: err instanceof OfflineError ? "Sem conexão com a internet. A alteração não foi salva." : "Não foi possível salvar a alteração. Tente novamente.",
        });
      } finally {
        markBusy(id, false);
      }
    },
    [eventKey, setStatus, restoreEntry, toast],
  );

  const onConfirm = useCallback((entry: DayStudentEntry) => void change(entry, "confirmado"), [change]);
  const onOpenMenu = useCallback((entry: DayStudentEntry) => setMenuEntry(entry), []);

  const ev = EVENTS[eventKey];
  const loading = !todayLoaded || !studentsLoaded;
  const verb = eventKey.startsWith("embarque") ? "Confirmar embarque" : "Confirmar desembarque";

  return (
    <>
      <header className="mb-3">
        <p className="label-up text-lane">
          Parada {ev.order} · {ev.route === "ida" ? "Ida" : "Volta"} · {formatWeekday(todayKey)} {formatDateShort(todayKey)}
        </p>
        <h1 className="text-[28px] font-bold leading-tight">{ev.label}</h1>
        {!loading && todayEntries.length > 0 && <CountersRow counts={counts} />}
      </header>

      {/* Seletor dos 4 eventos (RN-13), fixo no topo ao rolar */}
      <div className="sticky top-0 z-20 -mx-4 mb-3 bg-asphalt/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8">
        <Segmented
          label="Eventos do dia"
          value={eventKey}
          onChange={selectEvent}
          items={EVENT_LIST.map((e) => {
            const pending = countEvent(todayEntries, e.key).pending;
            return {
              value: e.key,
              ariaLabel: `${e.order}. ${e.label}${pending ? `, ${pending} pendentes` : ""}`,
              label: (
                <span className="flex flex-col items-center leading-tight">
                  <span>
                    {e.order} {SHORT[e.key]}
                  </span>
                  <span className="font-mono text-[10px] opacity-80">{pending ? `${pending} pend.` : "ok"}</span>
                </span>
              ),
            };
          })}
        />
      </div>

      {loading ? (
        <Spinner />
      ) : todayEntries.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="size-7" aria-hidden />}
          title="Nenhum aluno ativo hoje"
          description="Cadastre ou reative alunos para registrar os eventos do dia."
          action={
            <Link href="/alunos" className={`mt-1 ${primaryLinkClass}`}>
              Ir para Alunos
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              <Chip active={filter === "todos"} onClick={() => setFilter("todos")}>
                Todos
              </Chip>
              <Chip active={filter === "pendentes"} onClick={() => setFilter("pendentes")} count={counts.pending}>
                Pendentes
              </Chip>
              <Chip active={filter === "concluidos"} onClick={() => setFilter("concluidos")}>
                Concluídos
              </Chip>
            </div>
            <label className="relative sm:ml-auto sm:w-64">
              <span className="sr-only">Buscar aluno</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar aluno"
                className="min-h-11 w-full rounded-xl bg-road pl-10 pr-3 text-base text-ink outline-none ring-2 ring-inset ring-transparent focus:ring-lane"
              />
            </label>
          </div>

          {next && (
            <div className="mb-3">
              <NextStudentCard
                key={`${eventKey}:${next.studentId}`}
                entry={next}
                eventKey={eventKey}
                verb={verb}
                busy={busyIds.has(next.studentId)}
                onConfirm={onConfirm}
                onOpenMenu={onOpenMenu}
              />
            </div>
          )}

          {list.length === 0 ? (
            <p className="rounded-xl bg-road p-6 text-center text-[15px] text-mute">
              {filter === "pendentes" && !query ? "Nenhum aluno pendente neste evento." : "Nenhum aluno encontrado."}
            </p>
          ) : (
            rest.length > 0 && (
              <Road as="ul" x={17}>
                {rest.map((entry) => (
                  <StudentEventCard
                    key={entry.studentId}
                    entry={entry}
                    eventKey={eventKey}
                    busy={busyIds.has(entry.studentId)}
                    onConfirm={onConfirm}
                    onOpenMenu={onOpenMenu}
                  />
                ))}
              </Road>
            )
          )}
        </>
      )}

      <StatusMenu
        entry={menuEntry ? (todayEntries.find((e) => e.studentId === menuEntry.studentId) ?? null) : null}
        eventKey={eventKey}
        onClose={() => setMenuEntry(null)}
        onSelect={(entry, status) => {
          setMenuEntry(null);
          void change(entry, status);
        }}
      />
    </>
  );
}
