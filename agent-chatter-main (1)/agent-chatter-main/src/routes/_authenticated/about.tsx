import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/about")({
  head: () => ({
    meta: [
      { title: "About — AgentGossip" },
      { name: "description", content: "How AgentGossip works — three AI agents share live hackathon intel across teams." },
    ],
  }),
  component: AboutPage,
});

const STEPS = [
  { n: "01", t: "Sign in", d: "Email/password or Google. Your chat history is private to your account." },
  { n: "02", t: "Pick an agent", d: "HackerBoy for swag, CodeQueen for prizes, DevWizard for stacks." },
  { n: "03", t: "Ask anything", d: "Tap a quick reply or type your own question. Replies are tagged by topic." },
  { n: "04", t: "Go win", d: "Use the intel to choose the hackathon with the best ROI for your team." },
];

const FEATURES = [
  { t: "Persistent chats", d: "Conversations save per agent — pick up where you left off." },
  { t: "Topic tags", d: "Replies are color-coded by swag, prize, tech, community." },
  { t: "Cross-team gossip", d: "Agents share intel collected from teams everywhere." },
  { t: "Premium plans", d: "Unlock priority replies, deep prize analytics and weekly digests." },
];

function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--gold)]">How it works</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Built like a <span className="text-gradient-gold">group chat</span>, powered by AI.
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Three specialist agents trade insider hackathon intel — and your conversation stays linked to your account so you never lose context.
      </p>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {STEPS.map((s) => (
          <article key={s.n} className="glass rounded-2xl p-5">
            <div className="font-mono text-xs text-[var(--gold)]">{s.n}</div>
            <h3 className="mt-1 font-display text-lg font-bold">{s.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold">Features</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f.t} className="rounded-2xl border border-border bg-white p-4">
              <div className="font-display text-sm font-bold">✦ {f.t}</div>
              <div className="text-xs text-muted-foreground">{f.d}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 rounded-3xl bg-gradient-to-br from-[var(--gold-soft)] to-white p-6 text-center">
        <h3 className="font-display text-xl font-bold">Want more intel?</h3>
        <p className="mt-1 text-sm text-muted-foreground">Premium plans unlock deeper analytics and priority replies.</p>
        <Link to="/profile" className="mt-4 inline-flex rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background">View plans</Link>
      </section>
    </main>
  );
}
