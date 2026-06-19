# LyricsLens — Musicathon 2026 edition

**One-liner:** Scopri quali brand vivono nei testi della musica — e quanto pesano davvero, incrociando le citazioni (Musixmatch) con le performance reali dei brani (Songstats).

## Cosa fa
Cerchi un brand (Gucci, Ferrari, Nike…) e scopri le canzoni che lo citano nei testi, con il verso esatto e — grazie ai synced lyrics — il **minuto preciso** della citazione. Poi il **Brand Power Index** ribalta la domanda: non "quanti brani citano un brand" ma "quanto valgono davvero" in stream Spotify, creazioni TikTok e Shazam.

## API utilizzate
- **Musixmatch (core):** `track.search` con `q_lyrics` (ricerca nei testi), `track.subtitle`/`track.lyrics` (verso + minutaggio dai synced lyrics, piano Scale), `artist.search` (risoluzione identità artista via `artist_id`), `track.get` (ISRC).
- **Songstats (impact):** `tracks/stats` via ISRC — stream, TikTok creates, Shazam, playlist. È il ponte che trasforma le citazioni in valore misurabile.
- **Spotify + Deezer:** player e cover (Deezer come fallback gratuito, preview 30s).

## Conformità al regolamento
- **Nessuno storage persistente** del contenuto Musixmatch: solo cache effimera in-memory di sessione (svuotata a ogni cold start). Nessun database.
- **Demo only**, non commerciale.
- Attribution Musixmatch e Songstats visibili nell'interfaccia.

## Stack
Single-page frontend + una Netlify Function come proxy (chiavi mai esposte). Zero dipendenze npm. Deploy su Netlify.

## Env vars
- `MUSIXMATCH_API_KEY` (richiesta — chiave Scale del contest)
- `SONGSTATS_API_KEY` (impact layer)
- `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` (opzionali, player)

## Verifica
`/api/health` → `{"version":"musicathon-1.0","musixmatch":true,"spotify":true,"songstats":true}`
