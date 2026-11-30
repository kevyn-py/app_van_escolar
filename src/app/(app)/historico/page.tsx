"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronRight, History, Lock } from "lucide-react";
import { useAppData } from "@/hooks/useAppData";
import { useToast } from "@/hooks/useToast";
import { applicable } from "@/domain/day";
import { formatDateShort, formatWeekday, isValidDateKey } from "@/domain/dateKey";
import { EVENT_LIST } from "@/domain/events";
import type { DailyRecord } from "@/domain/types";
import { listDays } from "@/services/dailyRecordsService";
import { Button, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { EVENT_ICON, Pin, ProportionBar, Road } from "@/components/domainUi";

export default function HistoricoPage() {
  const { uid, todayKey } = useAppData();
  const router = useRouter();
  const toast = useToast();
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState("");

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    listDays(uid)
      .then((page) => {
        if (!alive) return;
        setRecords(page.records);
        setHasMore(page.hasMore);
      })
      .catch(() => alive && setError("Não foi possível carregar o histórico. Verifique sua conexão."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [uid]);

  async function loadMore() {
    const last = records.at(-1);
    if (!last) return;
    setLoadingMore(true);
    try {
      const page = await listDays(uid, last.date);
      setRecords((cur) => [...cur, ...page.records]);
      setHasMore(page.hasMore);
    } catch {
      toast.show({ tone: "error", message: "Não foi possível carregar mais dias." });
    } finally {
      setLoadingMore(false);
    }
  }

  function goToDate(e: FormEvent) {
    e.preventDefault();
    if (isValidDateKey(date)) router.push(`/historico/${date}`);
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1">
            <Lock className="size-3" aria-hidden /> Somente leitura
          </span>
        }
        title="Histórico"
      />

      <form onSubmit={goToDate} className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="label-up mb-1.5 flex items-center gap-1.5 text-mute">
            <CalendarDays className="size-3.5" aria-hidden /> Ir para uma data
          </span>
          <input
            type="date"
            value={date}
            max={todayKey}
            onChange={(e) => setDate(e.target.value)}
            className="min-h-12 w-full rounded-xl bg-road px-3 text-base text-ink outline-none ring-2 ring-inset ring-transparent focus:ring-lane"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button type="submit" disabled={!isValidDateKey(date)}>
            Consultar
          </Button>
          <Button variant="secondary" onClick={() => setDate("")} disabled={!date}>
            Limpar filtro
          </Button>
        </div>
      </form>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p role="alert" className="rounded-xl bg-falta/15 p-4 text-[15px] font-semibold text-falta">
          {error}
        </p>
      ) : records.length === 0 ? (
        <EmptyState
          icon={<History className="size-7" aria-hidden />}
          title="Nenhum registro ainda"
          description="Os dias operados aparecerão aqui automaticamente."
        />
      ) : (
        <>
          <Road as="ul" x={19}>
            {records.map((r) => {
              const isToday = r.date === todayKey;
              return (
                <li key={r.date}>
                  <Link href={`/historico/${r.date}`} className="group flex items-center gap-3">
                    <Pin size={38} className={`font-mono text-[13px] font-bold ${isToday ? "bg-lane text-asphalt" : "bg-road2 text-ink"}`}>
                      {r.date.slice(8, 10)}
                    </Pin>
                    <div className={`min-w-0 flex-1 rounded-xl bg-road p-3 transition group-hover:bg-road2 ${isToday ? "ring-2 ring-lane" : ""}`}>
                      <div className="flex items-center gap-2">
                        <p className="min-w-0 flex-1 text-[17px] font-bold leading-tight">
                          {formatWeekday(r.date)}, {formatDateShort(r.date).slice(0, 5)}
                        </p>
                        {isToday && <span className="rounded-full bg-lane px-2 py-0.5 text-[11px] font-bold text-asphalt">Hoje — Em andamento</span>}
                        <ChevronRight className="size-5 shrink-0 text-mute group-hover:text-ink" aria-hidden />
                      </div>
                      <div className="mt-2">
                        <ProportionBar counts={r.summary.total} />
                      </div>
                      <p className="mt-1.5 font-mono text-[12px] text-mute">
                        {r.studentCount} {r.studentCount === 1 ? "aluno" : "alunos"} · <span className="text-ok">{r.summary.total.confirmed} ok</span> ·{" "}
                        <span className="text-lane">{r.summary.total.pending} pend</span> · <span className="text-falta">{r.summary.total.absent} falta</span>
                      </p>
                      <div className="mt-2 grid grid-cols-4 gap-1">
                        {EVENT_LIST.map((ev) => {
                          const c = r.summary.events[ev.key];
                          const Icon = EVENT_ICON[ev.key];
                          return (
                            <span key={ev.key} title={ev.label} className="flex items-center justify-center gap-1 rounded-lg bg-road2 py-1 font-mono text-[11px] text-mute">
                              <Icon className="size-3.5" aria-hidden />
                              <span className="sr-only">{ev.label}: </span>
                              {c.confirmed}/{applicable(c)}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </Road>
          {hasMore && (
            <div className="mt-4 flex justify-center">
              <Button variant="secondary" onClick={loadMore} loading={loadingMore}>
                Carregar dias anteriores
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
