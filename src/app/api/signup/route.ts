import { getSupabase } from "@/lib/supabase";

// Never statically evaluated — this route always runs per request.
export const dynamic = "force-dynamic";

// Where the "new signup" heads-up is delivered.
const NOTIFY_TO = "yossimolcho@gmail.com";
// Resend's shared sender — works with no custom domain, and in this mode
// Resend only allows delivery to the account owner's own address (NOTIFY_TO).
// Swap this for a verified domain sender later for even better deliverability.
const NOTIFY_FROM = "Reset Waitlist <onboarding@resend.dev>";

// Reasonable email shape + the RFC 5321 max length. Deliberately simple:
// strict enough to reject junk, loose enough to accept real addresses.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;

export async function POST(request: Request) {
  let email: string | undefined;
  let honeypot = "";
  try {
    const body = await request.json();
    email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : undefined;
    // Bots fill hidden fields; humans never see this one.
    honeypot = typeof body?.company === "string" ? body.company : "";
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot tripped: pretend success, but store nothing and don't email.
  if (honeypot.trim() !== "") {
    return Response.json({ ok: true });
  }

  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const { error } = await getSupabase().from("signups").insert({ email });

  // 23505 = unique violation: already on the waitlist, still a success for
  // the visitor — and we skip re-notifying the owner for repeat submits.
  const isDuplicate = error?.code === "23505";
  if (error && !isDuplicate) {
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }

  if (!isDuplicate) {
    await notifyOwner(email);
  }

  return Response.json({ ok: true });
}

// Sends the owner a heads-up. A mail failure must never break the signup,
// so everything here is best-effort and only logged.
async function notifyOwner(email: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[signup] RESEND_API_KEY not set — skipping notification email.");
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: NOTIFY_FROM,
        to: NOTIFY_TO,
        subject: `New Reset signup: ${email}`,
        text: `${email} just joined the Reset waitlist.`,
      }),
    });

    if (!res.ok) {
      console.error("[signup] Resend responded", res.status, await res.text());
    }
  } catch (e) {
    console.error("[signup] Notification email failed", e);
  }
}
