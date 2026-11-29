import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useT, type TKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { isSignupRole } from "@/lib/roles";
import {
  AudioBar,
  Card,
  CATS,
  catLabel,
  ErrorCard,
  Field,
  Loading,
  Pill,
  type Cat,
} from "@/components/kdb";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account — Kakuma Digital Bridge" },
      { name: "description", content: "Sign in or set up your freelancer profile." },
      { property: "og:title", content: "Account — Kakuma Digital Bridge" },
      { property: "og:description", content: "Sign in or set up your freelancer profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Account,
});

function Account() {
  const { user, role, ready } = useAuth();
  const { t } = useT();
  if (!ready) return <Loading />;
  if (!user) return <AuthForm />;
  if (!role) return <RoleSetup />;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="min-w-0 truncate text-xl font-extrabold">{t("account")}</h1>
        <Pill tone="primary">{role ? t(role === "admin" ? "admin" : role) : ""}</Pill>
      </div>
      <p className="truncate text-sm text-muted-foreground">{user.email}</p>
      {role === "freelancer" && <FreelancerProfileForm userId={user.id} />}
      {role === "client" && (
        <Link to="/tasks/new" className="btn-accent w-full">
          {t("postTask")}
        </Link>
      )}
      <button onClick={() => supabase.auth.signOut()} className="btn-outline w-full">
        {t("signOut")}
      </button>
    </div>
  );
}

