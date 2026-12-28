// Server-only Spotify client. Never import this from a client component:
// it reads SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN.
//
// The browser only ever receives the normalized types below, never raw Spotify JSON.

import { MOODS, ALL_TIME_FIVE, type Mood } from "@/lib/content/music";

const API = "https://api.spotify.com/v1";
const TOKEN_URL = "https://accounts.spotify.com/api/token";

export type Track = {
  isPlaying: boolean;
  title: string;
  artist: string;
  artUrl: string | null;
  trackUrl: string | null;
  progressMs: number | null;
  durationMs: number | null;
  /** ISO time it was last played, when this came from recently-played. */
  playedAt: string | null;
};

export type Artist = { name: string; imageUrl: string | null; url: string | null };

export type Playlist = {
  id: string;
  name: string;
  sound: string;
  mood: string;
  imageUrl: string | null;
  url: string;
  trackCount: number | null;
};

export type NowPlaying = { offline: false; track: Track | null } | { offline: true; track: null };

export type MusicPage = {
  offline: boolean;
  /** True only when every live part answered; only complete pages are cached for hours. */
  complete: boolean;
  topArtists: Artist[];
  topTracks: Track[];
  allTimeFive: Artist[];
  moods: { name: string; color: string; playlists: Playlist[] }[];
  playlistOfTheDay: Playlist | null;
};

// ------------------------------------------------------------------ auth

let cached: { token: string; expiresAt: number } | null = null;

export function isConfigured() {
  return Boolean(
    process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET && process.env.SPOTIFY_REFRESH_TOKEN,
  );
}

async function accessToken(): Promise<string> {
  if (cached && Date.now() < cached.expiresAt) return cached.token;
  const id = process.env.SPOTIFY_CLIENT_ID!;
  const secret = process.env.SPOTIFY_CLIENT_SECRET!;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN!,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify token ${res.status}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  // Refresh a few minutes early.
  cached = { token: j.access_token, expiresAt: Date.now() + (j.expires_in - 300) * 1000 };
  return j.access_token;
}

async function get<T>(path: string, revalidate: number): Promise<{ status: number; body: T | null }> {
  const token = await accessToken();
  const res = await fetch(API + path, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
  });
  if (res.status === 204) return { status: 204, body: null };
  if (!res.ok) {
    throw Object.assign(new Error(`Spotify ${path} ${res.status}`), {
      status: res.status,
      retryAfter: Number(res.headers.get("retry-after")) || 0,
    });
  }
  return { status: res.status, body: (await res.json()) as T };
}

// ------------------------------------------------------------------ normalizers

type SImage = { url: string; width?: number | null };
type SArtist = { name: string; images?: SImage[]; external_urls?: { spotify?: string } };
type STrack = {
  type?: string;
  name: string;
  duration_ms?: number;
  artists?: { name: string }[];
  album?: { images?: SImage[] };
  // Podcast episodes carry a show instead of artists/album.
  show?: { name: string; images?: SImage[] };
  images?: SImage[];
  external_urls?: { spotify?: string };
};

