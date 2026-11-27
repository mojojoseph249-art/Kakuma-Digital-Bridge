import type { ReactNode } from "react";
import { useT, type TKey } from "@/lib/i18n";

export const CATS = ["data_annotation", "transcription", "coding", "graphic_design"] as const;
export type Cat = (typeof CATS)[number];

export function Avatar({ name }: { name: string }) {
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
  return <div aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">{ini}</div>;
}

export function Pill({ tone = "muted", children }: { tone?: "ok" | "warn" | "muted" | "primary"; children: ReactNode }) {
  const c = { ok: "bg-success text-success-foreground", warn: "bg-accent text-accent-foreground", muted: "bg-muted text-muted-foreground", primary: "bg-primary text-primary-foreground" }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}

export function Check() {
  return <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>;
}

export function HubBadge({ hub }: { hub: string }) {
  const { t } = useT();
  return <Pill tone="ok"><Check />{t("verifiedVia")} {hub}</Pill>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-border bg-card p-4 ${className}`}>{children}</div>;
}

export function ErrorCard({ onRetry }: { onRetry: () => void }) {
  const { t } = useT();
  return (
    <Card className="border-destructive/40 text-center">
      <p className="text-sm">{t("loadError")}</p>
      <button onClick={onRetry} className="btn-primary mt-3">{t("retry")}</button>
    </Card>
  );
}

export function Loading() {
  const { t } = useT();
  return <p className="py-6 text-center text-sm text-muted-foreground">{t("loading")}</p>;
}

export function CachedNote({ show }: { show: boolean }) {
  const { t } = useT();
  return show ? <p className="rounded-md bg-accent/15 px-3 py-2 text-xs text-foreground">{t("cached")}</p> : null;
}

/** Tap-to-play audio; preload="none" so no data is used until tapped. */
export function AudioBar({ src, label }: { src?: string | null; label: TKey }) {
  const { t } = useT();
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 010 7" /></svg>
        {t(label)}
      </p>
      {src ? <audio controls preload="none" src={src} className="h-9 w-full" /> : <p className="text-xs text-muted-foreground">—</p>}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-medium">{label}<div className="mt-1">{children}</div></label>;
}

export function catLabel(t: (k: TKey) => string, c: string) { return t(c as TKey); }