function RoleSetup() {
  const { t } = useT();
  const { refresh } = useAuth();
  const [selected, setSelected] = useState("freelancer");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    setMsg("");
    if (!isSignupRole(selected)) {
      setMsg(t("chooseRole"));
      setBusy(false);
      return;
    }
    const { error } = await supabase.rpc("complete_signup_role", { _role: selected });
    if (error) setMsg(error.message);
    else refresh();
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">{t("chooseRole")}</h1>
      <p className="text-sm text-muted-foreground">{t("chooseRoleHelp")}</p>
      <div className="grid grid-cols-2 gap-2">
        {(["freelancer", "client"] as const).map((r) => (
          <button
            type="button"
            key={r}
            onClick={() => setSelected(r)}
            aria-pressed={selected === r}
            className={`rounded-md border px-3 py-3 text-sm font-semibold ${selected === r ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          >
            {t(r)}
          </button>
        ))}
      </div>
      {msg && (
        <p role="alert" className="text-sm text-destructive">
          {msg}
        </p>
      )}
      <button disabled={busy} onClick={finish} className="btn-primary w-full">
        {t("finishSetup")}
      </button>
      <button onClick={() => supabase.auth.signOut()} className="btn-outline w-full">
        {t("signOut")}
      </button>
    </div>
  );
}

function AuthForm() {
  const { t } = useT();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [f, setF] = useState({
    email: "",
    password: "",
    name: "",
    role: "freelancer" as "freelancer" | "client",
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    if (mode === "up") {
      const { data, error } = await supabase.auth.signUp({
        email: f.email,
        password: f.password,
        options: {
          emailRedirectTo: window.location.origin + "/account",
          data: { full_name: f.name, role: f.role },
        },
      });
      setMsg(error ? error.message : data.session ? "" : t("checkEmail"));
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: f.email,
        password: f.password,
      });
      if (error) setMsg(error.message);
    }
    setBusy(false);
  };
  const oauth = async (p: "google" | "lovable") => {
    const r = await lovable.auth.signInWithOAuth(p, {
      redirect_uri: window.location.origin + "/account",
    });
    if (r.error) setMsg(r.error.message);
    if (r.redirected) return;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">{mode === "in" ? t("signIn") : t("createAccount")}</h1>
      <form onSubmit={submit} className="space-y-3">
        {mode === "up" && (
          <>
            <Field label={t("fullName")}>
              <input
                required
                className="input"
                value={f.name}
                onChange={(e) => setF({ ...f, name: e.target.value })}
              />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">{t("iAm")}</legend>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {(["freelancer", "client"] as const).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setF({ ...f, role: r })}
                    aria-pressed={f.role === r}
                    className={`rounded-md border px-3 py-2 text-sm font-semibold ${f.role === r ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                  >
                    {t(r)}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        )}
        <Field label={t("email")}>
          <input
            required
            type="email"
            autoComplete="email"
            className="input"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
          />
        </Field>
        <Field label={t("password")}>
          <input
            required
            type="password"
            minLength={6}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            className="input"
            value={f.password}
            onChange={(e) => setF({ ...f, password: e.target.value })}
          />
        </Field>
        {msg && (
          <p role="status" className="text-sm">
            {msg}
          </p>
        )}
        <button disabled={busy} className="btn-primary w-full">
          {mode === "in" ? t("signIn") : t("createAccount")}
        </button>
      </form>
      <button
        onClick={() => {
          setMode(mode === "in" ? "up" : "in");
          setMsg("");
        }}
        className="w-full text-sm font-semibold text-primary underline"
      >
        {mode === "in" ? t("noAccount") : t("haveAccount")}
      </button>
      <p className="text-center text-xs text-muted-foreground">{t("orContinue")}</p>
      <button type="button" onClick={() => oauth("google")} className="google-btn">
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        Continue with Google
      </button>
      <button type="button" onClick={() => oauth("lovable")} className="btn-outline w-full">
        <LovableMark className="h-[18px] w-[18px]" />
        Continue with Lovable
      </button>
    </div>
  );
}

const empty = {
  display_name: "",
  headline: "",
  bio: "",
  skill_category: "data_annotation" as Cat,
  skills_list: "",
  training_hub: "SIR" as "SIR" | "JRS" | "Other",
  hub_reference_id: "",
  rate_usd: "",
  portfolio_url: "",
  audio_intro_url: "",
  is_available: true,
};

function FreelancerProfileForm({ userId }: { userId: string }) {
  const { t } = useT();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["my-fp", userId],
    queryFn: async () => {
      const [fp, prof] = await Promise.all([
        supabase.from("freelancer_profiles").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
      ]);
      if (fp.error || prof.error) throw fp.error ?? prof.error;
      return { fp: fp.data, name: prof.data?.full_name ?? "" };
    },
    retry: 1,
  });
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!q.data) return;
    const p = q.data.fp;
    setF(
      p
        ? {
            display_name: p.display_name,
            headline: p.headline,
            bio: p.bio,
            skill_category: p.skill_category,
            skills_list: p.skills_list,
            training_hub: p.training_hub,
            hub_reference_id: p.hub_reference_id,
            rate_usd: String(p.rate_usd),
            portfolio_url: p.portfolio_url ?? "",
            audio_intro_url: p.audio_intro_url ?? "",
            is_available: p.is_available,
          }
        : { ...empty, display_name: q.data.name },
    );
  }, [q.data]);
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const existing = q.data.fp;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    const row = {
      ...f,
      rate_usd: Number(f.rate_usd),
      portfolio_url: f.portfolio_url || null,
      audio_intro_url: f.audio_intro_url || null,
    };
    const { error } = existing
      ? await supabase.from("freelancer_profiles").update(row).eq("id", existing.id)
      : await supabase.from("freelancer_profiles").insert({ ...row, user_id: userId });
    setMsg(error ? error.message : t("saved"));
    if (!error) qc.invalidateQueries({ queryKey: ["my-fp", userId] });
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: e.target.value });
  const vs = existing?.verification_status;

  return (
    <form onSubmit={save} className="space-y-3">
      <AudioBar src={null} label="setupGuide" />
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">{existing ? t("myProfile") : t("createProfile")}</h2>
        {vs && <Pill tone={vs === "verified" ? "ok" : "warn"}>{t(`v_${vs}` as TKey)}</Pill>}
      </div>
      {existing && vs === "verified" && (
        <Link
          to="/talent/$id"
          params={{ id: existing.id }}
          className="text-sm font-semibold text-primary underline"
        >
          {t("viewProfile")}
        </Link>
      )}
      <Card className="space-y-3">
        <Field label={t("fullName")}>
          <input required className="input" value={f.display_name} onChange={set("display_name")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("trainingHub")}>
            <select className="input" value={f.training_hub} onChange={set("training_hub")}>
              <option>SIR</option>
              <option>JRS</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label={t("hubId")}>
            <input
              required
              className="input"
              value={f.hub_reference_id}
              onChange={set("hub_reference_id")}
            />
          </Field>
        </div>
        <Field label={t("headline")}>
          <input required className="input" value={f.headline} onChange={set("headline")} />
        </Field>
        <Field label={t("bio")}>
          <textarea required rows={4} className="input" value={f.bio} onChange={set("bio")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("skillCategory")}>
            <select className="input" value={f.skill_category} onChange={set("skill_category")}>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {catLabel(t, c)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("rate")}>
            <input
              required
              type="number"
              min="1"
              step="0.5"
              className="input"
              value={f.rate_usd}
              onChange={set("rate_usd")}
            />
          </Field>
        </div>
        <Field label={t("skillsList")}>
          <input className="input" value={f.skills_list} onChange={set("skills_list")} />
        </Field>
        <Field label={t("portfolioUrl")}>
          <input
            type="url"
            className="input"
            value={f.portfolio_url}
            onChange={set("portfolio_url")}
          />
        </Field>
        <Field label={t("audioUrl")}>
          <input
            type="url"
            className="input"
            value={f.audio_intro_url}
            onChange={set("audio_intro_url")}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-5 w-5 accent-primary"
            checked={f.is_available}
            onChange={(e) => setF({ ...f, is_available: e.target.checked })}
          />
          {t("isAvailable")}
        </label>
      </Card>
      {msg && (
        <p role="status" className="text-sm">
          {msg}
        </p>
      )}
      <button className="btn-primary w-full">{t("save")}</button>
    </form>
  );
}
