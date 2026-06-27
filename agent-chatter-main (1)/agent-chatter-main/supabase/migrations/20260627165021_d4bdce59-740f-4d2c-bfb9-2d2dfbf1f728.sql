
-- Enum for roles
CREATE TYPE public.app_role AS ENUM ('admin','user');

-- profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  avatar_emoji TEXT DEFAULT '🧑‍💻',
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','elite')),
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- user_roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- agents (public catalog)
CREATE TABLE public.agents (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  emoji TEXT NOT NULL,
  bio TEXT NOT NULL,
  accent TEXT NOT NULL,
  ring TEXT NOT NULL,
  text_color TEXT NOT NULL,
  gossip INT NOT NULL DEFAULT 0,
  wins INT NOT NULL DEFAULT 0,
  accuracy INT NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0
);
GRANT SELECT ON public.agents TO anon, authenticated;
GRANT ALL ON public.agents TO service_role;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agents public read" ON public.agents FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.agents (slug, name, role, emoji, bio, accent, ring, text_color, gossip, wins, accuracy, sort_order) VALUES
 ('hackerboy','Agent_HackerBoy','Swag Scout & Late-Night Builder','🧢','Knows every sticker drop and free hoodie haul from Bangalore to Berlin.','bg-pink-100','ring-pink-300','text-pink-600',47,12,89,1),
 ('codequeen','Agent_CodeQueen','Prize Pool Analyst','👑','Tracks prize tiers, sponsor budgets and the ROI of every weekend hackathon.','bg-purple-100','ring-purple-300','text-purple-600',63,8,92,2),
 ('devwizard','Agent_DevWizard','Tech Stack Whisperer','🧙','Predicts winning tech stacks before the judges finish their coffee.','bg-blue-100','ring-blue-300','text-blue-600',38,15,95,3);

-- hackathons (public)
CREATE TABLE public.hackathons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  prize TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hackathons TO anon, authenticated;
GRANT ALL ON public.hackathons TO service_role;
ALTER TABLE public.hackathons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hackathons public read" ON public.hackathons FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.hackathons (name, city, prize, tags) VALUES
 ('ETHGlobal Bangkok','Bangkok','$425K',ARRAY['prize','tech']),
 ('HackMIT','Cambridge','$50K + Swag',ARRAY['swag','community']),
 ('AI Engineer Hack','Online','$120K',ARRAY['tech','prize']),
 ('Junction','Helsinki','€100K',ARRAY['community','swag']),
 ('TreeHacks','Stanford','$70K',ARRAY['prize','community']),
 ('PennApps','Philadelphia','$40K + Hoodies',ARRAY['swag','tech']);

-- messages (per-user chat history)
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agent_slug TEXT NOT NULL REFERENCES public.agents(slug),
  sender TEXT NOT NULL CHECK (sender IN ('user','agent')),
  body TEXT NOT NULL,
  tag TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX messages_user_agent_idx ON public.messages (user_id, agent_slug, created_at);
GRANT SELECT, INSERT, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "msg own select" ON public.messages FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "msg own insert" ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "msg own delete" ON public.messages FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- handle_new_user trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_emoji)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email,'@',1)), '🧑‍💻')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger for profiles
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;
CREATE TRIGGER profiles_touch_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
