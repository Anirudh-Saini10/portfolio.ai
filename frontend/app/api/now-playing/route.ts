import { NextResponse } from "next/server";
import { getNowPlaying } from "@/lib/spotify";

// Lets the local design prototype read this route during development. Never sent in production.
const devCors: Record<string, string> =
  process.env.NODE_ENV === "production" ? {} : { "Access-Control-Allow-Origin": "*" };

export const dynamic = "force-dynamic";

// Polled by the now-playing card every 30 s while the tab is visible.
// The CDN cache means Spotify sees a few calls a minute at most, however many visitors come.
export async function GET() {
  const data = await getNowPlaying();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30", ...devCors },
  });
}
