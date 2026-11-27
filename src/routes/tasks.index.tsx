import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useT, type TKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { kes, withCache } from "@/lib/offline";
import { CachedNote, Card, CATS, catLabel, ErrorCard, Loading, Pill } from "@/components/kdb";

export const Route = createFileRoute("/tasks/")({
  validateSearch: (s: Record<string, unknown>): { cat?: string } => (typeof s["cat"] === "string" ? { cat: s["cat"] } : {}),
  head: () => ({
    meta: [
      { title: "Micro-work board — Kakuma Digital Bridge" },
      { name: "description", content: "Open remote tasks: data annotation, transcription, coding and design." },
      { property: "og:title", content: "Micro-work board — Kakuma Digital Bridge" },
      { property: "og:description", content: "Open remote tasks for verified Kakuma freelancers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tasks,
});

function Tasks() {
  const { t } = useT();
  const { cat } = Route.useSearch();
  const { user, role } = useAuth();
  const q = useQuery({
    queryKey: ["tasks", user?.id ?? "anon"],
    queryFn: () => withCache(`tasks:${user?.id ?? "anon"}`, async () => {
      const { data, error } = await supabase.from("tasks")
        .select("id,title,category,budget_usd,deadline,low_bandwidth,status,client_id,assigned_freelancer_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    }),
    retry: 1,
  });
  const all = q.data?.data ?? [];
  const filtered = all.filter((x) => !cat || x.category === cat);
  const mine = filtered.filter((x) => user && x.status !== "open" && (x.client_id === user.id || x.assigned_freelancer_id === user.id || role === "admin"));
  const open = filtered.filter((x) => x.status === "open");

  const TaskCard = ({ x }: { x: (typeof all)[number] }) => (
    <Card>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0">
          <p className="font-bold">{x.title}</p>
          <p className="text-sm text-muted-foreground">{catLabel(t, x.category)}</p>
        </div>
        <div className="text-right">
          <p className="font-bold">${Number(x.budget_usd)}</p>
          <p className="text-xs text-muted-foreground">≈ KES {kes(Number(x.budget_usd))}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Pill>{t("deadline")}: {x.deadline}</Pill>
        {x.low_bandwidth && <Pill tone="ok">{t("lowBw")}</Pill>}
        {x.status !== "open" && <Pill tone="warn">{t(`status_${x.status}` as TKey)}</Pill>}
      </div>
      <Link to="/tasks/$id" params={{ id: x.id }} className="btn-outline mt-3 w-full">{t("openTask")}</Link>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold">{t("tasks")}</h1>
        {(role === "client" || role === "admin") && <Link to="/tasks/new" className="btn-accent">{t("postTask")}</Link>}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[undefined, ...CATS].map((c) => (
          <Link key={c ?? "all"} to="/tasks" search={c ? { cat: c } : {}}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
            {c ? catLabel(t, c) : t("all")}
          </Link>
        ))}
      </div>
      {q.isPending ? <Loading /> : q.isError ? <ErrorCard onRetry={() => q.refetch()} /> : (
        <>
          <CachedNote show={!!q.data?.cached} />
          {mine.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold">{t("yourTasks")}</h2>
              {mine.map((x) => <TaskCard key={x.id} x={x} />)}
            </section>
          )}
          {open.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{t("noTasks")}</p> : (
            <ul className="space-y-3">{open.map((x) => <li key={x.id}><TaskCard x={x} /></li>)}</ul>
          )}
        </>
      )}
    </div>
  );
}
