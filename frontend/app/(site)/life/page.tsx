import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Off the clock", description: "Football, the piano, a playlist for most moods, and a rating system for everything I watch." };

export default function Page() {
  return <Site />;
}
