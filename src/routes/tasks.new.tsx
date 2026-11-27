import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { CATS, catLabel, Field, Loading, type Cat } from "@/components/kdb";

export const Route = createFileRoute("/tasks/new")({
  head: () => ({
    meta: [
      { title: "Post a task — Kakuma Digital Bridge" },
      { name: "description", content: "Post a remote micro-task for verified Kakuma freelancers." },
      { property: "og:title", content: "Post a task — Kakuma Digital Bridge" },
      { property: "og:description", content: "Post a remote micro-task for verified Kakuma freelancers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewTask,
});

function NewTask() {
  const { t } = useT();
  const { user, role, ready } = useAuth();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [f, setF] = useState({ title: "", description: "", acceptance_criteria: "", category: "data_annotation" as Cat, budget_usd: "", deadline: "", audio_guide_url: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready) return <Loading />;
  if (!user || (role !== "client" && role !== "admin")) return <Link to="/account" className="btn-primary w-full">{t("signInToAct")}</Link>;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    const { data, error } = await supabase.from("tasks").insert({
      client_id: user.id, title: f.title, description: f.description, acceptance_criteria: f.acceptance_criteria,
      category: f.category, budget_usd: Number(f.budget_usd), deadline: f.deadline, audio_guide_url: f.audio_guide_url || null,
    }).select("id").single();
    setBusy(false);
    if (error) { setErr(error.message); return; }
    qc.invalidateQueries({ queryKey: ["tasks"] });
    nav({ to: "/tasks/$id", params: { id: data.id } });
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="space-y-3">
      <h1 className="text-xl font-extrabold">{t("postTask").replace("+ ", "")}</h1>
      <Field label={t("title")}><input required className="input" value={f.title} onChange={set("title")} /></Field>
      <Field label={t("category")}>
        <select className="input" value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c} value={c}>{catLabel(t, c)}</option>)}</select>
      </Field>
      <Field label={t("description")}><textarea required rows={4} className="input" value={f.description} onChange={set("description")} /></Field>
      <Field label={t("criteria")}><textarea rows={3} className="input" value={f.acceptance_criteria} onChange={set("acceptance_criteria")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("budget")}><input required type="number" min="1" step="0.01" className="input" value={f.budget_usd} onChange={set("budget_usd")} /></Field>
        <Field label={t("deadline")}><input required type="date" className="input" value={f.deadline} onChange={set("deadline")} /></Field>
      </div>
      <Field label={t("audioGuide")}><input type="url" className="input" value={f.audio_guide_url} onChange={set("audio_guide_url")} /></Field>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button disabled={busy} className="btn-primary w-full">{t("publish")}</button>
    </form>
  );
}
