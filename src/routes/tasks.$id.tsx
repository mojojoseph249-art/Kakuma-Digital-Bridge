import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useT, type TKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { kes, withCache } from "@/lib/offline";
import {
  AudioBar,
  CachedNote,
  Card,
  catLabel,
  ErrorCard,
  Field,
  Loading,
  Pill,
} from "@/components/kdb";

export const Route = createFileRoute("/tasks/$id")({
  head: () => ({
    meta: [
      { title: "Task workspace — Kakuma Digital Bridge" },
      {
        name: "description",
        content: "Task brief, audio instructions and deliverable submission.",
      },
      { property: "og:title", content: "Task workspace — Kakuma Digital Bridge" },
      {
        property: "og:description",
        content: "Task brief, audio instructions and deliverable submission.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaskPage,
});

function TaskPage() {
  const { id } = Route.useParams();
  const { t } = useT();
  const { user, role } = useAuth();
  const q = useQuery({
    queryKey: ["task", id, user?.id ?? "anon"],
    queryFn: () =>
      withCache(`task:${id}:${user?.id ?? "anon"}`, async () => {
        const { data, error } = await supabase.from("tasks").select("*").eq("id", id).maybeSingle();
        if (error) throw error;
        return data;
      }),
    retry: 1,
  });
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const task = q.data.data;
  if (!task) return <p className="py-10 text-center text-sm text-muted-foreground">404</p>;
  const isReviewer = !!user && (role === "admin" || task.client_id === user.id);

  return (
    <div className="space-y-4">
      <CachedNote show={q.data.cached} />
      <div>
        <div className="mb-1 flex flex-wrap gap-1.5">
          <Pill>{catLabel(t, task.category)}</Pill>
          <Pill tone="warn">{t(`status_${task.status}` as TKey)}</Pill>
          {task.low_bandwidth && <Pill tone="ok">{t("lowBw")}</Pill>}
        </div>
        <h1 className="text-xl font-extrabold">{task.title}</h1>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-muted-foreground">USD / KES</p>
          <p className="font-bold">
            ${Number(task.budget_usd)} · {kes(Number(task.budget_usd))}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">{t("deadline")}</p>
          <p className="font-bold">{task.deadline}</p>
        </Card>
      </div>
      <AudioBar src={task.audio_guide_url} label="listenTask" />
      <section>
        <h2 className="mb-1 text-sm font-bold">{t("brief")}</h2>
        <p className="whitespace-pre-line text-sm">{task.description}</p>
      </section>
      {task.acceptance_criteria && (
        <section>
          <h2 className="mb-1 text-sm font-bold">{t("criteria")}</h2>
          <p className="whitespace-pre-line text-sm">{task.acceptance_criteria}</p>
        </section>
      )}
      {!user && (
        <Link to="/account" className="btn-primary w-full">
          {t("signInToAct")}
        </Link>
      )}
      {user && role === "freelancer" && <FreelancerPanel task={task} userId={user.id} />}
      {isReviewer && <ReviewerPanel task={task} />}
    </div>
  );
}

type Task = { id: string; status: string; assigned_freelancer_id: string | null };

function FreelancerPanel({ task, userId }: { task: Task; userId: string }) {
  const { t } = useT();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["fpanel", task.id, userId],
    queryFn: async () => {
      const [fp, app, sub] = await Promise.all([
        supabase
          .from("freelancer_profiles")
          .select("display_name,verification_status")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("task_applications")
          .select("id")
          .eq("task_id", task.id)
          .eq("freelancer_id", userId)
          .maybeSingle(),
        supabase
          .from("submissions")
          .select("review_status,reviewer_notes")
          .eq("task_id", task.id)
          .eq("freelancer_id", userId)
          .order("submitted_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (fp.error || app.error || sub.error) throw fp.error ?? app.error ?? sub.error;
      return { fp: fp.data, applied: !!app.data, sub: sub.data };
    },
    retry: 1,
  });
  const [err, setErr] = useState("");
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const { fp, applied, sub } = q.data;

  if (task.status === "open") {
    if (fp?.verification_status !== "verified")
      return (
        <Card>
          <p className="text-sm">{t("mustBeVerified")}</p>
          <Link to="/account" className="btn-outline mt-3 w-full">
            {t("myProfile")}
          </Link>
        </Card>
      );
    if (applied)
      return (
        <Card>
          <p className="text-sm font-semibold text-primary">{t("applied")}</p>
        </Card>
      );
    const apply = async () => {
      const { error } = await supabase
        .from("task_applications")
        .insert({ task_id: task.id, freelancer_id: userId, freelancer_name: fp.display_name });
      if (error) setErr(error.message);
      else qc.invalidateQueries({ queryKey: ["fpanel", task.id] });
    };
    return (
      <div>
        <button onClick={apply} className="btn-primary w-full">
          {t("apply")}
        </button>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      </div>
    );
  }
  if (task.assigned_freelancer_id !== userId) return null;
  return (
    <Card className="space-y-3">
      {sub && (
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={sub.review_status === "approved" ? "ok" : "warn"}>
            {t(`rs_${sub.review_status}` as TKey)}
          </Pill>
        </div>
      )}
      {sub?.reviewer_notes && (
        <p className="rounded-md bg-muted p-2 text-sm">{sub.reviewer_notes}</p>
      )}
      {task.status === "in_progress" && (
        <SubmitForm taskId={task.id} userId={userId} again={!!sub} />
      )}
    </Card>
  );
}

function SubmitForm({ taskId, userId, again }: { taskId: string; userId: string; again: boolean }) {
  const { t } = useT();
  const qc = useQueryClient();
  const key = `kdb-draft:${taskId}`;
  const [d, setD] = useState({ text: "", link: "", notes: "" });
  const [state, setState] = useState<"idle" | "busy" | "offline" | "error">("idle");
  const [savedAt, setSavedAt] = useState<string>("");
  const ref = useRef(d);
  ref.current = d;

  useEffect(() => {
    try {
      const s = localStorage.getItem(key);
      if (s) setD(JSON.parse(s));
    } catch {
      /* ignore */
    }
    const iv = setInterval(() => {
      localStorage.setItem(key, JSON.stringify(ref.current));
      setSavedAt(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    }, 3000);
    return () => clearInterval(iv);
  }, [key]);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    localStorage.setItem(key, JSON.stringify(d));
    setState("busy");
    try {
      if (!navigator.onLine) throw new TypeError("offline");
      const { error } = await supabase.from("submissions").insert({
        task_id: taskId,
        freelancer_id: userId,
        submission_text: d.text,
        deliverable_link: d.link || null,
        notes: d.notes || null,
      });
      if (error) throw error;
      localStorage.removeItem(key);
      setD({ text: "", link: "", notes: "" });
      setState("idle");
      qc.invalidateQueries({ queryKey: ["task", taskId] });
      qc.invalidateQueries({ queryKey: ["fpanel", taskId] });
    } catch (err) {
      setState(err instanceof TypeError || !navigator.onLine ? "offline" : "error");
    }
  };

  return (
    <form onSubmit={send} className="space-y-3">
      <h2 className="font-bold">{again ? t("resubmit") : t("submitDeliverable")}</h2>
      <Field label={t("response")}>
        <textarea
          required
          rows={5}
          className="input"
          value={d.text}
          onChange={(e) => setD({ ...d, text: e.target.value })}
        />
      </Field>
      <Field label={t("link")}>
        <input
          type="url"
          className="input"
          value={d.link}
          onChange={(e) => setD({ ...d, link: e.target.value })}
        />
      </Field>
      <Field label={t("notes")}>
        <textarea
          rows={2}
          className="input"
          value={d.notes}
          onChange={(e) => setD({ ...d, notes: e.target.value })}
        />
      </Field>
      {savedAt && (
        <p className="text-xs text-muted-foreground">
          {t("draftSaved")} · {savedAt}
        </p>
      )}
      {state === "offline" && (
        <p role="alert" className="rounded-md bg-accent/20 p-2 text-sm font-semibold">
          {t("savedOffline")}
        </p>
      )}
      {state === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {t("loadError")}
        </p>
      )}
      <button disabled={state === "busy"} className="btn-primary w-full">
        {state === "offline" || state === "error" ? t("retry") : t("submit")}
      </button>
    </form>
  );
}

function ReviewerPanel({ task }: { task: Task }) {
  const { t } = useT();
  const qc = useQueryClient();
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const q = useQuery({
    queryKey: ["rpanel", task.id, task.status],
    queryFn: async () => {
      const [apps, sub] = await Promise.all([
        supabase
          .from("task_applications")
          .select("id,freelancer_id,freelancer_name,created_at")
          .eq("task_id", task.id),
        supabase
          .from("submissions")
          .select("*")
          .eq("task_id", task.id)
          .order("submitted_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (apps.error || sub.error) throw apps.error ?? sub.error;
      return { apps: apps.data, sub: sub.data };
    },
    retry: 1,
  });
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["task", task.id] });
    qc.invalidateQueries({ queryKey: ["rpanel", task.id] });
    qc.invalidateQueries({ queryKey: ["tasks"] });
  };

  const assign = async (fid: string) => {
    const { error } = await supabase
      .from("tasks")
      .update({ assigned_freelancer_id: fid, status: "in_progress" })
      .eq("id", task.id);
    if (error) setErr(error.message);
    else refresh();
  };
  const review = async (status: "approved" | "revision_requested") => {
    if (!q.data.sub) return;
    const { error } = await supabase
      .from("submissions")
      .update({ review_status: status, reviewer_notes: notes || null })
      .eq("id", q.data.sub.id);
    if (error) setErr(error.message);
    else {
      setNotes("");
      refresh();
    }
  };

  return (
    <div className="space-y-3">
      {task.status === "open" && (
        <Card>
          <h2 className="mb-2 font-bold">{t("applicants")}</h2>
          {q.data.apps.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noApplicants")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {q.data.apps.map((a) => (
                <li
                  key={a.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2"
                >
                  <span className="truncate text-sm font-semibold">{a.freelancer_name || "—"}</span>
                  <button onClick={() => assign(a.freelancer_id)} className="btn-primary">
                    {t("assign")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      {q.data.sub && (
        <Card className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">{t("review")}</h2>
            <Pill tone="warn">{t(`rs_${q.data.sub.review_status}` as TKey)}</Pill>
          </div>
          <p className="whitespace-pre-line text-sm">{q.data.sub.submission_text}</p>
          {q.data.sub.deliverable_link && (
            <a
              href={q.data.sub.deliverable_link}
              target="_blank"
              rel="noreferrer"
              className="block break-all text-sm font-semibold text-primary underline"
            >
              {q.data.sub.deliverable_link}
            </a>
          )}
          {q.data.sub.notes && <p className="text-xs text-muted-foreground">{q.data.sub.notes}</p>}
          {task.status === "under_review" && (
            <>
              <Field label={t("feedback")}>
                <textarea
                  rows={2}
                  className="input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => review("revision_requested")} className="btn-outline">
                  {t("requestRevision")}
                </button>
                <button onClick={() => review("approved")} className="btn-primary">
                  {t("approve")}
                </button>
              </div>
            </>
          )}
        </Card>
      )}
      {err && <p className="text-sm text-destructive">{err}</p>}
    </div>
  );
}
