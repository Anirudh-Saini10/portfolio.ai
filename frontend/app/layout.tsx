import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-portfolio-anirudh.vercel.app"),
  title: { default: "Aniruddha Saini", template: "%s · Aniruddha Saini" },
  description:
    "Full-stack developer and AI automation engineer in Gurgaon. Ask my AI twin about my work, or take a walk down my street.",
  openGraph: {
    title: "Aniruddha Saini",
    description: "Full-stack developer and AI automation engineer. Ask my AI twin, or take a walk down my street.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* the site sets body classes per page before hydration (components/site/Site.tsx) */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
