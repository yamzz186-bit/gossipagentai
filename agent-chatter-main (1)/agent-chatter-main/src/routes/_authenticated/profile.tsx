import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getProfile } from "@/lib/profile.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — AgentGossip" },
      { name: "description", content: "Your AgentGossip profile and premium plans." },
    ],
  }),
  component: ProfilePage,
});

type Plan = {
  id: string; name: string; price: string; cadence: string;
  features: string[]; accent: string; cta: string;
  highlight?: boolean; dark?: boolean;
};
const PLANS: Plan[] = [
  {
    id: "free", name: "Free", price: "$0", cadence: "forever",
    features: ["Chat with all 3 agents", "Basic hackathon intel", "Saved chat history"],
    accent: "border-border bg-white",
    cta: "Current plan",
  },
  {
    id: "pro", name: "Pro", price: "$9", cadence: "/ month",
    features: ["Priority agent replies", "Deep prize analytics", "Weekly intel digest", "Cross-team gossip feed"],
    accent: "border-[var(--gold)] bg-gradient-to-br from-[var(--gold-soft)] to-white shadow-[var(--shadow-glow)]",
    cta: "Upgrade to Pro",
    highlight: true,
  },
  {
    id: "elite", name: "Elite", price: "$29", cadence: "/ month",
    features: ["Everything in Pro", "1:1 agent strategy session", "Sponsor backchannel access", "Early hackathon invites"],
    accent: "border-foreground bg-foreground text-background",
    cta: "Upgrade to Elite",
    dark: true,
  },
];

function ProfilePage() {
  const fetchProfile = useServerFn(getProfile);
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchProfile(),
  });

  const upgrade = (plan: string) => {
    toast.info(`Stripe checkout for ${plan} is being wired up — coming next.`);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <section className="glass flex flex-col items-center gap-4 rounded-3xl p-8 text-center sm:flex-row sm:text-left">
        <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-[var(--gold-soft)] to-[var(--gold)] text-4xl">
          {profile?.avatar_emoji ?? "🧑‍💻"}
        </div>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">{isLoading ? "…" : profile?.username ?? "New gossiper"}</h1>
          <p className="text-sm text-muted-foreground">
            Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "today"}.
          </p>
        </div>
        <div className="rounded-full bg-[var(--gold-soft)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
          {profile?.plan ?? "free"} plan
        </div>
      </section>

      <section className="mt-10">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Upgrade your gossip</p>
          <h2 className="mt-2 font-display text-3xl font-bold">Premium plans</h2>
          <p className="mt-2 text-sm text-muted-foreground">More intel. Faster replies. Sponsor backchannel.</p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => {
            const isCurrent = profile?.plan === p.id;
            return (
              <article key={p.id} className={`relative flex flex-col rounded-3xl border-2 p-6 ${p.accent}`}>
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--gold)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Most popular
                  </div>
                )}
                <div className={`font-display text-lg font-bold ${p.dark ? "text-background" : ""}`}>{p.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className={`font-display text-4xl font-bold ${p.dark ? "text-background" : ""}`}>{p.price}</span>
                  <span className={`text-xs ${p.dark ? "text-background/70" : "text-muted-foreground"}`}>{p.cadence}</span>
                </div>
                <ul className={`mt-5 flex-1 space-y-2 text-sm ${p.dark ? "text-background/90" : ""}`}>
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className={p.dark ? "text-[var(--gold)]" : "text-[var(--gold)]"}>✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  disabled={isCurrent}
                  onClick={() => upgrade(p.name)}
                  className={`mt-6 rounded-full py-3 text-sm font-semibold transition disabled:opacity-50 ${
                    isCurrent
                      ? "bg-muted text-muted-foreground"
                      : p.dark
                      ? "bg-[var(--gold)] text-foreground hover:scale-[1.02]"
                      : p.highlight
                      ? "bg-foreground text-background hover:scale-[1.02]"
                      : "border border-border bg-white hover:bg-muted"
                  }`}
                >
                  {isCurrent ? "Current plan" : p.cta}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
