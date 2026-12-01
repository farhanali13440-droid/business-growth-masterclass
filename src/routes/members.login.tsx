import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MembersShell, SUPPORT_WA } from "@/components/site/MembersShell";
import { isAdminPreview } from "@/lib/admin-preview";
import { AdminPreviewBadge } from "@/components/site/AdminPreviewBadge";
import { openMembersWithEmail } from "@/lib/member-access";

export const Route = createFileRoute("/members/login")({
  validateSearch: (s: Record<string, unknown>): { email?: string } => ({
    email: typeof s.email === "string" ? s.email : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Access — Business Growth Masterclass Members Area" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: MembersLogin,
});

type LoginSearch = { email?: string };

function MembersLogin() {
  const navigate = useNavigate();
  const search = Route.useSearch() as LoginSearch;
  const [email, setEmail] = useState(search.email ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminMode, setAdminMode] = useState(false);

  // Already logged in → straight to the members area.
  useEffect(() => {
    setAdminMode(isAdminPreview());
    supabase.auth.getSession().then(({ data }) => {
      const sessionEmail = data.session?.user.email?.toLowerCase();
      if (data.session && (!search.email || sessionEmail === search.email.trim().toLowerCase())) {
        navigate({ to: "/members", replace: true });
      }
    });
  }, [navigate, search.email]);

  async function onAccess(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await openMembersWithEmail(email);
    setBusy(false);
    if (err) return setError(err);
    navigate({ to: "/members", replace: true });
  }

  return (
    <MembersShell>
      {adminMode && (
        <AdminPreviewBadge
          note="Buyers enter their email here."
          action={{ label: "Open members area", onClick: () => navigate({ to: "/members" }) }}
        />
      )}
      <div className="mx-auto max-w-md px-4 py-10 md:py-16">
        <div className="bg-card rounded-2xl border shadow-sm p-6 md:p-8">
          <div className="mx-auto size-12 rounded-full bg-primary/10 grid place-items-center">
            <Lock className="size-6 text-primary" />
          </div>
          <h1 className="mt-4 text-center text-xl md:text-2xl font-black text-slate-900">
            Access Your Members Area
          </h1>
          <p className="mt-2 text-center text-sm text-slate-600">
            Enter the email you registered with to watch the Business Growth Masterclass.
          </p>

          <form onSubmit={onAccess} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700" htmlFor="m-email">
                Email
              </label>
              <input
                id="m-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
              />
            </div>
            {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="btn-cta w-full justify-center inline-flex items-center gap-2 px-6 py-3.5 text-base disabled:opacity-70"
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              Access the Masterclass
            </button>
          </form>
        </div>

        <a
          href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent("Assalam-o-Alaikum, I need help logging in to the Business Growth Masterclass members area.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex items-center justify-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <MessageCircle className="size-4 text-emerald-600" /> Need help? Message us on WhatsApp
        </a>
      </div>
    </MembersShell>
  );
}
