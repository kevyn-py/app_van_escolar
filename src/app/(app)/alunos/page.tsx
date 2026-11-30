"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Power, Search, Trash2, UserPlus } from "lucide-react";
import { useAppData } from "@/hooks/useAppData";
import { useToast } from "@/hooks/useToast";
import { ROUTE_PROFILE_LABELS } from "@/domain/events";
import { compareNames, matchesSearch } from "@/domain/text";
import type { Student, StudentInput } from "@/domain/types";
import { createStudent, deleteStudent, updateStudent } from "@/services/studentsService";
import { Button, Chip, ConfirmDialog, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { Avatar } from "@/components/domainUi";
import { StudentFormModal } from "@/components/StudentForm";

type Filter = "todos" | "ativos" | "inativos";

export default function AlunosPage() {
  const { uid, students, studentsLoaded, todayKey } = useAppData();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [editing, setEditing] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeCount = students.filter((s) => s.active).length;
  const list = useMemo(
    () =>
      students
        .filter((s) => (filter === "ativos" ? s.active : filter === "inativos" ? !s.active : true))
        .filter((s) => matchesSearch(s.name, query))
        .sort((a, b) => (a.active === b.active ? compareNames(a.name, b.name) : a.active ? -1 : 1)),
    [students, filter, query],
  );

  const fail = () => toast.show({ tone: "error", message: "Não foi possível salvar. Verifique sua conexão e tente novamente." });

  async function save(input: StudentInput) {
    try {
      if (editing) {
        await updateStudent(uid, editing.id, input, todayKey);
        toast.show({ tone: "success", message: "Aluno atualizado." });
      } else {
        await createStudent(uid, input, todayKey);
        toast.show({ tone: "success", message: "Aluno cadastrado." });
      }
      setFormOpen(false);
      setEditing(null);
    } catch {
      fail();
    }
  }

  async function toggleActive(s: Student) {
    setBusyId(s.id);
    try {
      await updateStudent(uid, s.id, { ...s, active: !s.active }, todayKey);
      toast.show({ tone: "success", message: s.active ? `${s.name} desativado(a).` : `${s.name} reativado(a).` });
    } catch {
      fail();
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteStudent(uid, toDelete, todayKey);
      toast.show({ tone: "success", message: "Aluno excluído. O histórico foi preservado." });
      setToDelete(null);
    } catch {
      fail();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={`${activeCount} ${activeCount === 1 ? "ativo" : "ativos"} · ${students.length - activeCount} ${students.length - activeCount === 1 ? "inativo" : "inativos"}`}
        title="Alunos"
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-5" strokeWidth={3} aria-hidden />
            Novo aluno
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Buscar por nome</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome"
            className="min-h-12 w-full rounded-xl bg-road pl-10 pr-3 text-base text-ink outline-none ring-2 ring-inset ring-transparent focus:ring-lane"
          />
        </label>
        <div className="flex gap-2">
          {(["todos", "ativos", "inativos"] as Filter[]).map((f) => (
            <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f === "todos" ? "Todos" : f === "ativos" ? "Ativos" : "Inativos"}
            </Chip>
          ))}
        </div>
      </div>

      {!studentsLoaded ? (
        <Spinner />
      ) : students.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="size-7" aria-hidden />}
          title="Nenhum aluno cadastrado"
          description="Cadastre as crianças transportadas informando apenas o nome, um avatar ilustrativo e o perfil de trajeto."
          action={
            <Button size="lg" onClick={() => setFormOpen(true)}>
              <Plus className="size-5" aria-hidden /> Cadastrar primeiro aluno
            </Button>
          }
        />
      ) : list.length === 0 ? (
        <p className="rounded-xl bg-road p-6 text-center text-[15px] text-mute">Nenhum aluno encontrado.</p>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2">
          {list.map((s) => (
            <li key={s.id} className={`flex items-center gap-2 rounded-xl bg-road p-2.5 pl-3 ${s.active ? "" : "opacity-70"}`}>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar icon={s.avatarIcon} color={s.avatarColor} dim={!s.active} />
                <div className="min-w-0">
                  <p className={`truncate text-[17px] font-bold ${s.active ? "text-ink" : "text-mute"}`}>{s.name}</p>
                  <p className="label-up text-mute">
                    {ROUTE_PROFILE_LABELS[s.routeProfile]} · <span className={s.active ? "text-ok" : "text-mute"}>{s.active ? "Ativo" : "Inativo"}</span>
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(s);
                    setFormOpen(true);
                  }}
                  aria-label={`Editar ${s.name}`}
                  className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold text-ink hover:bg-road2 sm:px-3"
                >
                  <Pencil className="size-[18px]" aria-hidden /> <span className="hidden sm:inline">Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(s)}
                  disabled={busyId === s.id}
                  aria-label={s.active ? `Desativar ${s.name}` : `Ativar ${s.name}`}
                  className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold text-ink hover:bg-road2 disabled:opacity-50 sm:px-3"
                >
                  <Power className="size-[18px]" aria-hidden /> <span className="hidden sm:inline">{s.active ? "Desativar" : "Ativar"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(s)}
                  aria-label={`Excluir ${s.name}`}
                  className="flex size-11 items-center justify-center rounded-xl text-falta hover:bg-falta/10"
                >
                  <Trash2 className="size-5" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <StudentFormModal
        open={formOpen}
        student={editing}
        students={students}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={save}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Excluir aluno?"
        tone="danger"
        confirmLabel="Excluir"
        loading={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        description={
          <>
            <p className="mb-2">
              <strong className="text-ink">{toDelete?.name}</strong> será removido(a) da lista de alunos e não aparecerá mais nas próximas operações.
            </p>
            <p>Os registros históricos de dias anteriores serão preservados integralmente. Se quiser apenas pausar o transporte, use “Desativar”.</p>
          </>
        }
      />
    </>
  );
}
