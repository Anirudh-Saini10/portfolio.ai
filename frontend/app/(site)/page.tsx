import type { Metadata } from "next";
import Site from "@/components/site/Site";

export const dynamic = "force-static";
export const metadata: Metadata = { title: { absolute: "Aniruddha Saini · Full-stack developer" } };

export default function Page() {
  return <Site />;
}
