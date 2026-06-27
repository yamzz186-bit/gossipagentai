import { createFileRoute, Outlet, redirect, Link, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = useAuth();
  const router = useRouter();
  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-white/70 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/agents" className="flex items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[var(--gold-soft)] to-[var(--gold)] text-xs">💬</div>
            <span className="font-display text-sm font-bold tracking-tight">AgentGossip</span>
          </Link>
          <div className="flex items-center gap-1 text-xs font-medium sm:gap-3 sm:text-sm">
            <Link to="/agents" className="rounded-full px-3 py-1.5 hover:bg-muted" activeProps={{ className: "rounded-full px-3 py-1.5 bg-[var(--gold-soft)]" }}>Agents</Link>
            <Link to="/about" className="rounded-full px-3 py-1.5 hover:bg-muted" activeProps={{ className: "rounded-full px-3 py-1.5 bg-[var(--gold-soft)]" }}>About</Link>
            <Link to="/profile" className="rounded-full px-3 py-1.5 hover:bg-muted" activeProps={{ className: "rounded-full px-3 py-1.5 bg-[var(--gold-soft)]" }}>
              <span className="hidden sm:inline">Profile</span>
              <span className="sm:hidden">👤</span>
            </Link>
            <button onClick={signOut} className="ml-1 rounded-full border border-border px-3 py-1.5 hover:bg-muted" title={user?.email ?? ""}>
              Sign out
            </button>
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
