import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Suspense } from "react";
import { listAgents } from "@/lib/messages.functions";

export const Route = createFileRoute("/_authenticated/agents")({
  head: () => ({
    meta: [
      { title: "Pick an agent — AgentGossip" },
      { name: "description", content: "Choose HackerBoy, CodeQueen or DevWizard — each agent specializes in a different flavor of hackathon gossip." },
    ],
  }),
  component: AgentsPage,
});

function AgentsPage() {
  return (
    <main className="relative min-h-[calc(100vh-56px)] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-[var(--gold-soft)] blur-3xl opacity-60" />
      <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-[var(--gold-glow)] blur-3xl opacity-40" />

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Step 01 · Pick your gossip source</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Three agents. <span className="text-gradient-gold">Three angles.</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            Each agent crawls a different corner of the hackathon underground. Pick the intel you want first.
          </p>
        </div>

        <Suspense fallback={<div className="mt-12 text-center text-muted-foreground">Loading agents…</div>}>
          <AgentGrid />
        </Suspense>
      </section>
    </main>
  );
}

type AgentRow = {
  slug: string; name: string; role: string; emoji: string; bio: string;
  accent: string; ring: string; text_color: string;
  gossip: number; wins: number; accuracy: number;
};

function AgentGrid() {
  const fetchAgents = useServerFn(listAgents);
  const { data } = useSuspenseQuery({
    queryKey: ["agents"],
    queryFn: () => fetchAgents(),
  });
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-3">
      {(data as AgentRow[]).map((a) => <AgentCard key={a.slug} a={a} />)}
    </div>
  );
}

function AgentCard({ a }: { a: AgentRow }) {
  return (
    <article className="glass group relative flex flex-col rounded-3xl p-6 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]">
      <div className="flex items-start justify-between">
        <div className="relative grid h-24 w-24 place-items-center">
          <div className={`spin-slow absolute inset-0 rounded-full border-2 border-dashed ${a.ring}`} />
          <div className="spin-rev absolute inset-2 rounded-full border border-[var(--gold)]/40" />
          <div className={`grid h-16 w-16 place-items-center rounded-full ${a.accent} text-3xl shadow-inner`}>
            {a.emoji}
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-green-500" />
          Online
        </span>
      </div>

      <h3 className="mt-5 font-display text-xl font-bold">{a.name}</h3>
      <p className={`text-sm font-medium ${a.text_color}`}>{a.role}</p>
      <p className="mt-2 text-sm text-muted-foreground">{a.bio}</p>

      <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-[var(--gold-soft)]/40 p-3 text-center">
        <Stat n={a.gossip} l="gossip" />
        <Stat n={a.wins} l="wins" />
        <Stat n={`${a.accuracy}%`} l="accuracy" />
      </dl>

      <Link
        to="/chat"
        search={{ agent: a.slug }}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm font-semibold text-background transition-transform group-hover:scale-[1.02]"
      >
        SELECT <span aria-hidden>→</span>
      </Link>
    </article>
  );
}

function Stat({ n, l }: { n: string | number; l: string }) {
  return (
    <div>
      <div className="font-display text-lg font-bold">{n}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</div>
    </div>
  );
}
