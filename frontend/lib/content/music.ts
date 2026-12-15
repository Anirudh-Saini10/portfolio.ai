// The mood map for the Music page.
//
// Spotify's Web API has no playlist-folder endpoint, so the moods live here.
// A playlist is shown only if it is listed here AND Spotify reports it as public.
//
// `id` is the Spotify playlist ID, from the playlist link on your public profile
// (open.spotify.com/playlist/<id>). Check them with  node scripts/spotify-playlists.mjs
// which confirms each one exists, is public, and still has the same name.
// A playlist with an empty id is skipped until it has one.

export type MoodPlaylist = {
  /** Exact playlist name on Spotify, used to match the ID. */
  name: string;
  /** One-line description of its sound, shown under the cover. */
  sound: string;
  /** Spotify playlist ID. */
  id: string;
};

export type Mood = {
  name: string;
  /** Accent colour for the mood tab and placeholder covers. */
  color: string;
  playlists: MoodPlaylist[];
};

const p = (name: string, sound = "", id = ""): MoodPlaylist => ({ name, sound, id });

export const MOODS: Mood[] = [
  {
    name: "Emotion (Nostalgic Melancholy)",
    color: "#8b8cff",
    playlists: [
      p("Destiny", "Romantic ballads", "7m0YdX9fTun4goCuZ1WNLD"),
      p("MCP.Preset", "Melodic chill pop", "7g8ZvHgQvBIeFVPJtzrTIj"),
      p("CAF.Preset", "Country, acoustic, folk", "4k16GbBf4bB4zHtTKoGFEG"),
      p("DeadPan", "Raw sadness", "1mfKfPf0YPuwg9hnZxAZtD"),
    ],
  },
  {
    name: "hard/heat/rock",
    color: "#ff4d4d",
    playlists: [
      p("BBR.Preset", "Boom bap rap", "1SIG7AQiyaxpUI1UpTuOv0"),
      p("THR.Preset", "Trap hip-hop", "3duujWbnwWuTDGE6SHEmkF"),
      p("RageProMax", "Rage, hyper-trap", "7dPOvcvaKYeDTlij0m9ITw"),
      p("Electric Rock", "Hard rock, metal", "02Y098gpruia1Rhpouerhz"),
      p("UKD.Preset", "UK drill", "23vwZ1zOG6yPfIgW69j82M"),
    ],
  },
  {
    name: "Groove N Dance",
    color: "#ff4fa3",
    playlists: [
      p("GRP.Preset", "Groove pop", "2IooQGcNi23ER558QCYvM4"),
      p("NRG", "Pure energy", "2V9hDHNTZILKUAoLYT7qDl"),
      p("DanceRnBRap", "Dance-pop rap"),
      p("2000sClub", "2000s club hits", "1rwkmMAn7tEDDvzb7ymoTl"),
      p("GRP2.Preset", "Dance pop"),
      p("Dancehall", "Dancehall"),
    ],
  },
  {
    name: "Midnight Drive",
    color: "#b06cff",
    playlists: [
      p("RBP.Preset", "Nighttime R&B", "6nQBJv5mId20pr0zI2vUsi"),
      p("MSP.Preset", "Midnight synth pop", "4isI8Aya8ccPmCnBwD8jRg"),
      p("MSR.Preset", "Midnight-style rap", "73CnrG1FqLJ8Yua1XmuA5x"),
      p("Electronica Radio", "Indie electronic", "7oWiZPEe82vhZlILqgbdpu"),
      p("VTR.Preset", "Cloud rap", "3CC7rmI58aknssQm31bfjA"),
      p("MSB.Preset", "Midnight synth R&B", "3fFKsfyLXh3zvRkKNIQO96"),
    ],
  },
  {
    name: "FeelGood / Chill",
    color: "#ffd23f",
    playlists: [
      p("MTR.Preset", "Melodic trap rap", "5wsFjUl3GBCZF6WCGzUzXi"),
      p("BRP.Preset", "Bedroom pop"),
      p("FGP.Preset", "Feel-good pop", "2t17dp6bCeuE4Y0mcLelro"),
      p("CDP.Preset", "Chill EDM pop", "46RN2cgojEoXAXGcRXBtN6"),
      p("Golden Rock", "Classic rock", "4KFNVKFbaVymR5vaLVvhSe"),
    ],
  },
  {
    name: "ABEKANI",
    color: "#2ec4b6",
    playlists: [
      p("ABEKANI 6M", "Melodic house", "4kMpHeP7nJt4ZLfERzQDf3"),
      p("ABEKANI 2C", "Club house", "6z2jXatIdxgERusI569VGW"),
      p("ABEKANI 7L", "Lo-fi house", "0N9fgKgYgqAuxngEoNASXX"),
      p("ABEKANI 1T", "Trance, future bass", "1KBW6EoCcKvogpNnrZXddj"),
      p("ABEKANI 4H", "Hard and tech house", "5Dyf9TWf8LeE43hDVH3YQC"),
      p("ABEKANI 3I", "Ibiza and Afro house", "7ayTCBlQbcNxdx4HbhpoF5"),
      p("ABEKANI 5F", "Festival EDM", "4diKtoEQaw7QErFJ0vvEJ2"),
    ],
  },
  {
    name: "Introspect/Luxe",
    color: "#e0a050",
    playlists: [
      p("Jazz Rap", "Jazzy rap", "3GnFrwEC2G1UiDAhjLzqkx"),
      p("Luxe Rap", "Luxury rap", "68aRu5zZEQkJAY8ArmRnLv"),
      p("MDR.Preset", "Melancholic, deep rap", "2xkKBY4GziLBktYzOUJhqC"),
    ],
  },
  {
    name: "Hindi",
    color: "#ff8a3d",
    playlists: [
      p("Moody Hindi", "", "5CLCg00s2cMf12WjT2VpqR"),
      p("Bolly Dancey", "", "1c39QeDVbNtxC83wH2XvMY"),
      p("Hindi Peak"),
      p("OldyGoldy", "", "1MqP71MChvVMoDev3hslYu"),
      p("HindiHipHop"),
    ],
  },
  {
    name: "Heaven",
    color: "#8fd3ff",
    playlists: [
      p("Sleep-Lofi/Piano", "Lo-fi and piano", "6cwCL4POWvYPWI2BLtXJcZ"),
      p("NSL.Preset", "Neo soul", "487qiinTBq2CAza52FNjz4"),
      p("Dream Rock", "Floating indie rock", "4soWDHLwdmua5zbNaY4gLO"),
      p("soul 💙", "", "7b2SlbxmT38cUeq7B4vwkj"),
    ],
  },
];

/**
 * Your all-time five, picked by hand. Spotify artist IDs; names are the
 * fallback shown when Spotify is unreachable.
 */
export const ALL_TIME_FIVE: { name: string; id: string }[] = [
  { name: "Drake", id: "3TVXtAsR1Inumwj472S9r4" },
  { name: "Daniel Caesar", id: "20wkVLutqVOYrc0kxFs7rA" },
  { name: "Don Toliver", id: "4Gso3d4CscCijv0lmajZWs" },
  { name: "J. Cole", id: "6l3HvQ5sa6mXTsMTB19rO5" },
  { name: "Travis Scott", id: "0Y5tJX1MQlPlqiwlOH1tJY" },
];

/** Your public Spotify profile. */
export const SPOTIFY_PROFILE_URL = "https://open.spotify.com/user/4az49t3m8921mxycza415f5t7";
