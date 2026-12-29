// APK download redirect. Samples 1 in 20 human requests to conserve free KV writes.
// Sampled counts are estimates, not exact download statistics.
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { appKv } from "@/lib/cloudflareKv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const APK_URL = "https://github.com/solomongrishnakh-crypto/music-app/releases/download/app-latest/Centaurian-web.apk";
const BOT = /bot|crawl|spider|slurp|preview|curl|wget|python|http-client|facebookexternalhit|headless/i;

export async function GET(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (ua && !BOT.test(ua) && Math.random() < 0.05) {
    try {
      const ip = req.headers.get("cf-connecting-ip") || "unknown";
      // IP is intentionally NOT saved, only used for request context.
      void ip;
      await appKv().put("apk-dl/" + Date.now() + "-" + randomUUID(), "1");
    } catch {
      // Counting must never block the download.
    }
  }
  return NextResponse.redirect(APK_URL, 302);
}
