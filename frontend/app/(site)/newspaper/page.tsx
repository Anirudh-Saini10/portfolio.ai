import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Aniruddha’s Newspaper", description: "Mostly AI, plus the biggest phone and audio launches." };

export default function Page() {
  return <Site />;
}
