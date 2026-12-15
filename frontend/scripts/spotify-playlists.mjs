// Check the playlist IDs in lib/content/music.ts.
//
//   From frontend/:  node scripts/spotify-playlists.mjs
//
// For every playlist in the mood map it calls GET /playlists/{id} and reports
// whether it is public and whether its name on Spotify still matches.
//
// Why not list your playlists automatically? Since 2026, GET /me/playlists
// needs the playlist-read-private scope, and the site deliberately never asks
// for it. Get a new playlist's ID from its link on your public profile instead:
// open.spotify.com/playlist/<id>.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, loadEnv, need, refreshAccessToken } from "./spotify-env.mjs";

const env = loadEnv();
need(env, "SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET", "SPOTIFY_REFRESH_TOKEN");
const token = await refreshAccessToken(env);

const src = readFileSync(join(ROOT, "lib", "content", "music.ts"), "utf8");
const entries = [...src.matchAll(/p\(("(?:[^"\\]|\\.)*")(?:,\s*"(?:[^"\\]|\\.)*")?(?:,\s*"([^"]*)")?\)/g)].map((m) => ({
  name: JSON.parse(m[1]),
  id: m[2] ?? "",
}));

const norm = (s) => s.normalize("NFKC").replace(/[\s\W_]+/gu, "").toLowerCase();
let ok = 0;
const problems = [];
for (const e of entries) {
  if (!e.id) {
    problems.push(`no ID yet      ${e.name}`);
    continue;
  }
  const r = await fetch(`https://api.spotify.com/v1/playlists/${e.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) {
    problems.push(`HTTP ${r.status}       ${e.name} (${e.id})`);
    continue;
  }
  const p = await r.json();
  const count = p.items?.total ?? p.tracks?.total ?? "?";
  if (p.public !== true) problems.push(`not public     ${e.name} (${e.id})`);
  else if (norm(p.name) !== norm(e.name)) problems.push(`renamed        ${e.name} → now "${p.name}"`);
  else {
    ok++;
    console.log(`ok  ${p.name}  (${count} tracks, ${p.images?.length ? "cover" : "no cover"})`);
  }
}
console.log(`\n${ok} of ${entries.length} playlists are public and match.`);
if (problems.length) console.log(`\nNeeds a look:\n  ${problems.join("\n  ")}`);
