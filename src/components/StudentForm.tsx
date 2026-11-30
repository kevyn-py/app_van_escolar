"use client";

import { useState, type FormEvent } from "react";
import { Check, TriangleAlert } from "lucide-react";
import {
  AVATAR_COLOR_NAMES,
  AVATAR_COLORS,
  AVATAR_ICON_NAMES,
  AVATAR_ICONS,
  DEFAULT_AVATAR_COLOR,
  DEFAULT_AVATAR_ICON,
  type AvatarColor,
  type AvatarIcon,
} from "@/domain/avatars";
import { ROUTE_PROFILE_LABELS } from "@/domain/events";
import { hasDuplicateActiveName, validateStudentName, NAME_MAX } from "@/domain/text";
import { ROUTE_PROFILES, type RouteProfile, type Student, type StudentInput } from "@/domain/types";
import { AVATAR_ICON_COMPONENTS, AVATAR_TINT, Avatar } from "./domainUi";
import { Button, Modal, Segmented, TextField } from "./ui";

const PROFILE_HINT: Record<RouteProfile, string> = {
  ida_e_volta: "Participa dos 4 eventos do dia.",
  somente_ida: "Só embarque e desembarque da ida.",
  somente_volta: "Só embarque e desembarque da volta.",
};

export function StudentFormModal({
  open,
  student,
  students,
  onClose,
  onSave,
}: {
  open: boolean;
  student: Student | null;
  students: Student[];
  onClose: () => void;
  onSave: (input: StudentInput) => Promise<void>;
}) {
  return (
    <Modal open={open} onClose={onClose} title={student ? "Editar aluno" : "Novo aluno"}>
      {open && <StudentForm key={student?.id ?? "new"} student={student} students={students} onCancel={onClose} onSave={onSave} />}
    </Modal>
  );
}

function StudentForm({
  student,
  students,
  onCancel,
  onSave,
}: {
  student: Student | null;
  students: Student[];
  onCancel: () => void;
  onSave: (input: StudentInput) => Promise<void>;
}) {
  const [name, setName] = useState(student?.name ?? "");
  const [icon, setIcon] = useState<string>(student?.avatarIcon ?? DEFAULT_AVATAR_ICON);
  const [color, setColor] = useState<string>(student?.avatarColor ?? DEFAULT_AVATAR_COLOR);
  const [profile, setProfile] = useState<RouteProfile>(student?.routeProfile ?? "ida_e_volta");
  const [active, setActive] = useState(student?.active ?? true);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const nameError = validateStudentName(name);
  const duplicate = !nameError && active && hasDuplicateActiveName(students, name, student?.id);
  const tint = AVATAR_TINT[color as AvatarColor] ?? AVATAR_TINT.sky;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (nameError) return;
    setSaving(true);
    try {
      await onSave({ name, avatarIcon: icon, avatarColor: color, routeProfile: profile, active });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <div className="flex items-end gap-3">
        <Avatar icon={icon} color={color} size="lg" />
        <TextField
          className="flex-1"
          label="Nome do aluno"
          value={name}
          maxLength={NAME_MAX}
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
          error={touched ? nameError : null}
          autoFocus={!student}
        />
      </div>
      {duplicate && (
        <p className="-mt-3 flex items-start gap-2 rounded-xl bg-lane/15 p-3 text-sm font-semibold text-lane">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Já existe um aluno ativo com este nome. Considere incluir a inicial do sobrenome para evitar confusão.
        </p>
      )}

      <fieldset>
        <legend className="label-up mb-2 text-mute">Ícone</legend>
        <div className="grid grid-cols-6 gap-1.5">
          {AVATAR_ICONS.map((id) => {
            const Icon = AVATAR_ICON_COMPONENTS[id as AvatarIcon];
            const selected = icon === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={`Ícone ${AVATAR_ICON_NAMES[id as AvatarIcon]}`}
                aria-pressed={selected}
                onClick={() => setIcon(id)}
                className={`flex aspect-square min-h-11 items-center justify-center rounded-xl ${selected ? "bg-lane text-asphalt" : "bg-road hover:bg-road2"}`}
              >
                <Icon className="size-6" style={selected ? undefined : { color: tint }} aria-hidden />
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-up mb-2 text-mute">Cor</legend>
        <div className="flex flex-wrap gap-2.5">
          {AVATAR_COLORS.map((c) => {
            const selected = color === c;
            return (
              <button
                key={c}
                type="button"
                aria-label={`Cor ${AVATAR_COLOR_NAMES[c as AvatarColor]}`}
                aria-pressed={selected}
                onClick={() => setColor(c)}
                className={`flex size-11 items-center justify-center rounded-full ${selected ? "ring-[3px] ring-lane ring-offset-[3px] ring-offset-sheet" : ""}`}
                style={{ background: AVATAR_TINT[c as AvatarColor] }}
              >
                {selected && <Check className="size-5 text-asphalt" strokeWidth={3} aria-hidden />}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-up mb-2 text-mute">Perfil de trajeto</legend>
        <Segmented
          label="Perfil de trajeto"
          value={profile}
          onChange={setProfile}
          items={ROUTE_PROFILES.map((p) => ({ value: p, label: ROUTE_PROFILE_LABELS[p] }))}
        />
        <p className="mt-1.5 text-sm text-mute">{PROFILE_HINT[profile]}</p>
      </fieldset>

      <label className="flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-xl bg-road px-4 py-2">
        <span>
          <span className="block font-bold">Aluno ativo</span>
          <span className="block text-sm text-mute">Somente alunos ativos entram na operação do dia.</span>
        </span>
        <input type="checkbox" role="switch" checked={active} onChange={(e) => setActive(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lane ${active ? "bg-lane" : "bg-road2"}`}
        >
          <span className={`absolute top-0.5 size-6 rounded-full shadow transition-transform ${active ? "translate-x-5.5 bg-asphalt" : "translate-x-0.5 bg-mute"}`} />
        </span>
      </label>

      <div className="sticky -bottom-4 -mx-5 -mb-4 grid grid-cols-2 gap-2 bg-sheet px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={saving}>
          Salvar
        </Button>
      </div>
    </form>
  );
}
