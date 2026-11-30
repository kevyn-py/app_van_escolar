"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BusFront, ChevronRight, Eye, EyeOff, Mail, TriangleAlert } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { authErrorMessage, resetPassword, signIn, signUp } from "@/services/authService";
import { Button, Segmented, Spinner, TextField } from "@/components/ui";
import { NotConfigured } from "@/components/NotConfigured";

type Mode = "entrar" | "criar" | "recuperar";

export default function LoginPage() {
  const { user, loading, configured } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  if (!configured) return <NotConfigured />;
  if (loading || user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
    setInfo(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === "criar" && name.trim().length < 2) {
      setError("Informe seu nome (mínimo 2 caracteres).");
      return;
    }
    if (mode === "criar" && password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "entrar") await signIn(email, password);
      else if (mode === "criar") await signUp(name, email, password);
      else {
        await resetPassword(email);
        setInfo("Se houver uma conta com este e-mail, você receberá um link para redefinir a senha.");
      }
    } catch (err) {
      // Mesmo texto para conta inexistente na recuperação, para não expor quem tem conta.
      if (mode === "recuperar" && (err as { code?: string }).code === "auth/user-not-found") {
        setInfo("Se houver uma conta com este e-mail, você receberá um link para redefinir a senha.");
      } else {
        setError(authErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Recuperar senha";

  return (
    <div className="flex min-h-dvh flex-col items-center">
      {/* Estrada com a van */}
      <div className="relative h-52 w-full max-w-md overflow-hidden" aria-hidden>
        <div className="absolute inset-y-0 left-1/2 w-28 -translate-x-1/2 bg-road" />
        <div className="absolute inset-y-0 left-1/2 border-l-4 border-dashed border-lane" />
        <div className="absolute left-1/2 top-[60%] flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-lane text-asphalt">
          <BusFront className="size-11" strokeWidth={2} />
        </div>
      </div>

      <div className="w-full max-w-md px-5 pb-10">
        <h1 className="text-[40px] font-bold uppercase leading-none tracking-tight">Van Escolar</h1>
        <p className="mt-1 text-[17px] text-mute">Siga a rota. Confirme cada parada.</p>

        <div className="mt-6">
          {mode !== "recuperar" ? (
            <Segmented
              label="Acesso"
              value={mode}
              onChange={(v) => switchMode(v)}
              items={[
                { value: "entrar", label: "Entrar" },
                { value: "criar", label: "Criar conta" },
              ]}
            />
          ) : (
            <button
              type="button"
              onClick={() => switchMode("entrar")}
              className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-bold text-lane hover:bg-road"
            >
              <ArrowLeft className="size-5" aria-hidden /> Voltar
            </button>
          )}
        </div>

        <h2 className="sr-only">{title}</h2>
        {mode === "recuperar" && <p className="mt-3 text-[15px] text-mute">Informe o e-mail da sua conta para receber o link de redefinição.</p>}

        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4" noValidate>
          {mode === "criar" && (
            <TextField label="Seu nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          )}
          <TextField label="E-mail" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {mode !== "recuperar" && (
            <TextField
              label="Senha"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "criar" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              hint={mode === "criar" ? "Mínimo de 6 caracteres." : undefined}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="flex size-11 items-center justify-center rounded-lg text-mute hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
                </button>
              }
            />
          )}

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-falta/15 p-3 text-sm font-semibold text-falta">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="flex items-start gap-2 rounded-xl bg-ok/15 p-3 text-sm font-semibold text-ok">
              <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
              {info}
            </p>
          )}

          <Button type="submit" size="lg" loading={busy} className="w-full">
            {mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Enviar link"}
            {!busy && <ChevronRight className="size-5" strokeWidth={2.6} aria-hidden />}
          </Button>
        </form>

        {mode === "entrar" && (
          <button
            type="button"
            onClick={() => switchMode("recuperar")}
            className="mt-3 min-h-11 w-full rounded-lg text-[15px] font-semibold text-mute hover:text-ink"
          >
            Esqueci minha senha
          </button>
        )}
      </div>
    </div>
  );
}
