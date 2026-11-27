import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Avatar, Card, catLabel, ErrorCard, Loading, Pill } from "@/components/kdb";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Hub vetting — Kakuma Digital Bridge" },
      { name: "description", content: "Verify freelancers' training hub graduation." },
      { property: "og:title", content: "Hub vetting — Kakuma Digital Bridge" },
      { property: "og:description", content: "Verify freelancers' training hub graduation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { t } = useT();
  const { role, ready } = useAuth();
  const qc = useQueryClient();
  const [err, setErr] = useState("");
  const q = useQuery({
    queryKey: ["vetting"],
    enabled: role === "admin",
    queryFn: async () => {
      const { data, error } = await supabase.from("freelancer_profiles").select("*").eq("verification_status", "pending").order("created_at");
      if (error) throw error;
      return data;
    },
    retry: 1,
  });
  if (!ready) return <Loading />;
  if (role !== "admin") return <p className="py-10 text-center text-sm text-muted-foreground">403 · <Link to="/" className="text-primary underline">{t("home")}</Link></p>;
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;

  const setStatus = async (id: string, s: "verified" | "rejected") => {
    const { error } = await supabase.from("freelancer_profiles").update({ verification_status: s }).eq("id", id);
    if (error) setErr(error.message); else { qc.invalidateQueries({ queryKey: ["vetting"] }); qc.invalidateQueries({ queryKey: ["talent"] }); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">{t("awaitingVerification")}</h1>
      {q.data.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("nonePending")}</p>}
      {q.data.map((f) => (
        <Card key={f.id} className="space-y-2">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Avatar name={f.display_name} />
            <div className="min-w-0"><p className="truncate font-bold">{f.display_name}</p><p className="truncate text-xs text-muted-foreground">{f.headline}</p></div>
          </div>
          <div className="flex flex-wrap gap-1.5"><Pill tone="primary">{f.training_hub}</Pill><Pill>{catLabel(t, f.skill_category)}</Pill></div>
          <p className="text-sm">{t("hubId")}: <b>{f.hub_reference_id || "—"}</b></p>
          <p className="text-sm">{t("sample")}: {f.portfolio_url ? <a href={f.portfolio_url} target="_blank" rel="noreferrer" className="break-all font-semibold text-primary underline">{f.portfolio_url}</a> : "—"}</p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button onClick={() => setStatus(f.id, "rejected")} className="btn-outline">{t("requestInfo")}</button>
            <button onClick={() => setStatus(f.id, "verified")} className="btn-primary">{t("approveVerification")}</button>
          </div>
        </Card>
      ))}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Link to="/account" className="btn-outline w-full">{t("account")}</Link>
    </div>
  );
}
