import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { listMessages, sendMessage, listAgents, listHackathons } from "@/lib/messages.functions";
import { toast } from "sonner";

const searchSchema = z.object({
  agent: z.enum(["hackerboy", "codequeen", "devwizard"]).catch("hackerboy"),
});

export const Route = createFileRoute("/_authenticated/chat")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Chat — AgentGossip" },
      { name: "description", content: "Chat with your chosen agent and get real-time hackathon gossip." },
    ],
  }),
  component: ChatPage,
});

const QUICK_REPLIES = ["Best swag?", "Highest prize?", "Beginner friendly?", "Online events?"];

const tagClass = (t?: string | null) => {
  switch (t) {
    case "swag": return "bg-pink-100 text-pink-700 border-pink-200";
    case "prize": return "bg-blue-100 text-blue-700 border-blue-200";
    case "tech": return "bg-green-100 text-green-700 border-green-200";
    case "community": return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default: return "";
  }
};

type Msg = { id: string; sender: string; body: string; tag: string | null; created_at: string };
type AgentRow = { slug: string; name: string; role: string; emoji: string; accent: string; ring: string; text_color: string };
type Hack = { id: string; name: string; city: string; prize: string; tags: string[] };

function ChatPage() {
  const { agent: agentSlug } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fetchAgents = useServerFn(listAgents);
  const fetchMsgs = useServerFn(listMessages);
  const send = useServerFn(sendMessage);
  const fetchHacks = useServerFn(listHackathons);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const agentsQ = useQuery({ queryKey: ["agents"], queryFn: () => fetchAgents() });
  const agent = (agentsQ.data as AgentRow[] | undefined)?.find((a) => a.slug === agentSlug);

  const msgsQ = useQuery({
    queryKey: ["messages", agentSlug],
    queryFn: () => fetchMsgs({ data: { agentSlug } }),
  });
  const hacksQ = useQuery({ queryKey: ["hackathons"], queryFn: () => fetchHacks() });

  const sendM = useMutation({
    mutationFn: (text: string) => send({ data: { agentSlug, text } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages", agentSlug] }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Send failed"),
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgsQ.data, sendM.isPending]);

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || sendM.isPending) return;
    setInput("");
    sendM.mutate(t);
  };

  const msgs = (msgsQ.data as Msg[] | undefined) ?? [];

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
      <section className="glass flex h-[calc(100vh-110px)] flex-col overflow-hidden rounded-3xl">
        <header className="flex items-center gap-3 border-b border-border/60 bg-white/60 px-5 py-3 backdrop-blur">
          <button onClick={() => navigate({ to: "/agents" })} className="rounded-full border border-border bg-white px-3 py-1 text-xs hover:bg-muted">←</button>
          {agent && (
            <>
              <div className={`grid h-10 w-10 place-items-center rounded-full ${agent.accent} text-xl`}>{agent.emoji}</div>
              <div className="flex-1">
                <div className="font-display text-sm font-bold">{agent.name}</div>
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-green-600">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-green-500" /> online · {agent.role}
                </div>
              </div>
            </>
          )}
        </header>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
          {msgsQ.isLoading && <div className="text-center text-xs text-muted-foreground">Loading conversation…</div>}
          {!msgsQ.isLoading && msgs.length === 0 && (
            <div className="mx-auto max-w-sm rounded-2xl bg-[var(--gold-soft)]/40 p-5 text-center text-sm text-muted-foreground">
              👋 Say hi to {agent?.name ?? "your agent"} or tap a quick reply below to start.
            </div>
          )}
          {msgs.map((m) => <Bubble key={m.id} m={m} agent={agent} />)}
          {sendM.isPending && (
            <div className="flex items-end gap-2">
              <div className={`grid h-8 w-8 place-items-center rounded-full ${agent?.accent ?? "bg-muted"} text-sm`}>{agent?.emoji}</div>
              <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border/60 bg-white/70 px-4 py-3 backdrop-blur">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                onClick={() => submit(q)}
                disabled={sendM.isPending}
                className="rounded-full border border-border bg-white px-3 py-1 text-xs hover:bg-[var(--gold-soft)] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${agent?.name ?? ""}…`}
              className="flex-1 rounded-full border border-border bg-white px-5 py-3 text-sm outline-none focus:border-[var(--gold)]"
            />
            <button
              disabled={sendM.isPending || !input.trim()}
              className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      </section>

      <aside className="hidden h-[calc(100vh-110px)] overflow-y-auto rounded-3xl border border-border bg-white/60 p-5 lg:block">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">Hackathons in the gossip</h2>
        <ul className="mt-3 space-y-3">
          {(hacksQ.data as Hack[] | undefined)?.map((h) => (
            <li key={h.id} className="rounded-2xl border border-border bg-white p-3">
              <div className="flex items-center justify-between">
                <div className="font-display text-sm font-bold">{h.name}</div>
                <div className="text-xs text-muted-foreground">{h.city}</div>
              </div>
              <div className="mt-1 text-xs text-[var(--gold)]">{h.prize}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {h.tags.map((t) => (
                  <span key={t} className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${tagClass(t)}`}>{t}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <Link to="/agents" className="mt-4 block text-center text-xs text-muted-foreground hover:text-foreground">← switch agent</Link>
      </aside>
    </main>
  );
}

function Bubble({ m, agent }: { m: Msg; agent?: AgentRow }) {
  const isUser = m.sender === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className={`grid h-8 w-8 place-items-center rounded-full ${agent?.accent ?? "bg-muted"} text-sm`}>{agent?.emoji ?? "🤖"}</div>
      )}
      <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
        isUser ? "rounded-br-sm bg-foreground text-background" : "rounded-bl-sm bg-white"
      }`}>
        <p>{m.body}</p>
        {m.tag && !isUser && (
          <span className={`mt-1.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${tagClass(m.tag)}`}>#{m.tag}</span>
        )}
      </div>
    </div>
  );
}
