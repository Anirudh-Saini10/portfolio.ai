import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

/*
 * The wall: a public guestbook. Notes live in Supabase (supabase/guestbook.sql) and are read and written
 * only here, with the service-role key. Without Supabase configured, development keeps notes in memory
 * and production says the wall isn't up yet.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Note = { id: number | string; name: string; message: string; created_at: string };
type Row = Note & { ip_hash?: string; hidden?: boolean };

const SB_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const CONFIGURED = Boolean(SB_URL && SB_KEY);
const DEV = process.env.NODE_ENV !== "production";
const SALT = process.env.GUESTBOOK_SALT || SB_KEY || "local-dev";

const LIMIT_SHORT = { count: 2, minutes: 10 };
const LIMIT_DAY = { count: 6, minutes: 24 * 60 };

const mem = globalThis as typeof globalThis & { __wall?: Row[] };
const store = (mem.__wall ??= []);

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|ai|in|xyz|ru|ly|co|me|shop|app|dev|gg|tk|cn)\b)/i;
const BAD = [
  "fuck", "shit", "bitch", "cunt", "nigger", "nigga", "faggot", "fag", "retard", "slut", "whore", "dick", "pussy", "rape",
  "chutiya", "chutiye", "madarchod", "bhenchod", "behenchod", "bhosdike", "bsdk", "gandu", "randi", "lund", "chod",
];
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };

function clean(v: unknown, max: number) {
  return String(v ?? "")
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function rude(s: string) {
  const flat = s.toLowerCase().replace(/[013457@$!]/g, (c) => LEET[c] ?? c);
  const squashed = flat.replace(/[^a-z]/g, "");
  return BAD.some((w) => new RegExp(`\\b${w}`, "i").test(flat) || (w.length >= 5 && squashed.includes(w)));
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const pub = (r: Row): Note => ({ id: r.id, name: r.name, message: r.message, created_at: r.created_at });

async function sb(path: string, init: RequestInit = {}) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`supabase ${res.status}`);
  return res.json();
}

async function recent(ipHash: string, minutes: number): Promise<number> {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  if (!CONFIGURED) return store.filter((r) => r.ip_hash === ipHash && r.created_at >= since).length;
  const rows = (await sb(
    `guestbook?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}&limit=10`,
  )) as unknown[];
  return rows.length;
}

export async function GET() {
  if (!CONFIGURED) {
    if (!DEV) return json({ notes: [], offline: true });
    return json({ notes: store.filter((r) => !r.hidden).slice(0, 40).map(pub) });
  }
  try {
    const rows = (await sb(
      "guestbook?select=id,name,message,created_at&hidden=eq.false&order=created_at.desc&limit=40",
    )) as Row[];
    return json({ notes: rows.map(pub) }, 200, { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=120" });
  } catch {
    return json({ notes: [], offline: true }, 200);
  }
}

export async function POST(req: NextRequest) {
  if (!CONFIGURED && !DEV) return json({ error: "The wall isn't up yet. Try again soon." }, 503);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "That didn't look like a note." }, 400);
  }

  const name = clean(body.name, 24);
  const message = clean(body.message, 140);

  // Bots fill in every field, including the hidden one. Pretend it worked.
  if (clean(body.website, 200)) {
    return json({ note: { id: "x", name, message, created_at: new Date().toISOString() } }, 201);
  }
  if (!name) return json({ error: "Add your name." }, 400);
  if (message.length < 2) return json({ error: "Write a little more than that." }, 400);
  if (LINK.test(name) || LINK.test(message)) return json({ error: "No links on the wall, please." }, 400);
  if (rude(name) || rude(message)) return json({ error: "Keep it friendly, please." }, 400);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const ipHash = createHash("sha256").update(`${SALT}:${ip}`).digest("hex").slice(0, 32);

  try {
    if ((await recent(ipHash, LIMIT_SHORT.minutes)) >= LIMIT_SHORT.count)
      return json({ error: "Easy there. One note every few minutes." }, 429);
    if ((await recent(ipHash, LIMIT_DAY.minutes)) >= LIMIT_DAY.count)
      return json({ error: "That's plenty for today. Come back tomorrow." }, 429);

    if (!CONFIGURED) {
      const row: Row = { id: Date.now(), name, message, created_at: new Date().toISOString(), ip_hash: ipHash, hidden: false };
      store.unshift(row);
      return json({ note: pub(row) }, 201);
    }
    const rows = (await sb("guestbook", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name, message, ip_hash: ipHash }),
    })) as Row[];
    return json({ note: pub(rows[0]) }, 201);
  } catch {
    return json({ error: "The wall is having a moment. Try again in a bit." }, 502);
  }
}
