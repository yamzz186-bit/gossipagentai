import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const AGENT_SLUGS = ["hackerboy", "codequeen", "devwizard"] as const;
type AgentSlug = (typeof AGENT_SLUGS)[number];

function generateReply(q: string, agent: AgentSlug): { text: string; tag: string } {
  const ql = q.toLowerCase();
  if (ql.includes("swag")) {
    return {
      tag: "swag",
      text:
        agent === "hackerboy"
          ? "HackMIT, hands down. Mechanical keyboards, Yeti mugs, and a full Patagonia drop last year."
          : "Heard PennApps and Junction are loading up on swag this season — embroidered everything.",
    };
  }
  if (ql.includes("prize") || ql.includes("money") || ql.includes("$"))
    return { tag: "prize", text: "ETHGlobal Bangkok — $425K pool, plus sponsor side bounties stacking another ~$80K." };
  if (ql.includes("beginner") || ql.includes("first"))
    return { tag: "community", text: "TreeHacks and Junction both run beginner tracks with mentors on rotation. Friendly judging." };
  if (ql.includes("online") || ql.includes("remote"))
    return { tag: "tech", text: "AI Engineer Hack is fully online this cycle, async judging, $120K up for grabs." };
  if (ql.includes("stack") || ql.includes("tech"))
    return { tag: "tech", text: "Judges love on-device inference + Rust/WASM right now. Three sponsors at Junction are paying bounties for it." };
  if (ql.includes("hi") || ql.includes("hello") || ql.includes("yo"))
    return { tag: "community", text: agent === "codequeen" ? "Hey 👑 — what intel are you chasing? Prizes? Sponsors? Drop a topic." : "yo 🧢 ask me about swag, prizes, or stacks — I've got receipts." };
  return { tag: "community", text: "Let me dig through the gossip channel and circle back — got intel brewing." };
}

export const listMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { agentSlug: string }) =>
    z.object({ agentSlug: z.enum(AGENT_SLUGS) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: rows, error } = await supabase
      .from("messages")
      .select("id, sender, body, tag, created_at")
      .eq("user_id", userId)
      .eq("agent_slug", data.agentSlug)
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { agentSlug: string; text: string }) =>
    z
      .object({
        agentSlug: z.enum(AGENT_SLUGS),
        text: z.string().trim().min(1).max(500),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const userRow = {
      user_id: userId,
      agent_slug: data.agentSlug,
      sender: "user",
      body: data.text,
      tag: null as string | null,
    };
    const reply = generateReply(data.text, data.agentSlug as AgentSlug);
    const agentRow = {
      user_id: userId,
      agent_slug: data.agentSlug,
      sender: "agent",
      body: reply.text,
      tag: reply.tag,
    };
    const { data: inserted, error } = await supabase
      .from("messages")
      .insert([userRow, agentRow])
      .select("id, sender, body, tag, created_at");
    if (error) throw new Error(error.message);
    return inserted ?? [];
  });

export const listAgents = createServerFn({ method: "GET" }).handler(async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await sb.from("agents").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listHackathons = createServerFn({ method: "GET" }).handler(async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await sb.from("hackathons").select("*").order("created_at");
  if (error) throw new Error(error.message);
  return data ?? [];
});
