import { cookies } from "next/headers";
import { SITE_AUTH_COOKIE, isValidSiteAuthToken } from "@/lib/site-auth";

function validAnswer(value: unknown) {
  if (!value || typeof value !== "object") return false;
  const answer = value as Record<string, unknown>;
  return typeof answer.name === "string" && answer.name.length <= 150 &&
    [answer.dinner, answer.wedding].every(v => v === "Yes" || v === "No") &&
    [undefined, "", "Interested", "Maybe", "No"].some(v => v === answer.buddymoon) &&
    (answer.whatsapp === undefined || answer.whatsapp === "" ||
      (typeof answer.whatsapp === "string" && /^\+[1-9]\d{6,14}$/.test(answer.whatsapp))) &&
    typeof answer.dietary === "string" && answer.dietary.length <= 500;
}

export async function POST(request: Request) {
  const token = (await cookies()).get(SITE_AUTH_COOKIE)?.value;
  if (!isValidSiteAuthToken(token)) return new Response(null, { status: 401 });
  const url = process.env.RSVP_WEB_APP_URL;
  const secret = process.env.RSVP_WEB_APP_SECRET;
  if (!url || !secret) return new Response(null, { status: 503 });
  try {
    const fields = await request.json();
    const read = (key: string) => typeof fields?.[key] === "string" ? fields[key].trim() as string : "";
    const lookup = fields?.lookup === true;
    const review = fields?.review === true;
    const resend = fields?.resend === true;
    const saving = !lookup && !review && !resend;
    const key = read("key");
    const id = read("id"), name = read("name"), email = read("email");
    const answers = fields?.answers;
    const revision = read("revision");
    const site = process.env.RSVP_SITE_URL?.replace(/\/$/, "") ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL :
        process.env.NODE_ENV === "development" ? "http://127.0.0.1:3000" : "");
    if (!site || (process.env.NODE_ENV === "production" && new URL(site).protocol !== "https:")) {
      return new Response(null, { status: 503 });
    }
    const badRequest = () => new Response(null, { status: 400 });
    if ([lookup, review, resend].filter(Boolean).length > 1) return badRequest();
    if (key && (!/^[A-Za-z0-9_-]{43}$/.test(key) || lookup || resend)) return badRequest();
    if (review && !key) return badRequest();
    if (!key && (!name || name.length > 150)) return badRequest();
    if (!key && !lookup && (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || email.length > 254)) return badRequest();
    if (saving && (!/^[a-f0-9-]{36}$/i.test(id) ||
      !Array.isArray(answers) || !answers.length || !answers.every(validAnswer))) return badRequest();
    // The previous deployment always emails the coordinator. Check before sending any guest data.
    const check = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const version = await check.json();
    if (!check.ok || version.camTest !== true || version.editableRsvp !== true) {
      return new Response(null, { status: 503 });
    }
    // Older Apps Script deployments silently discard extra fields.
    const askBuddymoon = version.buddymoonInterest === true;
    const askWhatsApp = version.whatsapp === true;
    if (saving && answers.some((a: { buddymoon?: string; whatsapp?: string }) =>
      (!askBuddymoon && a.buddymoon) || (!askWhatsApp && a.whatsapp))) {
      return new Response(null, { status: 503 });
    }
    const result = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, site, lookup, review, resend, key, revision, id, name, email, answers }),
      signal: AbortSignal.timeout(25000),
    });
    if (!result.ok) return new Response(null, { status: 502 });
    const reply = await result.json();
    if (reply.matched === false) return new Response(null, { status: 422 });
    if (reply.stale) return new Response(null, { status: 412 });
    if (resend && reply.requested) return Response.json({ requested: true });
    if (review && reply.answers) {
      return Response.json({ answers: reply.answers, email: reply.email, revision: reply.revision, askBuddymoon, askWhatsApp },
        { headers: { "Cache-Control": "no-store" } });
    }
    if (reply.alreadyReceived) return new Response(null, { status: 409 });
    if (lookup && Array.isArray(reply.names) && reply.names.length) {
      return Response.json({ names: reply.names, askBuddymoon, askWhatsApp }, { headers: { "Cache-Control": "no-store" } });
    }
    if (lookup || !reply.saved) return new Response(null, { status: 502 });
    return Response.json({ saved: true });
  } catch {
    return new Response(null, { status: 502 });
  }
}