/** Pick the smallest image that is still at least `min` px wide. */
function pickImage(images: SImage[] | undefined, min = 300): string | null {
  if (!images?.length) return null;
  const sorted = [...images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return (sorted.find((i) => (i.width ?? 0) >= min) ?? sorted[sorted.length - 1]).url;
}

function toTrack(t: STrack, extra: Partial<Track> = {}): Track {
  const isEpisode = t.type === "episode";
  return {
    isPlaying: false,
    title: t.name,
    artist: isEpisode ? t.show?.name ?? "" : (t.artists ?? []).map((a) => a.name).join(", "),
    artUrl: pickImage(isEpisode ? t.images ?? t.show?.images : t.album?.images),
    trackUrl: t.external_urls?.spotify ?? null,
    progressMs: null,
    durationMs: t.duration_ms ?? null,
    playedAt: null,
    ...extra,
  };
}

function toArtist(a: SArtist): Artist {
  return { name: a.name, imageUrl: pickImage(a.images, 160), url: a.external_urls?.spotify ?? null };
}

// ------------------------------------------------------------------ now playing

export async function getNowPlaying(): Promise<NowPlaying> {
  if (!isConfigured()) return { offline: true, track: null };
  try {
    const cur = await get<{ is_playing: boolean; progress_ms: number | null; item: STrack | null }>(
      "/me/player/currently-playing?additional_types=episode",
      0,
    );
    if (cur.body?.item) {
      return {
        offline: false,
        track: toTrack(cur.body.item, { isPlaying: cur.body.is_playing, progressMs: cur.body.progress_ms }),
      };
    }
    // Nothing playing (204), or an ad: show the last thing played instead.
    const recent = await get<{ items: { track: STrack; played_at: string }[] }>(
      "/me/player/recently-played?limit=1",
      0,
    );
    const last = recent.body?.items?.[0];
    return { offline: false, track: last ? toTrack(last.track, { playedAt: last.played_at }) : null };
  } catch {
    return { offline: true, track: null };
  }
}

// ------------------------------------------------------------------ music page

const SIX_HOURS = 6 * 60 * 60;

type SPlaylist = {
  id: string;
  name: string;
  public: boolean | null;
  images?: SImage[] | null;
  external_urls?: { spotify?: string };
  // Spotify renamed `tracks` to `items` in Feb 2026; accept either.
  items?: { total?: number };
  tracks?: { total?: number };
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A playlist, or null when Spotify couldn't be reached for it. One quick retry on a short rate limit. */
async function getPlaylist(id: string, limit: { hit: boolean }): Promise<SPlaylist | null> {
  for (let attempt = 0; attempt < 2 && !limit.hit; attempt++) {
    try {
      const r = await get<SPlaylist>(`/playlists/${encodeURIComponent(id)}`, SIX_HOURS);
      return r.body;
    } catch (e) {
      const { status, retryAfter = 0 } = e as { status?: number; retryAfter?: number };
      if (status !== 429) return null;
      // A long back-off means stop asking for the rest; they come from the mood map instead.
      if (retryAfter > 2 || attempt > 0) limit.hit = true;
      else await sleep(1000 * Math.max(1, retryAfter));
    }
  }
  return null;
}

/** All mood playlists, a few at a time: firing ~40 requests at once gets the build rate-limited. */
async function getPlaylists(ids: string[]): Promise<Map<string, SPlaylist | null>> {
  const out = new Map<string, SPlaylist | null>();
  const limit = { hit: false };
  for (let i = 0; i < ids.length; i += 5) {
    const batch = ids.slice(i, i + 5);
    const got = await Promise.all(batch.map((id) => getPlaylist(id, limit)));
    batch.forEach((id, j) => out.set(id, got[j]));
  }
  return out;
}

/** Every visitor sees the same playlist on a given day; it changes at midnight IST. */
export function playlistOfTheDayIndex(count: number, now = Date.now()): number {
  if (count <= 0) return -1;
  const day = new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);
  let h = 0;
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % count;
}

/** The mood map with every playlist that has no ID yet left out. Used when Spotify is offline. */
function fallbackMoods(moods: Mood[]): MusicPage["moods"] {
  return moods.map((m) => ({
    name: m.name,
    color: m.color,
    playlists: m.playlists
      .filter((p) => p.id)
      .map((p) => ({
        id: p.id,
        name: p.name,
        sound: p.sound,
        mood: m.name,
        imageUrl: null,
        url: `https://open.spotify.com/playlist/${p.id}`,
        trackCount: null,
      })),
  }));
}

/** Covers for playlists the Web API couldn't return, from Spotify's public oEmbed (no key, separate limits). */
async function fillCovers(moods: MusicPage["moods"]): Promise<void> {
  const missing = moods.flatMap((m) => m.playlists).filter((p) => !p.imageUrl);
  await Promise.all(
    missing.map(async (p) => {
      try {
        const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(p.url)}`, {
          next: { revalidate: SIX_HOURS },
        });
        if (res.ok) p.imageUrl = ((await res.json()) as { thumbnail_url?: string }).thumbnail_url ?? null;
      } catch {
        // No cover: the page draws a placeholder in the mood's colour.
      }
    }),
  );
}

export async function getMusicPage(): Promise<MusicPage> {
  const fallbackFive: Artist[] = ALL_TIME_FIVE.map((a) => ({
    name: a.name,
    imageUrl: null,
    url: a.id ? `https://open.spotify.com/artist/${a.id}` : null,
  }));

  if (!isConfigured()) {
    const moods = fallbackMoods(MOODS);
    const all = moods.flatMap((m) => m.playlists);
    return {
      offline: true,
      complete: false,
      topArtists: [],
      topTracks: [],
      allTimeFive: fallbackFive,
      moods,
      playlistOfTheDay: all[playlistOfTheDayIndex(all.length)] ?? null,
    };
  }

  try {
    // Each part fails on its own: one rate-limited call shouldn't blank the whole page.
    const [artists, tracks, five] = await Promise.all([
      get<{ items: SArtist[] }>("/me/top/artists?time_range=short_term&limit=5", SIX_HOURS).catch(() => null),
      get<{ items: STrack[] }>("/me/top/tracks?time_range=short_term&limit=5", SIX_HOURS).catch(() => null),
      ALL_TIME_FIVE.some((a) => a.id)
        ? get<{ artists: SArtist[] }>(
            `/artists?ids=${ALL_TIME_FIVE.filter((a) => a.id).map((a) => a.id).join(",")}`,
            SIX_HOURS,
          ).catch(() => null)
        : Promise.resolve(null),
    ]);
    // Playlists after the top lists, so their ~40 requests can't rate-limit the calls above.
    const playlists = await getPlaylists(MOODS.flatMap((m) => m.playlists.filter((p) => p.id).map((p) => p.id)));

    const moods = MOODS.map((m) => ({
      name: m.name,
      color: m.color,
      playlists: m.playlists.flatMap((p): Playlist[] => {
        if (!p.id) return [];
        const s = playlists.get(p.id);
        // Spotify didn't answer for this one: show it from the mood map, as offline mode does.
        if (!s) return fallbackMoods([{ ...m, playlists: [p] }])[0].playlists;
        // Second lock: only playlists Spotify itself reports as public.
        if (s.public !== true) return [];
        return [
          {
            id: s.id,
            name: s.name,
            sound: p.sound,
            mood: m.name,
            imageUrl: pickImage(s.images ?? undefined),
            url: s.external_urls?.spotify ?? `https://open.spotify.com/playlist/${s.id}`,
            trackCount: s.items?.total ?? s.tracks?.total ?? null,
          },
        ];
      }),
    }));
    await fillCovers(moods);

    const all = moods.flatMap((m) => m.playlists);
    return {
      offline: !artists && !tracks,
      complete: Boolean(artists && tracks),
      topArtists: (artists?.body?.items ?? []).map(toArtist),
      topTracks: (tracks?.body?.items ?? []).map((t) => toTrack(t)),
      allTimeFive: five?.body?.artists?.length ? five.body.artists.map(toArtist) : fallbackFive,
      moods,
      playlistOfTheDay: all[playlistOfTheDayIndex(all.length)] ?? null,
    };
  } catch {
    const moods = fallbackMoods(MOODS);
    await fillCovers(moods);
    const all = moods.flatMap((m) => m.playlists);
    return {
      offline: true,
      complete: false,
      topArtists: [],
      topTracks: [],
      allTimeFive: fallbackFive,
      moods,
      playlistOfTheDay: all[playlistOfTheDayIndex(all.length)] ?? null,
    };
  }
}
