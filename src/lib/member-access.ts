import { supabase } from "@/integrations/supabase/client";

/**
 * Email-only members access. Returns null on success, or a message to show the buyer.
 * Signs the browser in as the buyer (if their email has a paid Masterclass order).
 */
export async function openMembersWithEmail(rawEmail: string): Promise<string | null> {
  const email = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  try {
    const { emailMemberAccess } = await import("@/lib/members.functions");
    const res = await emailMemberAccess({ data: { email } });
    if (res.status !== "ok" || !res.tokenHash) {
      return "We couldn't find a Masterclass purchase with this email. Please use the email you registered with, or message us on WhatsApp.";
    }
    const { data: current } = await supabase.auth.getSession();
    if (current.session && current.session.user.email?.toLowerCase() !== email) {
      await supabase.auth.signOut();
    }
    const { error } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: res.tokenHash });
    if (error) {
      console.error("[members] verifyOtp failed", error);
      return "Something went wrong. Please try again.";
    }
    return null;
  } catch (err) {
    console.error("[members] email access failed", err);
    return "Something went wrong. Please try again.";
  }
}
