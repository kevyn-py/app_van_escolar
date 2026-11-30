"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppData } from "@/hooks/useAppData";
import { useToast } from "@/hooks/useToast";
import type { SortPreference } from "@/domain/types";
import { updateDisplayName, updateSortPreference } from "@/services/userService";
import { Button, ConfirmDialog, PageHeader, Segmented, TextField } from "@/components/ui";

const SORT_OPTIONS: { value: SortPreference; label: string; hint: string }[] = [
  { value: "pending_first", label: "Pendentes no topo", hint: "Quem falta conferir aparece primeiro." },
  { value: "alphabetical", label: "Ordem alfabética", hint: "Lista sempre em ordem de nome." },
];

export default function ConfiguracoesPage() {
  const { user, signOut, refreshUser } = useAuth();
  const { uid, profile } = useAppData();
  const toast = useToast();
  const router = useRouter();

  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const currentName = profile?.displayName ?? user?.displayName ?? "";
  const value = name ?? currentName;
  const nameError = value.trim().length < 2 ? "Informe pelo menos 2 caracteres." : value.trim().length > 60 ? "Máximo de 60 caracteres." : null;
  const sort = profile?.preferences.defaultEventSort ?? "pending_first";

  async function saveName(e: FormEvent) {
    e.preventDefault();
    if (!user || nameError) return;
    setSaving(true);
    try {
      await updateDisplayName(user, value);
      refreshUser();
      setName(null);
      toast.show({ tone: "success", message: "Nome atualizado." });
    } catch {
      toast.show({ tone: "error", message: "Não foi possível salvar o nome. Tente novamente." });
    } finally {
      setSaving(false);
    }
  }

  async function changeSort(next: SortPreference) {
    try {
      await updateSortPreference(uid, next);
    } catch {
      toast.show({ tone: "error", message: "Não foi possível salvar a preferência." });
    }
  }

  async function logout() {
    setLeaving(true);
    try {
      await signOut();
      router.replace("/login");
    } catch {
      setLeaving(false);
      toast.show({ tone: "error", message: "Não foi possível encerrar a sessão. Tente novamente." });
    }
  }

  const initials = currentName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="grid gap-3 lg:grid-cols-2">
        <section className="flex items-center gap-3 rounded-xl bg-road p-4 lg:col-span-2" aria-label="Conta">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-lane text-lg font-bold text-asphalt">{initials || "?"}</span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{currentName || "Operador"}</p>
            <p className="truncate text-sm text-mute">{user?.email}</p>
          </div>
        </section>

        <section className="rounded-xl bg-road p-4">
          <form onSubmit={saveName} className="flex flex-col gap-3">
            <TextField
              label="Nome de exibição"
              value={value}
              maxLength={60}
              autoComplete="name"
              onChange={(e) => setName(e.target.value)}
              error={name !== null ? nameError : null}
            />
            <TextField label="E-mail" value={user?.email ?? ""} readOnly disabled hint="O e-mail não pode ser alterado aqui." />
            <Button type="submit" loading={saving} disabled={name === null || value.trim() === currentName || Boolean(nameError)}>
              Salvar
            </Button>
          </form>
        </section>

        <section className="rounded-xl bg-road p-4">
          <h2 className="label-up mb-2 text-mute">Ordem da lista de eventos</h2>
          <Segmented
            label="Ordenação padrão"
            value={sort}
            onChange={(v) => void changeSort(v)}
            items={SORT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
          <p className="mt-2 text-sm text-mute">{SORT_OPTIONS.find((o) => o.value === sort)?.hint}</p>
        </section>

        <section className="flex items-start gap-3 rounded-xl bg-road p-4 lg:col-span-2">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-ok" aria-hidden />
          <div>
            <h2 className="mb-1 text-lg font-bold">Privacidade e LGPD</h2>
            <ul className="list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-mute">
              <li>O aplicativo guarda apenas o nome operacional do aluno, o avatar ilustrativo, o perfil de trajeto e os registros de embarque e desembarque.</li>
              <li>Não são coletadas fotos, documentos, endereços, telefones, nome de escola nem localização.</li>
              <li>Os dados só podem ser acessados pela sua conta e servem apenas à segurança do transporte.</li>
              <li>
                Informe os pais ou responsáveis legais e obtenha a ciência e o consentimento deles para o controle digital de presença (LGPD, Art. 14,
                §1º). A exclusão do cadastro de um aluno pode ser feita a qualquer momento.
              </li>
            </ul>
          </div>
        </section>

        <Button variant="danger" size="lg" className="w-full lg:col-span-2" onClick={() => setConfirmLogout(true)}>
          <LogOut className="size-5" aria-hidden /> Encerrar sessão
        </Button>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Sair da conta?"
        description="Você precisará entrar novamente com e-mail e senha."
        confirmLabel="Sair"
        tone="danger"
        loading={leaving}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={logout}
      />
    </>
  );
}
