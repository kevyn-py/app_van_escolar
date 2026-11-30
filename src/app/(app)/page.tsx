"use client";

import Link from "next/link";
import { ChevronRight, UserPlus, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppData } from "@/hooks/useAppData";
import { computeSummary, progress } from "@/domain/day";
import { formatDateShort, formatWeekday } from "@/domain/dateKey";
import { EVENT_LIST } from "@/domain/events";
import { EmptyState, Spinner, primaryLinkClass } from "@/components/ui";
import { CountersRow, EVENT_ICON, Pin, ProgressBar, Road } from "@/components/domainUi";

export default function InicioPage() {
  const { user } = useAuth();
  const { profile, todayKey, today, todayEntries, students, studentsLoaded, todayLoaded } = useAppData();

  const name = (profile?.displayName || user?.displayName || "").split(" ")[0];
  const activeCount = students.filter((s) => s.active).length;
  const summary = today ? computeSummary(today.students) : null;
  const overall = summary ? progress(summary.total) : { done: 0, total: 0, percent: 0 };
  const current = summary ? EVENT_LIST.find((e) => summary.events[e.key].pending > 0) : undefined;

  return (
    <>
      <header className="mb-4">
        <p className="label-up text-mute">
          {formatWeekday(todayKey)} · {formatDateShort(todayKey)}
          {name ? ` · Olá, ${name}` : ""}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[32px] font-bold leading-tight">Rota de hoje</h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-road px-3 py-1 font-mono text-[12px] text-mute">
            <Users className="size-3.5" aria-hidden />
            {activeCount} {activeCount === 1 ? "aluno ativo" : "alunos ativos"}
          </span>
        </div>
      </header>

      {!studentsLoaded || !todayLoaded ? (
        <Spinner />
      ) : todayEntries.length === 0 || !summary ? (
        <EmptyState
          icon={<UserPlus className="size-7" aria-hidden />}
          title={students.length === 0 ? "Cadastre o primeiro aluno" : "Nenhum aluno ativo hoje"}
          description={
            students.length === 0
              ? "Para começar a operação do dia, cadastre as crianças transportadas."
              : "Ative ou cadastre alunos para que apareçam na operação de hoje."
          }
          action={
            <Link href="/alunos" className={`mt-1 ${primaryLinkClass}`}>
              Ir para Alunos
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-2">
            <ProgressBar done={overall.done} total={overall.total} label={`${overall.done} de ${overall.total} verificações concluídas`} />
            <CountersRow counts={summary.total} />
          </section>

          <Road x={19} className="pt-1">
            {EVENT_LIST.map((ev, i) => {
              const c = summary.events[ev.key];
              const Icon = EVENT_ICON[ev.key];
              const isNow = current?.key === ev.key;
              const applicableTotal = c.confirmed + c.pending + c.absent;
              const done = applicableTotal > 0 && c.pending === 0;
              return (
                <Link key={ev.key} href={`/eventos?evento=${ev.key}`} className="group flex items-center gap-3">
                  <Pin size={38} className={isNow ? "bg-lane text-asphalt" : done ? "bg-ok text-asphalt" : "bg-road2 text-ink"}>
                    <Icon className="size-5" aria-hidden />
                  </Pin>
                  <div className={`min-w-0 flex-1 rounded-xl bg-road p-3.5 transition group-hover:bg-road2 ${isNow ? "ring-2 ring-lane" : ""}`}>
                    <p className={`label-up ${isNow ? "text-lane" : "text-mute"}`}>
                      {isNow ? "Parada atual" : `Parada ${i + 1}`} · {ev.route === "ida" ? "Ida" : "Volta"}
                    </p>
                    <div className="flex items-center gap-2">
                      <h2 className="min-w-0 flex-1 text-[19px] font-bold leading-tight">{ev.label}</h2>
                      <ChevronRight className="size-5 shrink-0 text-mute group-hover:text-ink" aria-hidden />
                    </div>
                    <p className="mt-1 font-mono text-[12px] text-mute">
                      {applicableTotal === 0
                        ? "sem alunos neste evento"
                        : done
                          ? `concluído · ${c.confirmed} ok · ${c.absent} falta`
                          : `${c.confirmed} ok · ${c.pending} ${c.pending === 1 ? "pendente" : "pendentes"} · ${c.absent} falta`}
                    </p>
                    {isNow && (
                      <span className="mt-2.5 flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-lane font-bold uppercase tracking-[0.06em] text-asphalt">
                        Abrir <ChevronRight className="size-5" strokeWidth={2.6} aria-hidden />
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </Road>
        </div>
      )}
    </>
  );
}
