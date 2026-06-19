# LyricsLens — Musicathon 2026 edition

**Demo:** https://lyricslens-musicathon.netlify.app
**One-liner:** Discover which brands live in song lyrics — and how much they really weigh, by cross-referencing brand mentions (Musixmatch) with each track's real-world performance (Songstats).

## What it does
Search a brand (Gucci, Ferrari, Nike…) and discover the songs that name it in their lyrics, with the exact line and — thanks to time-synced lyrics — the precise timestamp of the mention. Then the **Brand Power Index** flips the question: not "how many tracks mention a brand" but "how much they actually weigh" in Spotify streams, TikTok creates and Shazams, distilled into a single 0–100 score.

## APIs used
- **Musixmatch (core):** `track.search` with `q_lyrics` (search inside lyrics), `track.subtitle` / `track.lyrics` (verse + timestamp from time-synced lyrics, Scale plan), `artist.search` (artist-identity resolution via `artist_id`), `track.get` (ISRC).
- **Songstats (impact):** `tracks/stats` via ISRC — streams, TikTok creates, Shazams, playlists. The bridge that turns mentions into measurable value.
- **Spotify + Deezer:** player and cover art (Deezer as a free fallback, 30s previews).

## Rules compliance
- **No persistent storage** of Musixmatch content: only ephemeral in-session, in-memory cache (cleared on every cold start). No database.
- **Demo only**, non-commercial.
- Musixmatch and Songstats attribution visible in the UI.

## Stack
Single-page frontend + one Netlify Function as a proxy (keys never exposed). Zero npm dependencies. Deployed on Netlify.

## Env vars
- `MUSIXMATCH_API_KEY` (required — contest Scale key)
- `SONGSTATS_API_KEY` (impact layer)
- `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` (optional — player, artist photos and album covers)

## Verify
`/api/health` → `{"version":"musicathon-5.6","musixmatch":true,"spotify":true,"songstats":true}`
