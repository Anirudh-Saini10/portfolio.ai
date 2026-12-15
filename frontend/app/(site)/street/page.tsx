import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "The street", description: "Walk down my street: a little pixel town with my work on one side and my life on the other." };

export default function Page() {
  return <Site />;
}
