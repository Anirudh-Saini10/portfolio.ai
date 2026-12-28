import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { getMusicPage, type MusicPage } from "@/lib/spotify";

// Lets the local design prototype read this route during development. Never sent in production.
const devCors: Record<string, string> =
  process.env.NODE_ENV === "production" ? {} : { "Access-Control-Allow-Origin": "*" };

// Run per request (not baked in at build time), but only a complete answer is kept for 6 hours.
// A failed or partial answer throws out of the cache, so a single rate-limited moment
// can't leave the music page "offline" for hours; the CDN retries it after a minute instead.
export const dynamic = "force-dynamic";

let lastTry: MusicPage | null = null;

const cachedMusic = unstable_cache(
  async () => {
    const d = await getMusicPage();
    if (!d.complete) {
      lastTry = d;
      throw new Error("Spotify answered only in part");
    }
    return d;
  },
  ["music-page-v2"],
  { revalidate: 21600 },
);

export async function GET() {
  let data: MusicPage;
  let good = true;
  try {
    data = await cachedMusic();
  } catch {
    data = lastTry ?? (await getMusicPage());
    good = false;
  }
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": good ? "public, s-maxage=21600, stale-while-revalidate=86400" : "public, s-maxage=60",
      ...devCors,
    },
  });
}
