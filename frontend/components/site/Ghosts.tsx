"use client";

import { useEffect } from "react";

/*
 * Other visitors on the street, drawn as ghosts by /site/street.js.
 * street.js fires street:enter, street:pos and street:leave; this keeps window.__GHOSTS up to date.
 * With Supabase configured it uses a Realtime channel (broadcast for positions, presence for leaving).
 * Without it, it falls back to a BroadcastChannel, which only connects tabs of the same browser.
 * Nothing personal is sent: a random id, a colour and an x position.
 */

type Ghost = { x: number; tx: number; f: number; m: boolean; c: string; seen: number };
type Msg = { id: string; c: string; x: number; f: number; m: boolean };
type Pos = { x: number; f: number; m: boolean };
type Transport = { send: (m: Msg) => void; close: () => void };

const COLORS = ["#7cfff0", "#ffd23f", "#ff8fb1", "#b8ffcc", "#e9b8ff", "#9fe0ff", "#ffb347"];
const THROTTLE_MS = 450;
const HEARTBEAT_MS = 5000;
const STALE_MS = 14000;

export default function Ghosts() {
  useEffect(() => {
    const w = window as Window & { __GHOSTS?: Map<string, Ghost> };
    let cfg: { supabase?: { url?: string; anon?: string } } = {};
    try {
      cfg = JSON.parse(document.getElementById("site-cfg")?.textContent || "{}");
    } catch {}

    const me = { id: Math.random().toString(36).slice(2, 10), c: COLORS[Math.floor(Math.random() * COLORS.length)] };
    const ghosts = new Map<string, Ghost>();
    w.__GHOSTS = ghosts;

    let transport: Transport | null = null;
    let joining = false;
    let pos: Pos = { x: 120, f: 1, m: false };
    let sent: Pos | null = null;
    let lastSent = 0;
    let flushT: ReturnType<typeof setTimeout> | undefined;

    const upd = (m: Msg) => {
      if (!m || m.id === me.id || typeof m.x !== "number") return;
      const g = ghosts.get(m.id);
      if (g) Object.assign(g, { tx: m.x, f: m.f, m: m.m, c: m.c, seen: Date.now() });
      else ghosts.set(m.id, { x: m.x, tx: m.x, f: m.f, m: m.m, c: m.c, seen: Date.now() });
    };

    const send = () => {
      if (!transport) return;
      clearTimeout(flushT);
      transport.send({ id: me.id, c: me.c, x: Math.round(pos.x), f: pos.f, m: pos.m });
      sent = { ...pos };
      lastSent = Date.now();
    };

    const onPos = (e: Event) => {
      pos = (e as CustomEvent<Pos>).detail;
      const changed = !sent || Math.abs(pos.x - sent.x) > 2 || pos.f !== sent.f || pos.m !== sent.m;
      if (!changed) return;
      const wait = THROTTLE_MS - (Date.now() - lastSent);
      if (wait <= 0) send();
      else {
        clearTimeout(flushT);
        flushT = setTimeout(send, wait);
      }
    };

    async function join() {
      if (transport || joining) return;
      joining = true;
      try {
        const url = cfg.supabase?.url;
        const anon = cfg.supabase?.anon;
        if (url && anon) {
          const { createClient } = await import("@supabase/supabase-js");
          const sb = createClient(url, anon, {
            auth: { persistSession: false, autoRefreshToken: false },
            realtime: { params: { eventsPerSecond: 4 } },
          });
          const ch = sb.channel("street", { config: { broadcast: { self: false }, presence: { key: me.id } } });
          ch.on("broadcast", { event: "pos" }, ({ payload }) => upd(payload as Msg));
          ch.on("presence", { event: "leave" }, ({ key }) => ghosts.delete(key));
          ch.subscribe((status) => {
            if (status === "SUBSCRIBED") {
              void ch.track({ c: me.c });
              send();
            }
          });
          transport = {
            send: (m) => void ch.send({ type: "broadcast", event: "pos", payload: m }),
            close: () => {
              void ch.untrack();
              void sb.removeChannel(ch);
            },
          };
        } else if ("BroadcastChannel" in window) {
          const bc = new BroadcastChannel("street");
          bc.onmessage = (e) => {
            const m = e.data as Msg & { bye?: boolean };
            if (m?.bye) ghosts.delete(m.id);
            else upd(m);
          };
          transport = {
            send: (m) => bc.postMessage(m),
            close: () => {
              bc.postMessage({ id: me.id, bye: true });
              bc.close();
            },
          };
          send();
        }
      } finally {
        joining = false;
      }
    }

    function leave() {
      clearTimeout(flushT);
      transport?.close();
      transport = null;
      sent = null;
      ghosts.clear();
    }

    const beat = setInterval(() => {
      const now = Date.now();
      if (transport && now - lastSent > HEARTBEAT_MS) send();
      for (const [k, g] of ghosts) if (now - g.seen > STALE_MS) ghosts.delete(k);
    }, 1000);

    const onEnter = () => void join();
    window.addEventListener("street:enter", onEnter);
    window.addEventListener("street:leave", leave);
    window.addEventListener("street:pos", onPos);
    window.addEventListener("pagehide", leave);
    return () => {
      clearInterval(beat);
      window.removeEventListener("street:enter", onEnter);
      window.removeEventListener("street:leave", leave);
      window.removeEventListener("street:pos", onPos);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);
  return null;
}
