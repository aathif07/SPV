import { createMessage } from "@/app/lib/messages";

export const dynamic = "force-dynamic";

const TOPICS = ["Suggestion", "Grievance", "Invitation", "Media"];

/** Simple in-memory throttle against form spam. */
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;

function tooMany(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Invalid request.");

  // Bots fill the hidden field; pretend it worked and store nothing.
  if (text(body.website, 200)) return Response.json({ ok: true });

  const name = text(body.name, 120);
  const mobile = text(body.mobile, 20);
  const message = text(body.message, 4000);
  if (!name || !mobile || !message) return fail("Please fill in your name, mobile number and message.");
  const digits = mobile.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15) return fail("Please enter a valid mobile number.");

  const clientKey =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  if (tooMany(clientKey)) return fail("Too many messages. Please try again later.", 429);

  const topic = text(body.topic, 32);
  try {
    await createMessage({
      topic: TOPICS.includes(topic) ? topic : TOPICS[0],
      name,
      mobile,
      message,
      district: text(body.district, 80) || null,
      constituency: text(body.constituency, 120) || null,
    });
  } catch (error) {
    console.error("Could not save contact message", error);
    return fail("Could not send your message. Please try again.", 500);
  }

  return Response.json({ ok: true }, { status: 201 });
}
