"use client";

import { forwardRef, useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { LoaderCircle, X } from "lucide-react";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "success";

const variants: Record<Variant, string> = {
  primary: "bg-lane text-asphalt hover:brightness-95 active:brightness-90 disabled:bg-road2 disabled:text-mute",
  success: "bg-lane text-asphalt hover:brightness-95 active:brightness-90 disabled:bg-road2 disabled:text-mute",
  secondary: "bg-road2 text-ink hover:bg-[#3c3d42] active:bg-[#44464b] disabled:text-mute",
  danger: "bg-transparent text-falta ring-2 ring-inset ring-falta hover:bg-falta/10 disabled:opacity-50",
  ghost: "bg-transparent text-ink hover:bg-road",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  size?: "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", loading, size = "md", className = "", children, disabled, type = "button", ...rest },
  ref,
) {
  const strong = variant === "primary" || variant === "success" || variant === "danger";
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition disabled:cursor-not-allowed ${
        strong ? "uppercase tracking-[0.06em]" : ""
      } ${size === "lg" ? "min-h-13 px-5 text-base" : "min-h-11 px-4 text-[15px]"} ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  trailing?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { label, error, hint, trailing, className = "", id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="label-up mb-1.5 block text-mute">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-err` : undefined}
          className={`min-h-12 w-full rounded-xl bg-road px-3.5 text-base font-medium text-ink outline-none ring-2 ring-inset focus:ring-lane disabled:text-mute ${
            error ? "ring-falta" : "ring-transparent"
          } ${trailing ? "pr-12" : ""}`}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-1">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-err`} className="mt-1.5 text-sm font-semibold text-falta">
          {error}
        </p>
      ) : hint ? (
        <div className="mt-1.5 text-sm text-mute">{hint}</div>
      ) : null}
    </div>
  );
});

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl bg-road p-4 ${className}`}>{children}</div>;
}

export function PageHeader({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <div className="label-up text-mute">{eyebrow}</div>}
        <h1 className="text-[32px] font-bold leading-tight text-ink">{title}</h1>
        {subtitle && <div className="mt-0.5 text-[15px] text-mute">{subtitle}</div>}
      </div>
      {action}
    </header>
  );
}

export function Chip({ active, children, onClick, count }: { active: boolean; children: ReactNode; onClick: () => void; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[15px] font-bold transition ${
        active ? "bg-lane text-asphalt" : "bg-road text-mute hover:text-ink"
      }`}
    >
      {children}
      {count !== undefined && (
        <span className={`rounded-full px-1.5 font-mono text-xs ${active ? "bg-asphalt/15" : "bg-road2 text-ink"}`}>{count}</span>
      )}
    </button>
  );
}

/** Seletor segmentado (abas compactas). */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  className = "",
}: {
  items: { value: T; label: ReactNode; ariaLabel?: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`grid gap-1 rounded-xl bg-road p-1 ${className}`} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button
            key={it.value}
            type="button"
            aria-pressed={on}
            aria-label={it.ariaLabel}
            onClick={() => onChange(it.value)}
            className={`min-h-11 rounded-[9px] px-1 text-[13px] leading-tight transition ${
              on ? "bg-lane font-bold text-asphalt" : "font-semibold text-mute hover:text-ink"
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

/** Folha que sobe de baixo no celular; diálogo central no desktop. */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="modal-title"
      className="modal m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[22px] bg-sheet p-0 text-ink backdrop:bg-black/60 md:m-auto md:max-w-lg md:rounded-[22px]"
    >
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-mute md:hidden" aria-hidden />
          <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-3">
            <h2 id="modal-title" className="text-[22px] font-bold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="flex size-11 items-center justify-center rounded-full bg-road text-ink hover:bg-road2"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="overflow-y-auto px-5 pb-4 pt-1">{children}</div>
          {footer && <div className="grid grid-cols-2 gap-2 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = "primary",
  loading,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant={tone} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-[15px] leading-relaxed text-mute">{description}</div>
    </Modal>
  );
}

export function Spinner({ label = "Carregando…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-mute">
      <LoaderCircle className="size-8 animate-spin text-lane" aria-hidden />
      <span className="text-[15px]">{label}</span>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-road px-6 py-10 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-lane text-asphalt">{icon}</div>
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      {description && <p className="max-w-sm text-[15px] text-mute">{description}</p>}
      {action}
    </div>
  );
}

/** Link com aparência de botão primário. */
export const primaryLinkClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-lane px-5 font-bold uppercase tracking-[0.06em] text-asphalt hover:brightness-95";
