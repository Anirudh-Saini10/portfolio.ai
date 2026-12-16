import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Ghosts from "./Ghosts";
import SiteScripts from "./SiteScripts";

/*
 * The whole site is one document: the main page, the off-the-clock pages, the newspaper and the street.
 * Every route renders the same markup; a tiny inline script shows the right page before first paint,
 * and /site/app.js routes between them with the History API after that.
 * The markup is identical for every route on purpose, so React never has a reason to replace it.
 */

const root = process.cwd();
const MARKUP = readFileSync(join(root, "site", "markup.html"), "utf8");
const VERSION = createHash("sha1")
  .update(readFileSync(join(root, "public", "site", "street.js")))
  .update(readFileSync(join(root, "public", "site", "app.js")))
  .digest("hex")
  .slice(0, 10);

const CONFIG = {
  api: process.env.NEXT_PUBLIC_API_URL || "https://anirudhsaini-portfolio-ai-backend.hf.space",
  emailjs: {
    service: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "",
    template: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "",
    key: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "",
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  },
};

const BOOT = `(function(){try{var a=localStorage.getItem('acc');if(a==='blue'||a==='orange')document.documentElement.dataset.acc=a}catch(e){}var p=location.pathname.replace(/^\\/+|\\/+$/g,''),P={'life':1,'life/music':1,'life/cinema':1,'newspaper':1};
if(location.hash.indexOf('#/')===0){var h=location.hash.slice(2);if(P[h]){history.replaceState(null,'','/'+h);p=h}}
if(!P[p])return;document.querySelectorAll('.page').forEach(function(e){e.hidden=e.getAttribute('data-route')!==p});
document.getElementById('main').hidden=true;document.body.className='pg-'+p.replace('/','-')+((p==='life'||p==='newspaper')?' light':'');})();`;

export default function Site() {
  return (
    <>
      {/* BOOT edits this markup (which page is hidden) before hydration, on purpose */}
      <div id="site" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MARKUP }} />
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <script
        id="site-cfg"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CONFIG).replace(/</g, "\\u003c") }}
      />
      <SiteScripts version={VERSION} />
      <Ghosts />
    </>
  );
}
