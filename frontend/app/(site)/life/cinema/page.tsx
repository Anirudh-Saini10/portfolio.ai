import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Cinema · DWASP", description: "Every film and series I have rated with DWASP, my own rating system, with awards and a search." };

export default function Page() {
  return <Site />;
}
