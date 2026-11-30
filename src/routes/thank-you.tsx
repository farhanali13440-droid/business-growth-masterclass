import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Topbar } from "@/components/site/Topbar";
import { Footer } from "@/components/site/Footer";
import { CheckCircle2, Users, MessageCircle, ShieldCheck, Gift, ArrowRight } from "lucide-react";
import { getThankYouEntitlements } from "@/lib/thankyou.functions";
import { MemberAccountBox } from "@/components/site/MemberAccountBox";
import { isAdminPreview, PREVIEW_LEAD_ID } from "@/lib/admin-preview";
import { AdminPreviewBadge } from "@/components/site/AdminPreviewBadge";

export const Route = createFileRoute("/thank-you")({
  head: () => ({
    meta: [
      { title: "Thank You — Payment Screenshot Received" },
      { name: "description", content: "Your payment screenshot has been received. Create your members area password to watch the masterclass, and join the WhatsApp community for updates." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ThankYouPage,
});

function ThankYouPage() {
  const navigate = useNavigate();
  const waCommunity = "https://chat.whatsapp.com/J6SqHXq5uHh3RyEbywrwsY";
  const waSupport = `https://wa.me/923135944817?text=${encodeURIComponent(
    "Assalam-o-Alaikum, I need help with my Business Growth Masterclass order.",
  )}`;

  
  const [promptVaultUnlocked, setPromptVaultUnlocked] = useState(false);
  const [googleAdsDiy, setGoogleAdsDiy] = useState(false);
  const [gateChecked, setGateChecked] = useState(false);
  const [leadIdState, setLeadIdState] = useState<string | null>(null);
  const [adminMode, setAdminMode] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    // GATE: only real buyers (with a lead id from checkout) may see this page.
    // Anyone hitting /thank-you directly is bounced to the sales page.
    let leadId: string | null = null;
    try {
      const url = new URL(window.location.href);
      leadId = url.searchParams.get("lead") || localStorage.getItem("cgm_last_lead");
      setBooked(url.searchParams.get("booked") === "1");
    } catch {}

    const admin = isAdminPreview();
    setAdminMode(admin);
    if (!leadId && admin) leadId = PREVIEW_LEAD_ID;
    if (!leadId) {
      navigate({ to: "/", replace: true });
      return;
    }
    setGateChecked(true);
    setLeadIdState(leadId);


    getThankYouEntitlements({ data: { leadId } })
      .then((res) => {
        if (res?.promptVault) setPromptVaultUnlocked(true);
        if (res?.googleAdsDiy) setGoogleAdsDiy(true);
      })
      .catch(() => {
        /* silently ignore — no bonus shown */
      });
  }, [navigate]);

  if (!gateChecked) {
    return (
      <div className="min-h-screen grid place-items-center bg-secondary">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }


  return (
    <div className="min-h-screen flex flex-col">
      {adminMode && <AdminPreviewBadge />}
      <Topbar />

      <main className="bg-secondary flex-1">
        <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
          {booked && (
            <section className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 md:p-8 text-center shadow-sm">
              <h2 className="text-2xl md:text-3xl font-black text-emerald-900">You're booked! 🎉</h2>
              <p className="mt-3 text-base text-emerald-900/90">
                Farhan Ali will call you at the time you picked. Your confirmation, with an
                "Add to Calendar" link, has been sent to your email.
              </p>
              <p className="mt-2 text-sm text-emerald-900/80">
                To make your plan sharper, watch the masterclass before the call.
              </p>
            </section>
          )}
          {/* Success */}
          <section className="bg-card rounded-2xl border shadow-sm p-8 text-center">
            <div className="mx-auto size-16 rounded-full bg-emerald-100 grid place-items-center">
              <CheckCircle2 className="size-10 text-emerald-600" />
            </div>
            <h1 className="mt-4 text-2xl md:text-3xl font-black">
              ✅ Payment Screenshot Received
            </h1>
            <p className="mt-3 text-muted-foreground">
              Thank you for submitting your payment screenshot. Our team will verify your
              payment and process your access shortly.
            </p>
          </section>


          {/* Google Ads DIY — bought on /google-ads-diy */}
          {googleAdsDiy && (
            <section className="bg-card rounded-2xl border-2 border-sky-200 shadow-sm p-6 md:p-8 text-center">
              <h2 className="text-lg md:text-xl font-extrabold">✅ Google Ads DIY — Order Received</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Thank you! We've received your PKR 5,000 payment screenshot. You'll receive your
                Google Ads DIY course access from our team within a few minutes on WhatsApp.
              </p>
            </section>
          )}

          {/* Members area account — buyer sets a password and gets the members link */}
          {leadIdState && /^[0-9a-f-]{36}$/i.test(leadIdState) && (
            <MemberAccountBox leadId={leadIdState} />
          )}

          {/* Prompt Vault bonus — only when purchased */}
          {promptVaultUnlocked && (
            <section className="bg-card rounded-2xl border-2 border-emerald-200 shadow-sm p-6 md:p-8 text-center">
              <div className="flex items-center justify-center gap-3">
                <div className="size-10 rounded-full bg-emerald-100 grid place-items-center">
                  <Gift className="size-5 text-emerald-600" />
                </div>
                <h2 className="text-lg md:text-xl font-extrabold">🎁 Your Bonus Is Ready</h2>
              </div>
              <p className="mt-3 font-semibold text-slate-900">
                You have unlocked the AI Prompt Vault for Business Owners.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Use these ready-made prompts to create Facebook and Instagram video ads, Reels,
                educational posts, captions, WhatsApp follow-ups, and 7-day / 30-day content
                plans in minutes.
              </p>
              <a
                href="https://docs.google.com/document/d/1hoBs3fP65ta11gwvugQ_MrRMBUBVxPDiJT9AZizdgYE/edit?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cta inline-flex items-center gap-2 w-full md:w-auto mt-5 px-6 py-4 text-base md:text-lg justify-center"
              >
                <span>Access My AI Content Prompt Vault</span>
                <ArrowRight className="btn-cta-arrow size-5" aria-hidden="true" />
              </a>
            </section>
          )}

          {/* WhatsApp community */}
          <section className="bg-card rounded-2xl border shadow-sm p-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <div className="size-10 rounded-full bg-emerald-100 grid place-items-center">
                <Users className="size-5 text-emerald-600" />
              </div>
              <h2 className="text-lg font-extrabold uppercase tracking-wide">👥 Join WhatsApp Community</h2>
            </div>
            <p className="mt-4 text-sm md:text-base text-slate-700">
              Join the <span className="font-bold">Business Growth Masterclass WhatsApp Community</span> to get:
            </p>
            <ul className="mt-3 mx-auto max-w-sm grid gap-2 text-left">
              {[
                "Your bonuses",
                "Future masterclass updates",
                "Links to future trainings",
                "Weekly trainings",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm md:text-base font-semibold text-slate-800">
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={waCommunity}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cta inline-flex items-center gap-2 w-full md:w-auto mt-5 px-6 py-4 text-base md:text-lg justify-center"
            >
              <span>Join the WhatsApp Community</span>
              <ArrowRight className="btn-cta-arrow size-5" aria-hidden="true" />
            </a>
          </section>

          {/* Support */}
          <section className="bg-card rounded-2xl border shadow-sm p-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <div className="size-10 rounded-full bg-emerald-100 grid place-items-center">
                <MessageCircle className="size-5 text-emerald-600" />
              </div>
              <h2 className="text-lg font-extrabold uppercase tracking-wide">💬 Need Help?</h2>
            </div>
            <a
              href={waSupport}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full md:w-auto mt-5 px-6 py-3 rounded-md border-2 border-emerald-600 text-emerald-700 font-bold hover:bg-emerald-50 justify-center"
            >
              Contact Support on WhatsApp
            </a>
          </section>

          {/* Notice */}
          <section className="rounded-2xl border-l-4 border-yellow-500 bg-yellow-50 p-5 flex gap-3">
            <ShieldCheck className="size-6 text-yellow-700 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-800">
              <div className="font-bold mb-1">🔒 Access Processing Notice</div>
              <p>
                Our team will verify your payment screenshot and process your access shortly.
                Please keep an eye on your WhatsApp and email for updates.
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
