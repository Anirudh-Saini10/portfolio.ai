import { NextResponse } from "next/server";
import { getMusicPage } from "@/lib/spotify";

// Lets the local design prototype read this route during development. Never sent in production.
const devCors: Record<string, string> =
  process.env.NODE_ENV === "production" ? {} : { "Access-Control-Allow-Origin": "*" };

// Everything the Music page needs, in one normalized object.
// The page itself will call getMusicPage() directly as a server component;
// this route exists for checking the data and for client-side use.
export const revalidate = 21600; // 6 hours

export async function GET() {
  const data = await getMusicPage();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600", ...devCors },
  });
}
