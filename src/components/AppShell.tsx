"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BusFront, History, House, ListChecks, Settings, TriangleAlert, Users, WifiOff, type LucideIcon } from "lucide-react";
import { useOnline } from "@/hooks/useOnline";
import { useAppData } from "@/hooks/useAppData";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Início", icon: House },
  { href: "/eventos", label: "Eventos", icon: ListChecks },
  { href: "/alunos", label: "Alunos", icon: Users },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/configuracoes", label: "Ajustes", icon: Settings },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const online = useOnline();
  const { loadError } = useAppData();

  return (
    <div className="min-h-dvh md:pl-60">
      {/* Barra lateral: tablet/desktop (≥768px) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-navbg md:flex">
        <div className="flex items-center gap-3 px-5 py-6">
          <span className="flex size-11 items-center justify-center rounded-xl bg-lane text-asphalt">
            <BusFront className="size-6" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-bold uppercase tracking-wide text-ink">Van Escolar</p>
            <p className="font-mono text-[11px] text-mute">embarque · desembarque</p>
          </div>
        </div>
        <nav aria-label="Navegação principal" className="flex flex-col gap-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-bold transition ${
                  active ? "bg-lane text-asphalt" : "text-mute hover:bg-road hover:text-ink"
                }`}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {(!online || loadError) && (
        <div role="alert" className="flex items-center gap-2 bg-falta px-4 py-2.5 text-sm font-bold text-asphalt">
          {!online ? <WifiOff className="size-4 shrink-0" aria-hidden /> : <TriangleAlert className="size-4 shrink-0" aria-hidden />}
          {!online ? "Sem conexão com a internet. Verifique seu sinal para registrar eventos." : loadError}
        </div>
      )}

      <main className="mx-auto w-full max-w-3xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 md:px-8 md:pb-10 md:pt-8">
        {children}
      </main>

      {/* Navegação inferior: celular (<768px) */}
      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-30 bg-navbg pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                    active ? "text-lane" : "text-mute"
                  }`}
                >
                  <Icon className="size-6" strokeWidth={active ? 2.4 : 2} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
