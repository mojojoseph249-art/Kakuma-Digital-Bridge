import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useT, type Lang, type TKey } from "@/lib/i18n";
import { useOnline } from "@/lib/offline";
import { useAuth } from "@/lib/auth";

const I = {
  users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  wallet: "M21 12V7H5a2 2 0 010-4h14v4M3 5v14a2 2 0 002 2h16v-5M18 12a2 2 0 000 4h4v-4z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
};

export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useT();
  const online = useOnline();
  const { role } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const tabs: { to: string; label: TKey; icon: string }[] = [
    { to: "/", label: "home", icon: I.users },
    { to: "/tasks", label: "tasks", icon: I.list },
  ];
  if (role === "freelancer" || role === "admin") tabs.push({ to: "/payouts", label: "payouts", icon: I.wallet });
  if (role === "admin") tabs.push({ to: "/admin", label: "admin", icon: I.shield });
  else tabs.push({ to: "/account", label: "account", icon: I.user });

  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] flex-col border-x border-border bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Link to="/" className="min-w-0 truncate text-base font-extrabold text-primary">Kakuma Digital Bridge</Link>
          <div className="flex shrink-0 rounded-md border border-border text-xs font-bold" role="group" aria-label="Language">
            {(["en", "sw", "so"] as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`px-2 py-1 uppercase ${lang === l ? "bg-primary text-primary-foreground" : "text-foreground"}`}>{l}</button>
            ))}
          </div>
        </div>
        {!online && <div role="status" className="bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground">{t("offline")}</div>}
      </header>
      <main className="flex-1 px-4 pb-24 pt-4">{children}</main>
      <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-background">
        <ul className="flex">
          {tabs.map((tb) => {
            const active = tb.to === "/" ? path === "/" || path.startsWith("/talent") : path.startsWith(tb.to);
            return (
              <li key={tb.to} className="flex-1">
                <Link to={tb.to} className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${active ? "text-primary" : "text-muted-foreground"}`}>
                  <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={tb.icon} /></svg>
                  {t(tb.label)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
