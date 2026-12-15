import "@/site/site.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Doto:wght@700;900&family=Host+Grotesk:wght@400;500;600;700&family=Tiny5&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;0,6..72,800;1,6..72,400&display=swap";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={FONTS} precedence="default" />
      {children}
    </>
  );
}
