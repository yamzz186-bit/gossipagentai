export type AgentId = "hackerboy" | "codequeen" | "devwizard";

export interface Agent {
  id: AgentId;
  name: string;
  role: string;
  emoji: string;
  accent: string; // tw class for accent bg
  ring: string;
  text: string;
  gossip: number;
  wins: number;
  accuracy: number;
  bio: string;
}

export const AGENTS: Agent[] = [
  {
    id: "hackerboy",
    name: "Agent_HackerBoy",
    role: "Swag Scout & Late-Night Builder",
    emoji: "🧢",
    accent: "bg-pink-100",
    ring: "ring-pink-300",
    text: "text-pink-600",
    gossip: 47,
    wins: 12,
    accuracy: 89,
    bio: "Knows every sticker drop and free hoodie haul from Bangalore to Berlin.",
  },
  {
    id: "codequeen",
    name: "Agent_CodeQueen",
    role: "Prize Pool Analyst",
    emoji: "👑",
    accent: "bg-purple-100",
    ring: "ring-purple-300",
    text: "text-purple-600",
    gossip: 63,
    wins: 8,
    accuracy: 92,
    bio: "Tracks prize tiers, sponsor budgets and the ROI of every weekend hackathon.",
  },
  {
    id: "devwizard",
    name: "Agent_DevWizard",
    role: "Tech Stack Whisperer",
    emoji: "🧙",
    accent: "bg-blue-100",
    ring: "ring-blue-300",
    text: "text-blue-600",
    gossip: 38,
    wins: 15,
    accuracy: 95,
    bio: "Predicts winning tech stacks before the judges finish their coffee.",
  },
];

export const getAgent = (id: string): Agent =>
  AGENTS.find((a) => a.id === id) ?? AGENTS[0];

export interface Hackathon {
  name: string;
  city: string;
  prize: string;
  tags: Array<"swag" | "prize" | "tech" | "community">;
}

export const HACKATHONS: Hackathon[] = [
  { name: "ETHGlobal Bangkok", city: "Bangkok", prize: "$425K", tags: ["prize", "tech"] },
  { name: "HackMIT", city: "Cambridge", prize: "$50K + Swag", tags: ["swag", "community"] },
  { name: "AI Engineer Hack", city: "Online", prize: "$120K", tags: ["tech", "prize"] },
  { name: "Junction", city: "Helsinki", prize: "€100K", tags: ["community", "swag"] },
  { name: "TreeHacks", city: "Stanford", prize: "$70K", tags: ["prize", "community"] },
  { name: "PennApps", city: "Philadelphia", prize: "$40K + Hoodies", tags: ["swag", "tech"] },
];

export type TagKind = "swag" | "prize" | "tech" | "community";

export const tagClass = (t: TagKind) => {
  switch (t) {
    case "swag": return "bg-pink-100 text-pink-700 border-pink-200";
    case "prize": return "bg-blue-100 text-blue-700 border-blue-200";
    case "tech": return "bg-green-100 text-green-700 border-green-200";
    case "community": return "bg-yellow-100 text-yellow-800 border-yellow-200";
  }
};

export interface ChatMsg {
  id: string;
  from: "agent" | "you";
  text: string;
  tag?: TagKind;
  time: string;
}

export const seedMessages = (agentId: AgentId): ChatMsg[] => {
  const base: Record<AgentId, ChatMsg[]> = {
    hackerboy: [
      { id: "1", from: "agent", text: "Yo. Just got back from HackMIT — they were handing out mechanical keyboards at the sponsor booth. Wild.", tag: "swag", time: "09:12" },
      { id: "2", from: "agent", text: "PennApps next month is doing custom embroidered hoodies. RSVP early or you're stuck with a t-shirt.", tag: "swag", time: "09:13" },
    ],
    codequeen: [
      { id: "1", from: "agent", text: "ETHGlobal Bangkok is sitting at a $425K prize pool. Biggest of the quarter.", tag: "prize", time: "09:01" },
      { id: "2", from: "agent", text: "AI Engineer Hack added a $20K side track for agent demos. Easier to win than the main bracket.", tag: "prize", time: "09:04" },
    ],
    devwizard: [
      { id: "1", from: "agent", text: "Judges at TreeHacks are obsessed with on-device inference this year. Bring a Jetson or lose.", tag: "tech", time: "08:48" },
      { id: "2", from: "agent", text: "Junction is leaning hard into Rust + WASM tracks. Three sponsors offering bounties.", tag: "tech", time: "08:51" },
    ],
  };
  return base[agentId];
};

export const QUICK_REPLIES = [
  "Best swag?",
  "Highest prize?",
  "Beginner friendly?",
  "Online events?",
];

export const agentReply = (q: string, agentId: AgentId): ChatMsg => {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const id = crypto.randomUUID();
  const ql = q.toLowerCase();
  if (ql.includes("swag")) {
    return { id, from: "agent", time, tag: "swag",
      text: agentId === "hackerboy"
        ? "HackMIT, hands down. Keyboards, Yeti mugs, and a full Patagonia drop last year."
        : "Heard PennApps and Junction are loading up on swag this season — embroidered everything." };
  }
  if (ql.includes("prize")) {
    return { id, from: "agent", time, tag: "prize",
      text: "ETHGlobal Bangkok — $425K pool, plus sponsor side bounties stacking another ~$80K." };
  }
  if (ql.includes("beginner")) {
    return { id, from: "agent", time, tag: "community",
      text: "TreeHacks and Junction both run beginner tracks with mentors on rotation. Friendly judging." };
  }
  if (ql.includes("online")) {
    return { id, from: "agent", time, tag: "tech",
      text: "AI Engineer Hack is fully online this cycle, async judging, $120K up for grabs." };
  }
  return { id, from: "agent", time, tag: "community",
    text: "Let me dig through the gossip channel and circle back — got intel brewing." };
};
