import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import { withCache } from "@/lib/offline";
import {
  Avatar,
  CachedNote,
  Card,
  CATS,
  catLabel,
  ErrorCard,
  HubBadge,
  Loading,
  Pill,
} from "@/components/kdb";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { cat?: string } =>
    typeof s["cat"] === "string" ? { cat: s["cat"] } : {},
  head: () => ({
    meta: [
      { title: "Kakuma Digital Bridge — Verified Refugee Talent" },
      {
        name: "description",
        content:
          "Hire hub-verified freelancers from Kakuma Refugee Camp. No KYC hurdles, paid locally via M-Pesa.",
      },
      { property: "og:title", content: "Kakuma Digital Bridge — Verified Refugee Talent" },
      {
        property: "og:description",
        content: "Hire hub-verified freelancers from Kakuma Refugee Camp, paid via M-Pesa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Directory,
});

function Directory() {
  const { t } = useT();
  const { cat } = Route.useSearch();
  const q = useQuery({
    queryKey: ["talent"],
    queryFn: () =>
      withCache("talent", async () => {
        const { data, error } = await supabase
          .from("verified_talent")
          .select("id,display_name,training_hub,skill_category,headline,rate_usd,is_available")
          .eq("verification_status", "verified")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data;
      }),
    retry: 1,
  });
  const list = (q.data?.data ?? []).filter((f) => !cat || f.skill_category === cat);

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-primary p-5 text-primary-foreground">
        <h1 className="text-xl font-extrabold leading-tight">{t("heroTitle")}</h1>
        <p className="mt-2 text-sm opacity-90">{t("heroBody")}</p>
      </section>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[undefined, ...CATS].map((c) => (
          <Link
            key={c ?? "all"}
            to="/"
            search={c ? { cat: c } : {}}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          >
            {c ? catLabel(t, c) : t("all")}
          </Link>
        ))}
      </div>
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorCard onRetry={() => q.refetch()} />
      ) : (
        <>
          <CachedNote show={!!q.data?.cached} />
          {list.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">{t("noTalent")}</p>
          )}
          <ul className="space-y-3">
            {list.map((f) => (
              <li key={f.id}>
                <Card>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                    <Avatar name={f.display_name} />
                    <div className="min-w-0">
                      <p className="truncate font-bold">{f.display_name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {catLabel(t, f.skill_category)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <HubBadge hub={f.training_hub} />
                        <Pill tone={f.is_available ? "primary" : "muted"}>
                          {f.is_available ? t("available") : t("busy")}
                        </Pill>
                      </div>
                    </div>
                    <p className="shrink-0 font-bold">
                      ${Number(f.rate_usd)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {t("perTask")}
                      </span>
                    </p>
                  </div>
                  <Link to="/talent/$id" params={{ id: f.id }} className="btn-outline mt-3 w-full">
                    {t("viewProfile")}
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
