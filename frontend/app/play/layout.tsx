import "../globals.css";
import { display, mono, pixel, serif } from "../fonts";

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`dark antialiased ${display.variable} ${mono.variable} ${serif.variable} ${pixel.variable}`}>{children}</div>
  );
}
