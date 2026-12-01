import { useEffect, useState } from "react";
import { ArrowRight, Copy, GraduationCap, Loader2, Star } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { getMembershipSetup } from "@/lib/members.functions";
import { openMembersWithEmail } from "@/lib/member-access";
import { PREVIEW_LEAD_ID } from "@/lib/admin-preview";

/**
 * Thank-you page box: one button opens the members area for the buyer's email (no password).
 * Also shows the members link to bookmark / share.
 */
export function MemberAccountBox({ leadId }: { leadId: string }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "hidden">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    let cancelled = false;
    (async () => {
      if (leadId === PREVIEW_LEAD_ID) {
        setEmail("owner@example.com");
        setState("ready");
        return;
      }
      try {
        const setup = await getMembershipSetup({ data: { leadId } });
        if (cancelled) return;
        if (!setup.eligible || !setup.email) return setState("hidden");
        setEmail(setup.email);
        setState("ready");
      } catch (err) {
        console.error("[members] setup failed", err);
        if (!cancelled) setState("hidden");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [leadId]);

  const membersLink = `${origin}/members/login`;

  async function openMembers() {
    if (busy || !email) return;
    if (leadId === PREVIEW_LEAD_ID) return navigate({ to: "/members" });
    setBusy(true);
    setError(null);
    const err = await openMembersWithEmail(email);
    setBusy(false);
    if (err) return setError(err);
    navigate({ to: "/members" });
  }

  function copyLink() {
    navigator.clipboard.writeText(membersLink).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => {},
    );
  }

  if (state === "hidden" || state === "loading") return null;

  return (
    <section className="bg-card rounded-2xl border-2 border-primary/30 shadow-sm p-6 md:p-8 text-center">
      <div className="mx-auto size-12 rounded-full bg-primary/10 grid place-items-center">
        <GraduationCap className="size-6 text-primary" />
      </div>
      <h2 className="mt-3 text-lg md:text-2xl font-black text-slate-900">Your Members Area Is Ready</h2>
      <p className="mt-2 text-sm text-slate-600">
        Watch the Business Growth Masterclass, part by part, with lifetime access.
      </p>
      <button
        type="button"
        onClick={openMembers}
        disabled={busy}
        className="btn-cta mt-5 w-full sm:w-auto justify-center inline-flex items-center gap-2 px-7 py-4 text-base md:text-lg disabled:opacity-70"
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : null}
        Watch the Masterclass Now
        <ArrowRight className="btn-cta-arrow size-5" aria-hidden="true" />
      </button>
      {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}

      <div className="mt-6 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-4 text-left">
        <div className="flex items-center justify-center gap-1.5 text-xs font-black uppercase tracking-wider text-primary">
          <Star className="size-3.5" /> Save / bookmark this link
        </div>
        <div className="mt-2 flex items-center gap-2">
          <input
            readOnly
            value={membersLink}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
          />
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-primary px-3 py-2 text-sm font-bold text-primary hover:bg-primary/10"
          >
            <Copy className="size-4" /> {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-600 text-center">
          Come back any time: open the link and enter <span className="font-semibold">{email}</span>.
          No password needed.
        </p>
      </div>
    </section>
  );
}
