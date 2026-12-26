// Feedback without sign-in: stored privately in Cloudflare Workers KV.
// POST writes an entry; GET and DELETE require FEEDBACK_ADMIN_KEY.
import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual, randomUUID } from "crypto";
import { appKv } from "@/lib/cloudflareKv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES = ["bug", "idea", "other"];
const PREFIX = "feedback/";
const postHits = new Map<string, number[]>();
const authFails = new Map<string, number[]>();

function clientIp(req: NextRequest): string {
  return req.headers.get("cf-connecting-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
}

function limited(map: Map<string, number[]>, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (map.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) { map.set(key, arr); return true; }
  arr.push(now);
  map.set(key, arr);
  if (map.size > 2000) map.clear();
  return false;
}

function adminOk(req: NextRequest): boolean {
  const secret = process.env.FEEDBACK_ADMIN_KEY || "";
  const given = req.headers.get("x-admin-key") || "";
  if (!secret || !given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const len = Number(req.headers.get("content-length") || "0");
  if (len > 10000) return NextResponse.json({ error: "too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const elapsed = typeof body.t === "number" ? body.t : 99999;
  if (clean(body.hp, 50) || elapsed < 2000) return NextResponse.json({ ok: true });
  const message = clean(body.message, 2000);
  if (message.length < 5) return NextResponse.json({ error: "too short" }, { status: 400 });
  const name = clean(body.name, 40);
  if (name.length < 2) return NextResponse.json({ error: "name required" }, { status: 400 });
  if (limited(postHits, clientIp(req), 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "rate limit" }, { status: 429 });
  }
  const type = TYPES.includes(String(body.type)) ? String(body.type) : "other";
  let email = clean(body.email, 120);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) email = "";
  const entry = {
    ts: new Date().toISOString(),
    type,
    name,
    message,
    email,
    page: clean(body.page, 200),
    lang: clean(body.lang, 8),
    ua: (req.headers.get("user-agent") || "").slice(0, 200),
  };
  try {
    await appKv().put(PREFIX + Date.now() + "-" + randomUUID() + ".json", JSON.stringify(entry));
  } catch {
    return NextResponse.json({ error: "storage" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(req: NextRequest) {
  if (!process.env.FEEDBACK_ADMIN_KEY) {
    return NextResponse.json({ error: "not configured" }, { status: 503 });
  }
  const ip = clientIp(req);
  if (!adminOk(req)) {
    if (limited(authFails, ip, 10, 10 * 60 * 1000)) {
      return NextResponse.json({ error: "rate limit" }, { status: 429 });
    }
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const kv = appKv();
    const keys: string[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < 5; i++) {
      const r = await kv.list({ prefix: PREFIX, cursor, limit: 200 });
      keys.push(...r.keys.map(k => k.name));
      if (r.list_complete) break;
      cursor = r.cursor;
      if (!cursor) break;
    }
    keys.sort().reverse();
    const items: Record<string, unknown>[] = [];
    const errors: string[] = [];
    for (let i = 0; i < Math.min(keys.length, 200); i += 20) {
      const part = await Promise.all(keys.slice(i, i + 20).map(async id => {
        try {
          const value = await kv.get(id);
          return value ? { id, ...(JSON.parse(value) as Record<string, unknown>) } : null;
        } catch { errors.push("get: failed"); return null; }
      }));
      for (const item of part) if (item) items.push(item);
    }
    // Counting sampled APK events: estimates, not exact statistics.
    const apkKeys: string[] = [];
    cursor = undefined;
    for (let i = 0; i < 10; i++) {
      const r = await kv.list({ prefix: "apk-dl/", cursor, limit: 1000 });
      apkKeys.push(...r.keys.map(k => k.name));
      if (r.list_complete) break;
      cursor = r.cursor;
      if (!cursor) break;
    }
    const weekAgo = Date.now() - 7 * 86400_000;
    const recent = apkKeys.filter(k => Number(k.slice("apk-dl/".length).split("-")[0]) >= weekAgo).length;
    return NextResponse.json({
      items, total: keys.length, errors: errors.slice(0, 5),
      apk: { total: apkKeys.length * 20, last7: recent * 20, estimated: true, sampleRate: 0.05 },
    });
  } catch {
    return NextResponse.json({ error: "storage" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!adminOk(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let id = "";
  try {
    id = clean(((await req.json()) as Record<string, unknown>).id, 200);
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (!id.startsWith(PREFIX) || id.includes("..")) {
    return NextResponse.json({ error: "bad id" }, { status: 400 });
  }
  try { await appKv().delete(id); }
  catch { return NextResponse.json({ error: "storage" }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
