import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { withCache } from "@/lib/offline";
import { AudioBar, CachedNote, Card, ErrorCard, Field, Loading, Pill } from "@/components/kdb";

export const Route = createFileRoute("/payouts")({
  head: () => ({
    meta: [
      { title: "Earnings & M-Pesa payouts — Kakuma Digital Bridge" },
      { name: "description", content: "Track escrow and M-Pesa payouts." },
      { property: "og:title", content: "Earnings & M-Pesa payouts — Kakuma Digital Bridge" },
      { property: "og:description", content: "Track escrow and M-Pesa payouts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Payouts,
});

function Payouts() {
  const { t } = useT();
  const { user, role, ready } = useAuth();
  if (!ready) return <Loading />;
  if (!user)
    return (
      <Link to="/account" className="btn-primary w-full">
        {t("signInToAct")}
      </Link>
    );
  if (role !== "admin" && role !== "freelancer")
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        403 ·{" "}
        <Link to="/" className="text-primary underline">
          {t("home")}
        </Link>
      </p>
    );
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">{t("payouts")}</h1>
      <AudioBar src={null} label="howPayouts" />
      {role === "admin" ? <AdminQueue /> : <FreelancerEarnings userId={user.id} />}
    </div>
  );
}

function FreelancerEarnings({ userId }: { userId: string }) {
  const { t } = useT();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["payouts", userId],
    queryFn: () =>
      withCache(`payouts:${userId}`, async () => {
        const [p, prof] = await Promise.all([
          supabase
            .from("payouts")
            .select("*")
            .eq("freelancer_id", userId)
            .order("created_at", { ascending: false }),
          supabase.from("profiles").select("mpesa_phone").eq("id", userId).maybeSingle(),
        ]);
        if (p.error || prof.error) throw p.error ?? prof.error;
        return { payouts: p.data, phone: prof.data?.mpesa_phone ?? "" };
      }),
    retry: 1,
  });
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (q.data) setPhone(q.data.data.phone);
  }, [q.data]);
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const list = q.data.data.payouts;
  const pend = list.filter((p) => p.status === "pending");
  const paid = list.filter((p) => p.status === "paid");
  const sum = (a: typeof list, k: "amount_usd" | "amount_kes") =>
    a.reduce((s, p) => s + Number(p[k]), 0);

  const savePhone = async () => {
    const { error } = await supabase
      .from("profiles")
      .update({ mpesa_phone: phone })
      .eq("id", userId);
    setMsg(error ? error.message : t("saved"));
    if (!error) qc.invalidateQueries({ queryKey: ["payouts", userId] });
  };

  return (
    <>
      <CachedNote show={q.data.cached} />
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-muted-foreground">{t("pendingEscrow")}</p>
          <p className="text-lg font-bold">${sum(pend, "amount_usd")}</p>
          <p className="text-xs">KES {sum(pend, "amount_kes").toLocaleString()}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">{t("totalPaid")}</p>
          <p className="text-lg font-bold">KES {sum(paid, "amount_kes").toLocaleString()}</p>
        </Card>
      </div>
      <Card>
        <Field label={t("mpesaPhone")}>
          <div className="flex gap-2">
            <input
              type="tel"
              inputMode="tel"
              placeholder="07XX XXX XXX"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <button onClick={savePhone} className="btn-primary shrink-0">
              {t("save")}
            </button>
          </div>
        </Field>
        {msg && <p className="mt-1 text-xs text-muted-foreground">{msg}</p>}
      </Card>
      {list.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">{t("noPayouts")}</p>
      ) : (
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p.id}>
              <Card className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <div className="min-w-0">
                  <p className="font-bold">
                    KES {Number(p.amount_kes).toLocaleString()}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (${Number(p.amount_usd)})
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.mpesa_reference ?? new Date(p.created_at).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={p.status} phone={p.mpesa_phone} />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function StatusBadge({ status, phone }: { status: string; phone: string }) {
  const { t } = useT();
  if (status === "paid") return <Pill tone="ok">{t("paid")}</Pill>;
  return <Pill tone="warn">{phone ? t("processing") : t("pendingReview")}</Pill>;
}

function AdminQueue() {
  const { t } = useT();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["payout-queue"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payouts")
        .select("*")
        .eq("status", "pending")
        .order("created_at");
      if (error) throw error;
      return data;
    },
    retry: 1,
  });
  const [refs, setRefs] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const markPaid = async (id: string, phone: string) => {
    const ref = refs[id]?.trim();
    if (!ref) return;
    if (!phone) {
      setErr(t("phoneRequired"));
      return;
    }
    setErr("");
    const { error } = await supabase
      .from("payouts")
      .update({ status: "paid", mpesa_reference: ref, paid_at: new Date().toISOString() })
      .eq("id", id);
    if (error) setErr(error.message);
    else qc.invalidateQueries({ queryKey: ["payout-queue"] });
  };
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold">{t("payoutQueue")}</h2>
      {q.data.length === 0 && (
        <p className="py-4 text-center text-sm text-muted-foreground">{t("noPayouts")}</p>
      )}
      {q.data.map((p) => (
        <Card key={p.id} className="space-y-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <p className="font-bold">
              KES {Number(p.amount_kes).toLocaleString()}{" "}
              <span className="text-xs font-normal">(${Number(p.amount_usd)})</span>
            </p>
            <Link
              to="/tasks/$id"
              params={{ id: p.task_id }}
              className="text-xs font-semibold text-primary underline"
            >
              {t("openTask")}
            </Link>
          </div>
          <p className="text-sm">
            {t("mpesaPhone")}: <b>{p.mpesa_phone || "—"}</b>
          </p>
          <div className="flex gap-2">
            <input
              aria-label={t("mpesaRef")}
              placeholder={t("mpesaRef")}
              className="input uppercase"
              value={refs[p.id] ?? ""}
              onChange={(e) => setRefs({ ...refs, [p.id]: e.target.value })}
            />
            <button onClick={() => markPaid(p.id, p.mpesa_phone)} className="btn-primary shrink-0">
              {t("markPaid")}
            </button>
          </div>
        </Card>
      ))}
      {err && <p className="text-sm text-destructive">{err}</p>}
    </section>
  );
}
