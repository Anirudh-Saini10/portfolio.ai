// One-time: sign in to Spotify and print a refresh token for the site.
//
//   1. In the Spotify developer dashboard, add this exact redirect URI to your app:
//        http://127.0.0.1:8888/callback
//      (Spotify no longer accepts "localhost"; it must be 127.0.0.1 with a port.)
//   2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in frontend/.env.local
//   3. From frontend/:  node scripts/spotify-token.mjs
//   4. Open the printed link, approve, and copy the refresh token it prints
//      into .env.local (and Vercel) as SPOTIFY_REFRESH_TOKEN.
//
// Scopes are read-only, and deliberately leave out playlist-read-private,
// so the site can never read a private playlist.

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { loadEnv, need } from "./spotify-env.mjs";

const env = loadEnv();
need(env, "SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET");

const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = ["user-read-currently-playing", "user-read-recently-played", "user-top-read"];
const state = randomBytes(16).toString("hex");

const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({
    response_type: "code",
    client_id: env.SPOTIFY_CLIENT_ID,
    scope: SCOPES.join(" "),
    redirect_uri: REDIRECT,
    state,
  });

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT);
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }
  const done = (msg) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(msg);
    server.close();
  };
  if (url.searchParams.get("state") !== state) return done("State mismatch. Run the script again.");
  const code = url.searchParams.get("code");
  if (!code) return done(`Spotify said: ${url.searchParams.get("error") ?? "no code"}`);

  const tok = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT }),
  });
  if (!tok.ok) {
    console.error(`Token exchange failed: ${tok.status} ${await tok.text()}`);
    return done("Token exchange failed. See the terminal.");
  }
  const { refresh_token } = await tok.json();
  console.log("\nSPOTIFY_REFRESH_TOKEN=" + refresh_token + "\n");
  console.log("Add that line to frontend/.env.local and to Vercel's environment variables.");
  done("Done. The refresh token is in your terminal. You can close this tab.");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Open this link and approve:\n\n" + authUrl + "\n");
});
