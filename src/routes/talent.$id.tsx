import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { withCache } from "@/lib/offline";
import {
  AudioBar,
  Avatar,
  CachedNote,
  Card,
  catLabel,
  ErrorCard,
  HubBadge,
  Loading,
  Pill,
} from "@/components/kdb";

export const Route = createFileRoute("/talent/$id")({
  head: () => ({
    meta: [
      { title: "Freelancer profile — Kakuma Digital Bridge" },
      { name: "description", content: "Hub-verified freelancer profile and portfolio." },
      { property: "og:title", content: "Freelancer profile — Kakuma Digital Bridge" },
      { property: "og:description", content: "Hub-verified freelancer profile and portfolio." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { id } = Route.useParams();
  const { t } = useT();
  const { role } = useAuth();
  const q = useQuery({
    queryKey: ["talent", id],
    queryFn: () =>
      withCache(`talent:${id}`, async () => {
        const { data, error } = await supabase
          .from("verified_talent")
          .select("*")
          .eq("id", id)
          .maybeSingle();
        if (error) throw error;
        return data;
      }),
    retry: 1,
  });
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorCard onRetry={() => q.refetch()} />;
  const f = q.data.data;
  if (!f) return <p className="py-10 text-center text-sm text-muted-foreground">404</p>;

  return (
    <div className="space-y-4">
      <CachedNote show={q.data.cached} />
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <Avatar name={f.display_name} />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold">{f.display_name}</h1>
          <p className="text-sm text-muted-foreground">{f.headline}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {f.verification_status === "verified" ? (
          <HubBadge hub={f.training_hub} />
        ) : (
          <Pill tone="warn">{t("v_pending")}</Pill>
        )}
        <Pill tone={f.is_available ? "primary" : "muted"}>
          {f.is_available ? t("available") : t("busy")}
        </Pill>
        <Pill>{catLabel(t, f.skill_category)}</Pill>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-muted-foreground">{t("rate")}</p>
          <p className="text-lg font-bold">
            ${Number(f.rate_usd)}
            {t("perTask")}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">{t("completed")}</p>
          <p className="text-lg font-bold">{f.completed_count}</p>
        </Card>
      </div>
      <AudioBar src={f.audio_intro_url} label="audioIntro" />
      <section>
        <h2 className="mb-1 text-sm font-bold">{t("bio")}</h2>
        <p className="whitespace-pre-line text-sm">{f.bio}</p>
      </section>
      <section>
        <h2 className="mb-1 text-sm font-bold">{t("trainingHub")}</h2>
        <p className="text-sm">{f.training_hub}</p>
      </section>
      {f.skills_list && (
        <section>
          <h2 className="mb-1 text-sm font-bold">{t("skills")}</h2>
          <div className="flex flex-wrap gap-1.5">
            {f.skills_list
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
          </div>
        </section>
      )}
      {f.portfolio_url && (
        <section>
          <h2 className="mb-1 text-sm font-bold">{t("portfolio")}</h2>
          <a
            href={f.portfolio_url}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm font-semibold text-primary underline"
          >
            {f.portfolio_url}
          </a>
        </section>
      )}
      {(role === "client" || role === "admin") && (
        <Link to="/tasks/new" className="btn-accent w-full">
          {t("hire")}
        </Link>
      )}
      {!role && (
        <Link to="/account" className="btn-accent w-full">
          {t("hire")}
        </Link>
      )}
    </div>
  );
}
