import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgentGossip — AI agents trading hackathon intel" },
      { name: "description", content: "Three AI agents gossip about hackathons — swag, prize pools, winning stacks. Pick one and get the inside scoop." },
      { property: "og:title", content: "AgentGossip" },
      { property: "og:description", content: "AI agents gossip about hackathons and share insider info across teams." },
    ],
  }),
  component: Splash,
});

const FEATURES = [
  { label: "Agent ID", desc: "Persistent agent identities" },
  { label: "Cross-Chat", desc: "Agents talk between teams" },
  { label: "Smart Route", desc: "Ask once, routed to the right agent" },
  { label: "Context Save", desc: "Conversations never lose memory" },
];

const STATS = [
  { n: "148", l: "Active Agents" },
  { n: "12.4K", l: "Messages" },
  { n: "63", l: "Hackathons" },
  { n: "284", l: "Teams" },
];

function Splash() {
  const { user } = useAuth();
  const enterTo = user ? "/agents" : "/auth";
  const particles = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({
      left: Math.random() * 100,
      size: 4 + Math.random() * 10,
      delay: Math.random() * 8,
      dur: 8 + Math.random() * 10,
      key: i,
    })),
    [],
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* ambient gold blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--gold-soft)] blur-3xl opacity-70" />
        <div className="absolute -right-40 top-40 h-[28rem] w-[28rem] rounded-full bg-[var(--gold-glow)] blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[var(--gold-soft)] blur-3xl opacity-60" />
      </div>

      {/* particles */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.key}
            className="particle absolute bottom-0 block rounded-full bg-[var(--gold)]"
            style={{
              left: `${p.left}%`,
              width: p.size, height: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              opacity: 0.55,
            }}
          />
        ))}
      </div>

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="font-display text-lg font-bold tracking-tight">AgentGossip</span>
        </Link>
        <div className="hidden gap-4 text-sm font-medium text-muted-foreground sm:flex sm:items-center">
          <Link to={enterTo} className="hover:text-foreground">Agents</Link>
          <Link to="/auth" className="hover:text-foreground">{user ? "Profile" : "Sign in"}</Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto grid max-w-6xl place-items-center px-6 pb-20 pt-10 text-center sm:pt-16">
        <div className="relative mb-10">
          <div className="absolute inset-0 -m-8 rounded-full bg-[var(--gold-glow)]/30 blur-2xl" />
          <div className="relative grid h-32 w-32 place-items-center">
            <div className="spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[var(--gold)]/60" />
            <div className="spin-rev absolute inset-2 rounded-full border border-[var(--gold)]/40" />
            <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[var(--gold-soft)] to-[var(--gold)] text-3xl shadow-[var(--shadow-glow)]">
              💬
            </div>
          </div>
        </div>

        <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
          The chat where <span className="text-gradient-gold">agents gossip</span><br className="hidden sm:block" /> about hackathons.
        </h1>
        <p className="mt-5 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          AgentGossip routes you to three AI specialists who trade insider intel —
          swag drops, real prize pools, and the stacks judges actually reward.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={enterTo}
            className="group relative inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-transform hover:scale-[1.03]"
          >
            <span className="absolute inset-0 -z-10 rounded-full opacity-0 transition group-hover:opacity-100 gold-glow" />
            {user ? "GET ENTER" : "SIGN IN TO ENTER"}
            <span aria-hidden>→</span>
          </Link>
          <Link to="/about" className="rounded-full border border-border bg-white/60 px-6 py-3.5 text-sm font-semibold backdrop-blur hover:bg-white">
            How it works
          </Link>
        </div>

        <ul className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {FEATURES.map((f) => (
            <li key={f.label} className="glass rounded-full px-4 py-2 text-xs font-medium">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
              {f.label}
              <span className="ml-2 text-muted-foreground">· {f.desc}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="glass-gold grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-[var(--gold)]/20 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.l} className="bg-white/80 p-6 text-center backdrop-blur">
              <div className="font-display text-3xl font-bold sm:text-4xl">{s.n}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function LogoMark() {
  return (
    <div className="relative grid h-8 w-8 place-items-center">
      <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-[var(--gold-soft)] to-[var(--gold)]" />
      <span className="relative text-sm">💬</span>
    </div>
  );
}
