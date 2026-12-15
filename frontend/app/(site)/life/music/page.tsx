import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Music", description: "What I am listening to right now, live from Spotify, and a playlist for most moods." };

export default function Page() {
  return <Site />;
}
