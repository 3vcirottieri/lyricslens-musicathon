// LyricsLens — Musicathon 2026 edition
// Musixmatch (core) + Songstats (impact layer). NESSUNO storage persistente (regola contest).
// Env vars: MUSIXMATCH_API_KEY (richiesta), SONGSTATS_API_KEY (impact), SPOTIFY_CLIENT_ID/SECRET (opzionali)
//
// Endpoints:
//   /api/search?q=&lang=&page=&page_size=        ricerca brani per keyword nei testi
//   /api/topbrands?lang=                          classifica brand per n. brani
//   /api/artist?name=&lang=                       profilo brand di un artista
//   /api/verse?track_id=&q=                       riga col brand + timing (synced lyrics, piano Scale)
//   /api/lyrics?track_id=                         porzione testo disponibile + copyright
//   /api/spotify?artist=&track=                   id/cover per player (Spotify→Deezer)
//   /api/artistinfo?name=                         immagine/follower artista da Spotify
//   /api/impact?track_id=&brand=                  [Songstats] performance del brano che cita il brand
//   /api/brandpower?brand=&lang=                  [Songstats] "peso" reale di un brand (stream pesati)

const APP_VERSION = "musicathon-5.6";
const MXM_BASE = "https://api.musixmatch.com/ws/1.1";
const API_KEY = process.env.MUSIXMATCH_API_KEY || "";
const SP_ID = process.env.SPOTIFY_CLIENT_ID || "";
const SP_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
const SONGSTATS_KEY = process.env.SONGSTATS_API_KEY || "";
const SONGSTATS_BASE = "https://api.songstats.com/enterprise/v1";

const BRAND_DOMAINS = { "Gucci":"gucci.com", "Prada":"prada.com", "Balenciaga":"balenciaga.com", "Versace":"versace.com", "Armani":"armani.com", "Chanel":"chanel.com", "Dior":"dior.com", "Fendi":"fendi.com", "Moncler":"moncler.com", "Louis Vuitton":"louisvuitton.com", "Burberry":"burberry.com", "Givenchy":"givenchy.com", "Balmain":"balmain.com", "Saint Laurent":"ysl.com", "Bottega Veneta":"bottegaveneta.com", "Valentino":"valentino.com", "Dolce & Gabbana":"dolcegabbana.com", "Hermes":"hermes.com", "Celine":"celine.com", "Off-White":"off---white.com", "Amiri":"amiri.com", "Vetements":"vetementswebsite.com", "Marni":"marni.com", "Lanvin":"lanvin.com", "Loewe":"loewe.com", "Kenzo":"kenzo.com", "Moschino":"moschino.com", "Etro":"etro.com", "Missoni":"missoni.com", "Ferragamo":"ferragamo.com", "Tom Ford":"tomford.com", "Rick Owens":"rickowens.eu", "Maison Margiela":"maisonmargiela.com", "Stone Island":"stoneisland.com", "Palm Angels":"palmangels.com", "Acne Studios":"acnestudios.com", "Comme des Garcons":"comme-des-garcons.com", "Issey Miyake":"isseymiyake.com", "Y-3":"y-3.com", "Ralph Lauren":"ralphlauren.com", "Tommy Hilfiger":"tommy.com", "Calvin Klein":"calvinklein.com", "Lacoste":"lacoste.com", "Hugo Boss":"hugoboss.com", "Diesel":"diesel.com", "Philipp Plein":"philipp-plein.com", "Roberto Cavalli":"robertocavalli.com", "Brunello Cucinelli":"brunellocucinelli.com", "Loro Piana":"loropiana.com", "Canada Goose":"canadagoose.com", "Off White":"off---white.com", "Goyard":"goyard.com", "Berluti":"berluti.com", "Zegna":"zegna.com", "Iceberg":"iceberg.com", "Nike":"nike.com", "Adidas":"adidas.com", "Supreme":"supremenewyork.com", "Bape":"bape.com", "Stussy":"stussy.com", "Palace":"palaceskateboards.com", "Yeezy":"yeezy.com", "Jordan":"nike.com", "New Balance":"newbalance.com", "Puma":"puma.com", "Vans":"vans.com", "Converse":"converse.com", "Reebok":"reebok.com", "Corteiz":"corteiz.com", "Trapstar":"trapstarlondon.com", "Represent":"representclo.com", "Carhartt":"carhartt.com", "The North Face":"thenorthface.com", "Patagonia":"patagonia.com", "Champion":"champion.com", "Fila":"fila.com", "Kappa":"kappa.com", "Ellesse":"ellesse.com", "Asics":"asics.com", "Salomon":"salomon.com", "Timberland":"timberland.com", "Dr Martens":"drmartens.com", "Crocs":"crocs.com", "Ugg":"ugg.com", "Golden Goose":"goldengoose.com", "Air Force":"nike.com", "A Bathing Ape":"bape.com", "Anti Social Social Club":"antisocialsocialclub.com", "Fear of God":"fearofgod.com", "Essentials":"fearofgod.com", "Chrome Hearts":"chromehearts.com", "Kith":"kith.com", "Aime Leon Dore":"aimeleondore.com", "CP Company":"cpcompany.com", "Rolex":"rolex.com", "Cartier":"cartier.com", "Audemars Piguet":"audemarspiguet.com", "Patek Philippe":"patek.com", "Hublot":"hublot.com", "Richard Mille":"richardmille.com", "Tiffany":"tiffany.com", "Van Cleef & Arpels":"vancleefarpels.com", "Bulgari":"bulgari.com", "Omega":"omegawatches.com", "Tag Heuer":"tagheuer.com", "Breitling":"breitling.com", "Jacob & Co":"jacobandco.com", "Chopard":"chopard.com", "Piaget":"piaget.com", "Vacheron Constantin":"vacheron-constantin.com", "IWC":"iwc.com", "Panerai":"panerai.com", "Franck Muller":"franckmuller.com", "Tudor":"tudorwatch.com", "Swatch":"swatch.com", "Casio":"casio.com", "G-Shock":"gshock.com", "Seiko":"seikowatches.com", "Citizen":"citizenwatch.com", "Graff":"graff.com", "Harry Winston":"harrywinston.com", "Messika":"messika.com", "De Beers":"debeers.com", "Pomellato":"pomellato.com", "Ferrari":"ferrari.com", "Lamborghini":"lamborghini.com", "Porsche":"porsche.com", "Mercedes":"mercedes-benz.com", "Maserati":"maserati.com", "Bentley":"bentleymotors.com", "Rolls-Royce":"rolls-roycemotorcars.com", "Bugatti":"bugatti.com", "Aston Martin":"astonmartin.com", "Range Rover":"landrover.com", "BMW":"bmw.com", "Audi":"audi.com", "McLaren":"mclaren.com", "Cadillac":"cadillac.com", "Tesla":"tesla.com", "Jaguar":"jaguar.com", "Land Rover":"landrover.com", "Dodge":"dodge.com", "Lexus":"lexus.com", "Cullinan":"rolls-roycemotorcars.com", "Wraith":"rolls-roycemotorcars.com", "Urus":"lamborghini.com", "Panamera":"porsche.com", "Maybach":"mercedes-benz.com", "Corvette":"chevrolet.com", "Mustang":"ford.com", "Pagani":"pagani.com", "Koenigsegg":"koenigsegg.com", "Alfa Romeo":"alfaromeo.com", "Fiat":"fiat.com", "Jeep":"jeep.com", "Hummer":"gmc.com", "Cybertruck":"tesla.com", "Chevrolet":"chevrolet.com", "Hennessy":"hennessy.com", "Dom Perignon":"domperignon.com", "Cristal":"champagne-louis-roederer.com", "Moet":"moet.com", "Ace of Spades":"armandebrignac.com", "Don Julio":"donjulio.com", "Patron":"patrontequila.com", "Clase Azul":"claseazul.com", "Casamigos":"casamigos.com", "Belaire":"luc-belaire.com", "Veuve Clicquot":"veuveclicquot.com", "Remy Martin":"remymartin.com", "Ciroc":"ciroc.com", "DUssE":"dusse.com", "Grey Goose":"greygoose.com", "Hpnotiq":"hpnotiq.com", "Jameson":"jamesonwhiskey.com", "Macallan":"themacallan.com", "Johnnie Walker":"johnniewalker.com", "Belvedere":"belvederevodka.com", "Bacardi":"bacardi.com", "Hibiki":"house.suntory.com", "1942":"donjulio.com", "Avion":"avion.com", "Tequila":"casamigos.com", "Apple":"apple.com", "Beats":"beatsbydre.com", "GoPro":"gopro.com", "PlayStation":"playstation.com", "Bose":"bose.com", "iPhone":"apple.com", "Samsung":"samsung.com", "Bitcoin":"bitcoin.org", "Rimowa":"rimowa.com", "Telfar":"telfar.net", "Birkin":"hermes.com", "Kelly":"hermes.com", "Yacht":"ferretti-yachts.com", "Riva":"riva-yacht.com" };
const BRANDS = Object.keys(BRAND_DOMAINS);
const SCAN_BRANDS = ["Gucci", "Prada", "Balenciaga", "Versace", "Louis Vuitton", "Dior", "Fendi", "Chanel", "Off-White", "Amiri", "Nike", "Adidas", "Supreme", "Bape", "Jordan", "Trapstar", "Corteiz", "Stone Island", "Rolex", "Cartier", "Audemars Piguet", "Patek Philippe", "Richard Mille", "Hublot", "Tiffany", "Ferrari", "Lamborghini", "Porsche", "Mercedes", "Maserati", "Bentley", "Rolls-Royce", "Maybach", "Range Rover", "Hennessy", "Ace of Spades", "Don Julio", "Casamigos"]; // sottoinsieme per scansione per-artista (performance)
const brandSlug = (b) => b.toLowerCase().replace(/\s+/g, "-");
const brandLogo = (b) => BRAND_DOMAINS[b] ? `https://logo.clearbit.com/${BRAND_DOMAINS[b]}?size=128` : null;
const brandLogoRemote = (b) => BRAND_DOMAINS[b] ? `https://www.google.com/s2/favicons?domain=${BRAND_DOMAINS[b]}&sz=64` : null;

const cache = new Map();

// ---------- Musicathon edition: NESSUNO storage persistente ----------
// Il regolamento vieta lo storage persistente del contenuto Musixmatch.
// Qui teniamo solo una cache effimera in-memory (svuotata a ogni cold start),
// usata per non martellare le API durante la stessa sessione. Niente database.
const sbOn = () => false;                 // storage persistente disattivato
const sbTry = () => {};                    // no-op
async function sb() { return null; }        // stub: i rami che lo userebbero sono già esclusi da sbOn()===false
async function indexMentions() { /* no-op: niente persistenza nel contest */ }
async function enrichCovers(tracks) { return tracks; } // niente cover learning persistente
// Arricchisce lato server le cover (+preview) dei primi n brani che ne sono privi.
// Stessa catena affidabile di Brand Power: iTunes (CORS-safe) → Deezer → Spotify.
// Limitato a pochi brani per non appesantire la risposta né rischiare rate-limit.
async function enrichTopCovers(tracks, n) {
  const targets = (tracks || []).filter((t) => !t.cover).slice(0, n || 6);
  await Promise.all(targets.map(async (t) => {
    try {
      const it = await itunesFind(t.artist, t.name);
      if (it) { if (it.cover) t.cover = it.cover; if (!t.preview && it.preview) t.preview = it.preview; }
    } catch (e) {}
    if (!t.cover) {
      try {
        const d = await deezerFind(t.artist, t.name);
        if (d) { if (d.cover) t.cover = d.cover; if (!t.preview && d.preview) t.preview = d.preview; }
      } catch (e) {}
    }
    if (!t.cover && SP_ID && SP_SECRET) {
      try {
        const j = await spSearch(`track:${t.name} artist:${t.artist}`, "track");
        const sp = j && j.tracks && j.tracks.items && j.tracks.items[0];
        const img = sp && sp.album && sp.album.images && (sp.album.images[1] || sp.album.images[0]);
        if (img && img.url) t.cover = img.url;
        if (!t.preview && sp && sp.preview_url) t.preview = sp.preview_url;
      } catch (e) {}
    }
  }));
  return tracks;
}

const splitCredits = (credit) => [...new Set(
  String(credit||"").split(/\s+feat\.?\s+|\s+ft\.?\s+|\s*,\s*|\s+&\s+|\s+x\s+/i)
    .map((x)=>x.trim()).filter((x)=>x.length>1)
)];
// ---------------------------------------------------------------------
const TTL_SHORT = 30 * 60 * 1000;       // 30min (cache effimera di sessione)
const TTL_LONG = 60 * 60 * 1000;        // 1h
function cGet(k){ const h=cache.get(k); if(h && Date.now()<h.exp) return h.v; cache.delete(k); return null; }
function cSet(k,v,ttl){ if(cache.size>900) cache.clear(); cache.set(k,{exp:Date.now()+ttl,v}); }

async function mxmFull(path, params) {
  const qs = new URLSearchParams({ ...params, apikey: API_KEY });
  const res = await fetch(`${MXM_BASE}/${path}?${qs}`);
  if (!res.ok) throw new Error(`Musixmatch HTTP ${res.status}`);
  const json = await res.json();
  const header = json?.message?.header || {};
  if (header.status_code !== 200) { const e = new Error(`Musixmatch status ${header.status_code}`); e.code = header.status_code; throw e; }
  return { header, body: json.message.body };
}
const mxm = async (p, pr) => (await mxmFull(p, pr)).body;

// ---------- Songstats (impact layer) ----------
const songstatsOn = () => !!SONGSTATS_KEY;
async function songstats(path, params) {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${SONGSTATS_BASE}/${path}?${qs}`, {
    headers: { apikey: SONGSTATS_KEY, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Songstats ${res.status}`);
  return res.json();
}
// ISRC di un brano da Musixmatch (necessario per interrogare Songstats)
async function trackISRC(trackId) {
  const key = `isrc:${trackId}`;
  let v = cGet(key);
  if (v !== null) return v;
  try {
    const body = await mxm("track.get", { track_id: String(trackId) });
    const t = body?.track || {};
    v = t.track_isrc || (t.isrcs && t.isrcs[0]) || "";
  } catch (e) { v = ""; }
  cSet(key, v, TTL_LONG);
  return v;
}
// estrae le metriche chiave dal payload Songstats (robusto a sorgenti assenti)
const numOrNull = (x) => { const n = parseFloat(x); return Number.isFinite(n) ? Math.round(n) : null; };
function distillStats(json) {
  const stats = json?.stats || json?.data?.stats || [];
  const pick = (src) => (stats.find((s) => s.source === src) || {}).data || {};
  const sp = pick("spotify"), tk = pick("tiktok"), sh = pick("shazam"), yt = pick("youtube");
  return {
    spotify_streams: numOrNull(sp.streams_total ?? sp.plays_total),
    spotify_popularity: numOrNull(sp.popularity_current),
    spotify_playlists: numOrNull(sp.playlists_total),
    tiktok_creates: numOrNull(tk.videos_total ?? tk.creates_total),
    shazams: numOrNull(sh.shazams_total),
    youtube_views: numOrNull(yt.views_total),
  };
}
// ----------------------------------------------

function mapTrack(t) {
  return {
    track_id: t.track_id, name: t.track_name, artist: t.artist_name, artist_id: t.artist_id || null,
    rating: t.track_rating, favourites: t.num_favourite, explicit: t.explicit === 1,
    year: parseInt((t.first_release_date || "").slice(0, 4), 10) || null,
    isrc: t.track_isrc || null,
    mxm_url: t.track_share_url,
    cover: t.album_coverart_350x350 || t.album_coverart_100x100 || null,
    spotify_search: `https://open.spotify.com/search/${encodeURIComponent(t.artist_name + " " + t.track_name)}`,
  };
}

// ---------- Spotify ----------
let spToken = { value: null, exp: 0 };
async function spotifyToken() {
  if (spToken.value && Date.now() < spToken.exp - 30000) return spToken.value;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(SP_ID + ":" + SP_SECRET).toString("base64") },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`Spotify auth ${res.status}`);
  const j = await res.json();
  spToken = { value: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return spToken.value;
}
const norm = (x) => String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
async function resolveArtist(name) {
  const key = "aid:" + norm(name);
  let v = cGet(key);
  if (v) return v;
  try {
    const body = await mxm("artist.search", { q_artist: name, page_size: "5", page: "1" });
    const list = (body.artist_list || []).map((x) => x.artist);
    const nq = norm(name);
    const hit = list.find((a) => norm(a.artist_name) === nq)
            || list.find((a) => { const na = norm(a.artist_name); return na.includes(nq) || nq.includes(na); });
    v = hit ? { id: hit.artist_id, name: hit.artist_name } : { id: null, name };
  } catch (e) { v = { id: null, name }; }
  cSet(key, v, TTL_LONG);
  return v;
}

// MusicBrainz + Cover Art Archive: database aperto, ottimo per brani indie/underground
async function musicbrainzFind(artist, track) {
  const q = `recording:"${track}" AND artist:"${artist}"`;
  const res = await fetch("https://musicbrainz.org/ws/2/recording?fmt=json&limit=3&query=" + encodeURIComponent(q),
    { headers: { "User-Agent": "LyricsLens/1.0 (musicathon demo)" } });
  if (!res.ok) throw new Error(`MusicBrainz ${res.status}`);
  const j = await res.json();
  const rec = (j.recordings || [])[0];
  if (!rec) return null;
  // prova la cover dalla prima release associata
  const rel = (rec.releases || [])[0];
  let cover = null;
  if (rel && rel.id) cover = `https://coverartarchive.org/release/${rel.id}/front-250`;
  return { id: rec.id, cover, preview: null, url: null,
    artist: (rec["artist-credit"] && rec["artist-credit"][0] && rec["artist-credit"][0].name) || artist,
    name: rec.title || track };
}

// iTunes Search API: cover HD + preview 30s, gratis, senza chiave, affidabilissima da server
async function itunesFind(artist, track) {
  const reqTokens = norm(artist).split(" ").filter((w) => w.length > 2);
  const url = "https://itunes.apple.com/search?media=music&entity=song&limit=8&term=" + encodeURIComponent(`${artist} ${track}`);
  const res = await fetch(url, { headers: { "User-Agent": "LyricsLens/1.0" } });
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const j = await res.json();
  const list = j.results || [];
  const match = list.find((d) => {
    const g = norm(d.artistName || "");
    return reqTokens.length === 0 || reqTokens.some((w) => g.includes(w));
  }) || list[0];
  if (!match) return null;
  // artwork: iTunes dà 100x100, lo portiamo a 300x300 cambiando l'URL
  const cover = (match.artworkUrl100 || match.artworkUrl60 || "").replace(/\/\d+x\d+bb\./, "/300x300bb.");
  return { id: String(match.trackId || ""), cover: cover || null,
    preview: match.previewUrl || null, url: match.trackViewUrl || null,
    artist: match.artistName || artist, name: match.trackName || track };
}

// Deezer: cover + preview 30s, gratis e senza chiave
async function deezerFind(artist, track) {
  const reqTokens = norm(artist).split(" ").filter((w) => w.length > 2);
  const matchArtist = (d) => {
    const g = norm((d.artist && d.artist.name) || "");
    return reqTokens.length === 0 || reqTokens.some((w) => g.includes(w));
  };
  const tryQuery = async (q) => {
    const res = await fetch("https://api.deezer.com/search?limit=5&q=" + encodeURIComponent(q), { headers: { "User-Agent": "LyricsLens/1.0" } });
    if (!res.ok) throw new Error(`Deezer ${res.status}`);
    const j = await res.json();
    return (j.data || []).find(matchArtist) || (j.data || [])[0] || null;
  };
  let item = null;
  try { item = await tryQuery(`artist:"${artist}" track:"${track}"`); } catch (e) {}
  if (!item) { try { item = await tryQuery(`${artist} ${track}`); } catch (e) {} }
  return item ? { id: String(item.id),
    cover: (item.album && (item.album.cover_medium || item.album.cover_big || item.album.cover)) || null,
    preview: item.preview || null, url: item.link || null,
    artist: item.artist ? item.artist.name : artist, name: item.title } : null;
}

// Deezer: artista (foto + nb_fan) gratis e senza chiave (fallback quando Spotify non c'è)
async function deezerArtist(name) {
  try {
    const res = await fetch("https://api.deezer.com/search/artist?limit=5&q=" + encodeURIComponent(name), { headers: { "User-Agent": "LyricsLens/1.0" } });
    if (!res.ok) return null;
    const j = await res.json();
    const list = j.data || [];
    const nq = norm(name);
    const exact = list.find((a) => norm(a.name) === nq);
    const part = list.find((a) => { const na = norm(a.name); return na.includes(nq) || nq.includes(na); });
    const pick = exact || part || list[0];
    if (!pick) return null;
    return { image: pick.picture_medium || pick.picture_big || pick.picture_xl || pick.picture || null,
             fans: pick.nb_fan || 0 };
  } catch (e) { return null; }
}
async function deezerArtistImg(name) { const d = await deezerArtist(name); return d ? d.image : null; }

// rilevanza per la disambiguazione artista: bonus in base a quanto bene il nome combacia con la query
function nameMatchBonus(nq, na) {
  if (!nq || !na) return 0;
  if (na === nq) return 40;                                          // match esatto
  if (na.startsWith(nq)) return 25;                                  // inizia con la query ("sfera" → "sfera ebbasta")
  if (na.split(/\s+/).some((w) => w.startsWith(nq))) return 15;      // una parola inizia con la query
  if (na.includes(nq)) return 5;                                     // contiene la query
  return 0;
}
// fan/follower (scala log) → 0..100, per confrontare popolarità tra fonti diverse
const popFromFans = (f) => f > 0 ? Math.min(100, Math.round(Math.log10(f + 1) * 14)) : 0;
// ordina i candidati per popolarità reale + bonus di match sul nome (come fa Spotify)
function rankArtistCandidates(q, list) {
  const nq = norm(q);
  list.forEach((a) => { a._score = (a.pop || 0) + nameMatchBonus(nq, norm(a.name)); });
  list.sort((a, b) => b._score - a._score);
  list.forEach((a) => { delete a._score; });
  return list;
}

async function spSearch(q, type, limit) {
  const token = await spotifyToken();
  const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=${type}&limit=${limit||1}&market=IT`,
    { headers: { Authorization: "Bearer " + token } });
  if (!res.ok) throw new Error(`Spotify search ${res.status}`);
  return res.json();
}

// ---------- demo ----------
const DEMO_TRACKS = [
  { track_id: 1, name: "Rockstar", artist: "Sfera Ebbasta", rating: 92, favourites: 18400, snippet: "Gucci sopra la mia pelle, brilla come stelle" },
  { track_id: 2, name: "Cupido", artist: "Sfera Ebbasta feat. Quavo", rating: 88, favourites: 12100, snippet: "Lei vuole solo Gucci, non le basta mai" },
  { track_id: 3, name: "Veleno 7", artist: "Gemitaiz & MadMan", rating: 85, favourites: 9800, snippet: "Tuta Gucci nera come la notte che mi porto dentro" },
  { track_id: 4, name: "Fashion Week", artist: "Demo Artist", rating: 80, favourites: 5400, snippet: "Sfilo per la via come fosse Gucci fashion week" },
  { track_id: 5, name: "Milano Demo", artist: "Trap Demo", rating: 74, favourites: 3100, snippet: "Gucci belt stretta forte, non mi lascia mai" },
];
const demoTrack = (t) => ({ ...t, explicit: true, cover: null, mxm_url: null,
  spotify_search: `https://open.spotify.com/search/${encodeURIComponent(t.artist + " " + t.name)}` });
function demoSearch(q){
  const kw=q.charAt(0).toUpperCase()+q.slice(1);
  return { demo:true, query:q, total:DEMO_TRACKS.length,
    tracks: DEMO_TRACKS.map(t=>({...demoTrack(t), snippet:t.snippet.replace(/Gucci/gi,kw)})) };
}

// ---------- handler ----------
exports.handler = async (event) => {
  const headers = { "Content-Type":"application/json; charset=utf-8", "Access-Control-Allow-Origin":"*", "Cache-Control":"public, max-age=300" };
  const action = (event.path || "").split("/").pop();
  const p = event.queryStringParameters || {};
  const ok = (obj) => ({ statusCode: 200, headers, body: JSON.stringify(obj) });
  const bad = (msg, code=400) => ({ statusCode: code, headers, body: JSON.stringify({ error: msg }) });

  try {
    // ---------- health (diagnostica versione/servizi) ----------
    if (action === "health") {
      return ok({ version: APP_VERSION, musixmatch: !!API_KEY, spotify: !!(SP_ID && SP_SECRET), songstats: songstatsOn() });
    }

    // ---------- search ----------
    if (action === "search") {
      const q = (p.q || "").trim();
      if (!q) return bad("Missing query parameter");
      if (!API_KEY) return ok(demoSearch(q));
      const lang = p.lang || "it";
      const page = Math.max(1, parseInt(p.page || "1", 10));
      const pageSize = Math.min(50, Math.max(5, parseInt(p.page_size || "20", 10)));
      const key = `s3:${q.toLowerCase()}:${lang}:${page}:${pageSize}`;
      let payload = cGet(key);
      // cache persistente (solo metadati): sopravvive ai riavvii delle function
      if (!payload && sbOn()) {
        try {
          const hit = await sb("GET", `search_cache?cache_key=eq.${encodeURIComponent(key)}&select=payload,updated_at`);
          if (hit && hit[0] && Date.now() - new Date(hit[0].updated_at).getTime() < TTL_SHORT) payload = hit[0].payload;
        } catch (e) { console.error("[index]", e.message); }
      }
      if (!payload) {
        const params = { q_lyrics: q, f_has_lyrics: "1", s_track_rating: "desc", page: String(page), page_size: String(pageSize) };
        if (lang !== "all") params.f_lyrics_language = lang;
        const { header, body } = await mxmFull("track.search", params);
        payload = { demo:false, query:q, available: header.available || 0,
          tracks: (body.track_list || []).map(({track:t}) => mapTrack(t)) };
        cSet(key, payload, TTL_SHORT);
        // alimenta l'indice: ogni ricerca rende il sistema più ricco
        sbTry((async()=>{ if(sbOn()){
          await indexMentions(payload.tracks, q.toLowerCase(), lang);
          await sb("POST", "search_cache?on_conflict=cache_key", [{ cache_key:key, payload, updated_at:new Date().toISOString() }], "resolution=merge-duplicates,return=minimal");
        }})());
      } else cSet(key, payload, TTL_SHORT);
      await enrichTopCovers(payload.tracks, 6);   // primi 6 con cover affidabili (resto: lazy-load frontend)
      return ok(payload);
    }

    // ---------- topbrands ----------
    if (action === "topbrands") {
      const lang = p.lang || "it";
      if (!API_KEY) {
        // ranking dimostrativo realistico (brand più citati nel rap, conteggi di esempio)
        const TOP = [["Gucci",1247],["Versace",1089],["Rolex",982],["Louis Vuitton",934],["Prada",871],
          ["Balenciaga",798],["Dior",742],["Ferrari",689],["Nike",671],["Lamborghini",612],
          ["Fendi",558],["Chanel",521],["Off-White",487],["Amiri",443],["Audemars Piguet",419],
          ["Cartier",398],["Maserati",376],["Moncler",352],["Supreme",331],["Mercedes",318],
          ["Givenchy",294],["Burberry",276],["Rick Owens",259],["Patek Philippe",241],["Bentley",228],
          ["Hermès",214],["Stone Island",198],["Bottega Veneta",183],["Porsche",171],["Yves Saint Laurent",159],
          ["Richard Mille",147],["Lacoste",134],["Vivienne Westwood",122],["Hublot",111],["Margiela",98]];
        return ok({ demo:true, brands: TOP.map(([b,c])=>({brand:b,count:c,logo:brandLogo(b),logo2:brandLogoRemote(b)})) });
      }
      const key = `tb:${lang}`;
      let payload = cGet(key);
      // snapshot di oggi già nel DB? usalo (persistente tra riavvii)
      if (!payload && sbOn()) {
        try {
          const today = new Date().toISOString().slice(0,10);
          const rows = await sb("GET", `brand_stats?lang=eq.${encodeURIComponent(lang)}&captured_on=eq.${today}&select=brand,available`);
          if (rows && rows.length >= BRANDS.length) {
            const byBrand = Object.fromEntries(rows.map(r=>[r.brand,r.available]));
            payload = { demo:false, brands: BRANDS.map(b=>({brand:b,count:byBrand[b]||0,logo:brandLogo(b),logo2:brandLogoRemote(b)})).sort((a,b)=>b.count-a.count) };
            cSet(key, payload, TTL_LONG);
          }
        } catch (e) { console.error("[index]", e.message); }
      }
      if (!payload) {
        const out = [];
        for (const brand of SCAN_BRANDS) {
          try {
            const params = { q_lyrics: brand, f_has_lyrics: "1", page_size: "1", page: "1" };
            if (lang !== "all") params.f_lyrics_language = lang;
            const { header } = await mxmFull("track.search", params);
            out.push({ brand, count: header.available || 0, logo: brandLogo(brand), logo2: brandLogoRemote(brand) });
          } catch (e) { out.push({ brand, count: 0, logo: brandLogo(brand), logo2: brandLogoRemote(brand) }); }
        }
        out.sort((a,b)=>b.count-a.count);
        payload = { demo:false, brands: out };
        cSet(key, payload, TTL_LONG);
        // snapshot giornaliero → storico per i trend
        sbTry((async()=>{ if(sbOn()){
          await sb("POST", "brand_stats?on_conflict=brand,lang,captured_on", out.map(o=>({brand:o.brand,lang,available:o.count})), "resolution=merge-duplicates,return=minimal");
        }})());
      }
      return ok(payload);
    }

    // ---------- artist (profilo brand) ----------
    if (action === "artist") {
      const name = (p.name || "").trim();
      if (!name) return bad("Missing name parameter");
      const lang = p.lang || "it";
      if (!API_KEY) {
        return ok({ demo:true, artist:name, brands:[
          { brand:"Gucci", count:14, tracks: DEMO_TRACKS.slice(0,2).map(demoTrack) },
          { brand:"Rolex", count:9, tracks: DEMO_TRACKS.slice(2,4).map(demoTrack) },
          { brand:"Ferrari", count:5, tracks: DEMO_TRACKS.slice(4,5).map(demoTrack) },
        ]});
      }
      let aid = p.aid ? parseInt(p.aid, 10) || null : null;
      let canonical = name, approx = false;
      if (!aid) {
        const r = await resolveArtist(name);
        aid = r.id; canonical = r.name || name; approx = !aid;
      }
      const key = `ar2:${aid || norm(name)}:${lang}`;
      let payload = cGet(key);
      if (!payload) {
        // nel profilo artista NON filtriamo per lingua: vogliamo tutti i brani dell'artista
        // che citano il brand, a prescindere dalla lingua del testo.
        const fetchBrands = async (useArtistId) => {
          const res = [];
          for (const brand of SCAN_BRANDS) {
            try {
              const params = { q_lyrics: brand, f_has_lyrics: "1", s_track_rating: "desc", page_size: "10", page: "1" };
              if (useArtistId && aid) params.f_artist_id = String(aid); else params.q_artist = name;
              const { header, body } = await mxmFull("track.search", params);
              const count = header.available || 0;
              if (count > 0) res.push({ brand, count, tracks: (body.track_list||[]).map(({track:t})=>mapTrack(t)) });
            } catch (e) { /* brand senza risultati */ }
          }
          return res;
        };
        let out = await fetchBrands(true);
        // fallback: se con l'artist_id non troviamo nulla, riprova con la ricerca per nome
        if (!out.length && aid) out = await fetchBrands(false);
        out.sort((a,b)=>b.count-a.count);
        payload = { demo:false, artist: canonical, artist_id: aid, approx, brands: out };
        cSet(key, payload, TTL_LONG);
      }
      // arricchimento cover con budget complessivo (i primi gruppi visibili); il resto: lazy-load frontend
      let covBudget = 8;
      for (const g of payload.brands) {
        if (covBudget <= 0) break;
        const n = Math.min(3, covBudget);
        await enrichTopCovers(g.tracks, n);
        covBudget -= n;
      }
      return ok(payload);
    }

    // ---------- artistsearch (disambiguazione: lista candidati) ----------
    if (action === "artistsearch") {
      const q = (p.q || p.name || "").trim();
      if (!q) return bad("Query is required");
      if (!API_KEY) {
        // demo: simula candidati con immagini per testare la UI di disambiguazione
        const nq = norm(q);
        const IMG="https://i.scdn.co/image/";
        const demoDb = {
          "versace": [
            { id: 1001, name:"Versace", rating:42, country:"US", image:null },
            { id: 1002, name:"Migos", rating:88, country:"US", image:IMG+"ab6761610000e5eb6aa8f6c8c9c8c8c8c8c8c8c8" },
            { id: 1003, name:"Bruno Mars", rating:95, country:"US", image:IMG+"ab6761610000e5ebd1c4d4f4f4f4f4f4f4f4f4f4" },
          ],
          "drake": [ { id: 2001, name:"Drake", rating:99, country:"CA", image:null } ],
          "sfera": [
            { id: 3001, name:"Sfera Ebbasta", rating:90, country:"IT", image:null },
            { id: 3002, name:"Sfera", rating:30, country:"US", image:null },
          ],
          "aris": [
            { id: 4001, name:"Aris", rating:55, country:"US", image:null },
            { id: 4002, name:"Aris B", rating:40, country:"GR", image:null },
            { id: 4003, name:"DJ Aris", rating:48, country:"GR", image:null },
            { id: 4004, name:"Aris Marquez", rating:35, country:"PH", image:null },
            { id: 4005, name:"Aristofanis", rating:30, country:"GR", image:null },
            { id: 4006, name:"Aris Langer", rating:28, country:"DE", image:null },
            { id: 4007, name:"Aristo", rating:42, country:"US", image:null },
            { id: 4008, name:"Aris Kindt", rating:25, country:"NL", image:null },
            { id: 4009, name:"Aris San", rating:50, country:"IL", image:null },
          ],
        };
        const cands = demoDb[nq] || (nq.length>1 ? [{ id: 9001, name: q.charAt(0).toUpperCase()+q.slice(1), rating:50, country:"", image:null }] : []);
        // senza rete (demo) la popolarità = rating Musixmatch; applica lo stesso ranking del live
        cands.forEach((c) => { c.pop = c.rating || 0; });
        rankArtistCandidates(q, cands);
        return ok({ demo:true, candidates: cands });
      }
      const key = "asearch:" + norm(q);
      let payload = cGet(key);
      if (!payload) {
        let candidates = [];
        try {
          const body = await mxm("artist.search", { q_artist: q, page_size: "50", page: "1" });
          const seen = new Set();
          candidates = (body.artist_list || [])
            .map((x) => x.artist)
            .filter((a) => a && a.artist_name)
            .map((a) => ({ id: a.artist_id, name: a.artist_name, rating: a.artist_rating || 0,
                           country: a.artist_country || "", image: null, pop: 0 }))
            .filter((a) => { const k = a.id; if (seen.has(k)) return false; seen.add(k); return true; });
          // pre-ordina per (qualità match nome, rating) così i candidati rilevanti entrano nei primi 24 da arricchire
          const nq = norm(q);
          candidates.sort((a, b) => (nameMatchBonus(nq, norm(b.name)) - nameMatchBonus(nq, norm(a.name))) || ((b.rating || 0) - (a.rating || 0)));
          const toEnrich = candidates.slice(0, 24);
          // arricchimento: foto + POPOLARITÀ REALE.
          // UNA sola chiamata Spotify con la query (non una per candidato) → niente rate-limit 429.
          if (SP_ID && SP_SECRET) {
            try {
              const j = await spSearch(q, "artist", 50);
              const items = (j && j.artists && j.artists.items) || [];
              const spByName = {};
              items.forEach((sa) => {
                const k = norm(sa.name);
                if (!spByName[k]) spByName[k] = {
                  image: (sa.images && (sa.images[1] || sa.images[0]) || {}).url || null,
                  pop: typeof sa.popularity === "number" ? sa.popularity : 0
                };
              });
              toEnrich.forEach((a) => {
                const m = spByName[norm(a.name)];
                if (m) { if (m.image) a.image = m.image; if (m.pop) a.pop = m.pop; }
              });
            } catch (e) {}
          }
          // Deezer per chi è rimasto senza foto e/o popolarità (pochi): foto + fan → pop
          await Promise.all(toEnrich.filter((a) => !a.image || !a.pop).map(async (a) => {
            const d = await deezerArtist(a.name);
            if (d) { if (!a.image && d.image) a.image = d.image; if (!a.pop && d.fans) a.pop = popFromFans(d.fans); }
          }));
          // ultimo fallback popolarità: rating Musixmatch
          candidates.forEach((a) => { if (!a.pop) a.pop = a.rating || 0; });
          // ORDINAMENTO FINALE: popolarità reale + bonus match sul nome (→ "Sfera Ebbasta" in cima per "sfera")
          rankArtistCandidates(q, candidates);
          // DEDUP solo se la STESSA immagine finisce su 3+ candidati (chiaro match generico errato):
          // così gli omonimi reali con foto distinte la mantengono.
          const freq = {};
          candidates.forEach((a) => { if (a.image) freq[a.image] = (freq[a.image] || 0) + 1; });
          candidates.forEach((a) => { if (a.image && freq[a.image] >= 3) a.image = null; });
        } catch (e) { candidates = []; }
        payload = { candidates };
        cSet(key, payload, TTL_LONG);
      }
      return ok(payload);
    }

    // ---------- verse (riga + timing) ----------
    if (action === "verse") {
      const id = p.track_id, q = (p.q || "").trim();
      if (!id || !q) return bad("track_id and query are required");
      if (!API_KEY) {
        const t = DEMO_TRACKS.find(x=>String(x.track_id)===String(id));
        const kw = q.charAt(0).toUpperCase()+q.slice(1);
        return ok({ demo:true, verse: t? t.snippet.replace(/Gucci/gi,kw):"", contains:!!t, time:"1:24" });
      }
      const key = `v:${id}:${q.toLowerCase()}`;
      // NB: niente cache sul contenuto dei testi (lyrics caching è solo Enterprise nei piani Musixmatch)
      let payload = null;
      if (!payload) {
        let verse="", contains=false, time=null;
        const qLow = q.toLowerCase();
        // 1) synced lyrics: riga + minutaggio
        try {
          const body = await mxm("track.subtitle.get", { track_id: id });
          const raw = body?.subtitle?.subtitle_body || "";
          for (const line of raw.split("\n")) {
            const m = line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
            if (m && m[3] && m[3].toLowerCase().includes(qLow)) {
              verse = m[3].trim(); contains = true;
              time = `${parseInt(m[1],10)}:${String(Math.floor(parseFloat(m[2]))).padStart(2,"0")}`;
              break;
            }
          }
        } catch (e) { /* subtitle non nel piano o assente */ }
        // 2) porzione testo
        if (!contains) {
          try {
            const body = await mxm("track.lyrics.get", { track_id: id });
            const raw = body?.lyrics?.lyrics_body || "";
            const hit = raw.split("\n").map(l=>l.trim()).filter(l=>
              l && !l.startsWith("...") && !l.includes("*******") && !/NOT for Commercial use/i.test(l) && !/^\(\d+\)$/.test(l)
            ).find(l=>l.toLowerCase().includes(qLow));
            if (hit) { verse = hit; contains = true; }
          } catch (e) {}
        }
        // 3) fallback snippet
        if (!contains) {
          try {
            const body = await mxm("track.snippet.get", { track_id: id });
            const sn = body?.snippet?.snippet_body || "";
            if (sn && sn.toLowerCase().includes(qLow)) { verse = sn; contains = true; }
          } catch (e) {}
        }
        payload = { demo:false, verse, contains, time };
        // arricchisci l'indice col minutaggio scoperto (metadato, non testo)
        if (time) sbTry((async()=>{ if(sbOn()){
          await sb("PATCH", `mentions?track_id=eq.${encodeURIComponent(id)}&brand=eq.${encodeURIComponent(q.toLowerCase())}`, { time_tag: time }, "return=minimal");
        }})());
        // niente cache: contenuto lyrics (vedi piani Musixmatch)
      }
      return ok(payload);
    }

    // ---------- lyrics (porzione, in-app) ----------
    if (action === "lyrics") {
      const id = p.track_id;
      if (!id) return bad("track_id is required");
      if (!API_KEY) {
        const t = DEMO_TRACKS.find(x=>String(x.track_id)===String(id));
        return ok({ demo:true, body: t? (t.snippet+"\n\n[demo preview]"):"", copyright:"Demo — no copyright", pixel:null, partial:true });
      }
      // NB: niente cache sul contenuto dei testi (lyrics caching è solo Enterprise)
      let payload = null;
      if (!payload) {
        const body = await mxm("track.lyrics.get", { track_id: id });
        const ly = body?.lyrics || {};
        let text = (ly.lyrics_body || "").split("\n").filter(l =>
          !l.includes("*******") && !/NOT for Commercial use/i.test(l) && !/^\(\d+\)$/.test(l)
        ).join("\n").trim();
        payload = { demo:false, body: text, copyright: ly.lyrics_copyright || "", pixel: ly.pixel_tracking_url || null, partial:true };
      }
      return ok(payload);
    }

    // ---------- spotify track ----------
    if (action === "spotify") {
      const artist = (p.artist || "").trim(), track = (p.track || "").trim();
      if (!artist || !track) return bad("artist and track are required");
      const key = `media:${artist.toLowerCase()}|${track.toLowerCase()}`;
      let payload = cGet(key);
      if (!payload) {
        let found = null;
        // 1) iTunes: la sorgente più affidabile per cover HD + preview (gratis, senza chiave)
        try {
          const it = await itunesFind(artist, track);
          if (it && (it.cover || it.preview)) found = { available:true, source:"itunes", id:it.id, url:it.url,
            name:it.name, artist:it.artist, image:it.cover, preview:it.preview };
        } catch (e) { console.error("[itunes]", e.message); }
        // 2) Deezer come secondo tentativo
        if (!found) {
          try {
            const d = await deezerFind(artist, track);
            if (d && (d.cover || d.preview)) found = { available:true, source:"deezer", id:d.id, url:d.url,
              name:d.name, artist:d.artist, image:d.cover, preview:d.preview };
          } catch (e) { console.error("[deezer]", e.message); }
        }
        // 3) Spotify come ultimo fallback (solo se le chiavi ci sono)
        if (!found && SP_ID && SP_SECRET) {
          try {
            const j = await spSearch(`track:${track} artist:${artist}`, "track");
            const item = j?.tracks?.items?.[0];
            const reqTokens = norm(artist).split(" ").filter(w=>w.length>2);
            const gotNorm = item ? norm((item.artists||[]).map(a=>a.name).join(" ")) : "";
            if (item && (reqTokens.length===0 || reqTokens.some(w=>gotNorm.includes(w)))) {
              found = { available:true, source:"spotify", id:item.id,
                url: item.external_urls?.spotify || `https://open.spotify.com/track/${item.id}`,
                name: item.name, artist: (item.artists||[]).map(a=>a.name).join(", "),
                image: item.album?.images?.[1]?.url || item.album?.images?.[0]?.url || null,
                preview: item.preview_url || null };
            }
          } catch (e) { console.error("[spotify]", e.message); }
        }
        // 4) MusicBrainz + Cover Art Archive: ultimo tentativo per brani di nicchia
        if (!found) {
          try {
            const mb = await musicbrainzFind(artist, track);
            if (mb && mb.cover) found = { available:true, source:"musicbrainz", id:mb.id, url:mb.url,
              name:mb.name, artist:mb.artist, image:mb.cover, preview:null };
          } catch (e) { console.error("[musicbrainz]", e.message); }
        }
        payload = found || { available:false };
        cSet(key, payload, found ? TTL_LONG : 2*60*1000);
      }
      return ok(payload);
    }

    // ---------- spotify artist info ----------
    if (action === "artistinfo") {
      const name = (p.name || "").trim();
      if (!name) return bad("name is required");
      const key = `ai:${name.toLowerCase()}`;
      let payload = cGet(key);
      if (!payload) {
        let out = { available:false, name:name, image:null, followers:0, genres:[], url:null };
        // 1) Spotify (se configurato): dati ricchi + immagine
        if (SP_ID && SP_SECRET) {
          try {
            const j = await spSearch(name, "artist", 5);
            const items = (j && j.artists && j.artists.items) || [];
            const nq = norm(name);
            const a = items.find((x) => norm(x.name) === nq)
                   || items.find((x) => { const na = norm(x.name); return na.includes(nq) || nq.includes(na); })
                   || null;
            if (a) out = { available:true, name:a.name,
              image: (a.images && (a.images[1] || a.images[0]) || {}).url || null,
              followers: (a.followers && a.followers.total) || 0, genres: a.genres || [],
              url: (a.external_urls && a.external_urls.spotify) || null };
          } catch (e) {}
        }
        // 2) fallback Deezer per la FOTO (quando Spotify manca o non l'ha data) — niente chiave richiesta
        if (!out.image) {
          const img = await deezerArtistImg(name);
          if (img) { out.image = img; out.available = true; }
        }
        payload = out;
        cSet(key, payload, TTL_LONG);
      }
      return ok(payload);
    }

    // ---------- versus (2 ricerche, cache condivisa) ----------
    if (action === "versus") {
      const a = (p.a || "").trim(), b = (p.b || "").trim();
      if (!a || !b) return bad("Both brands are required (a, b)");
      const lang = p.lang || "it";
      if (!API_KEY) {
        return ok({ demo:true, lang, sides: [
          { brand:a, count:1247, topArtist:"Sfera Ebbasta", topTrack:{name:"Rockstar",artist:"Sfera Ebbasta"} },
          { brand:b, count:812,  topArtist:"Tony Effe",     topTrack:{name:"MIU MIU",artist:"Tony Effe"} },
        ]});
      }
      const key = `vs:${a.toLowerCase()}|${b.toLowerCase()}:${lang}`;
      let payload = cGet(key);
      if (!payload) {
        const side = async (q) => {
          const params = { q_lyrics: q, f_has_lyrics: "1", s_track_rating: "desc", page_size: "10", page: "1" };
          if (lang !== "all") params.f_lyrics_language = lang;
          const { header, body } = await mxmFull("track.search", params);
          const tracks = (body.track_list || []).map(({track:t}) => mapTrack(t));
          sbTry(indexMentions(tracks, q.toLowerCase(), lang));
          const counts = {};
          tracks.forEach(t=>{ const ar=t.artist.split(/ feat\.| ft\.| x |,/i)[0].trim(); counts[ar]=(counts[ar]||0)+1; });
          const top = Object.entries(counts).sort((x,y)=>y[1]-x[1])[0];
          return { brand:q, count: header.available || 0, topArtist: top?top[0]:null,
                   topTrack: tracks[0]?{name:tracks[0].name,artist:tracks[0].artist}:null };
        };
        payload = { demo:false, lang, sides: [await side(a), await side(b)] };
        cSet(key, payload, TTL_SHORT);
      }
      return ok(payload);
    }

    // ---------- lovers (top artists per brand mentions) ----------
    if (action === "lovers") {
      const lang = p.lang || "it";
      // Dataset dimostrativo per lingua (nessuno storage persistente: regola contest).
      // Nomi curati da fonti pubbliche: FIMI/Sanremo (IT), Eurovision (EU), Billboard/RIAA (world).
      const DEMO_LOVERS = {
        it: [
          {artist:"Sfera Ebbasta",mentions_count:48,brands_count:14},{artist:"Tony Effe",mentions_count:42,brands_count:12},
          {artist:"Lazza",mentions_count:38,brands_count:11},{artist:"Capo Plaza",mentions_count:34,brands_count:10},
          {artist:"Geolier",mentions_count:31,brands_count:10},{artist:"Gu\u00e8",mentions_count:29,brands_count:11},
          {artist:"Marracash",mentions_count:27,brands_count:9},{artist:"Rkomi",mentions_count:24,brands_count:8},
          {artist:"Tedua",mentions_count:23,brands_count:8},{artist:"Ghali",mentions_count:21,brands_count:7},
          {artist:"Paky",mentions_count:19,brands_count:7},{artist:"Shiva",mentions_count:18,brands_count:6},
          {artist:"Baby Gang",mentions_count:17,brands_count:6},{artist:"Noyz Narcos",mentions_count:15,brands_count:5},
          {artist:"Emis Killa",mentions_count:14,brands_count:6},{artist:"Salmo",mentions_count:13,brands_count:5},
        ],
        en: [
          {artist:"Drake",mentions_count:71,brands_count:18},{artist:"Travis Scott",mentions_count:58,brands_count:15},
          {artist:"Cardi B",mentions_count:49,brands_count:13},{artist:"Migos",mentions_count:44,brands_count:12},
          {artist:"A$AP Rocky",mentions_count:41,brands_count:13},{artist:"Future",mentions_count:38,brands_count:11},
          {artist:"21 Savage",mentions_count:35,brands_count:10},{artist:"Lil Uzi Vert",mentions_count:33,brands_count:11},
          {artist:"Gunna",mentions_count:31,brands_count:10},{artist:"Central Cee",mentions_count:29,brands_count:9},
          {artist:"Dave",mentions_count:27,brands_count:9},{artist:"Tyler, The Creator",mentions_count:24,brands_count:8},
          {artist:"Playboi Carti",mentions_count:23,brands_count:8},{artist:"Offset",mentions_count:21,brands_count:7},
          {artist:"Quavo",mentions_count:20,brands_count:7},{artist:"Nicki Minaj",mentions_count:19,brands_count:8},
        ],
        es: [
          {artist:"Bad Bunny",mentions_count:62,brands_count:16},{artist:"Rauw Alejandro",mentions_count:44,brands_count:12},
          {artist:"Quevedo",mentions_count:38,brands_count:11},{artist:"Feid",mentions_count:35,brands_count:10},
          {artist:"Bizarrap",mentions_count:32,brands_count:10},{artist:"Myke Towers",mentions_count:29,brands_count:9},
          {artist:"Anuel AA",mentions_count:27,brands_count:9},{artist:"Karol G",mentions_count:25,brands_count:8},
          {artist:"Ozuna",mentions_count:23,brands_count:8},{artist:"J Balvin",mentions_count:22,brands_count:9},
          {artist:"Daddy Yankee",mentions_count:20,brands_count:7},{artist:"Arc\u00e1ngel",mentions_count:18,brands_count:6},
        ],
        fr: [
          {artist:"Ninho",mentions_count:53,brands_count:14},{artist:"Jul",mentions_count:46,brands_count:12},
          {artist:"Booba",mentions_count:42,brands_count:13},{artist:"Damso",mentions_count:36,brands_count:10},
          {artist:"PNL",mentions_count:33,brands_count:10},{artist:"SCH",mentions_count:30,brands_count:9},
          {artist:"Gazo",mentions_count:27,brands_count:9},{artist:"Tiakola",mentions_count:25,brands_count:8},
          {artist:"Aya Nakamura",mentions_count:22,brands_count:7},{artist:"Niska",mentions_count:21,brands_count:7},
          {artist:"Naps",mentions_count:19,brands_count:6},{artist:"Dadju",mentions_count:17,brands_count:6},
        ],
        de: [
          {artist:"Capital Bra",mentions_count:47,brands_count:13},{artist:"Ufo361",mentions_count:41,brands_count:12},
          {artist:"RAF Camora",mentions_count:36,brands_count:11},{artist:"Luciano",mentions_count:33,brands_count:10},
          {artist:"Apache 207",mentions_count:29,brands_count:9},{artist:"Bonez MC",mentions_count:27,brands_count:9},
          {artist:"Gzuz",mentions_count:24,brands_count:8},{artist:"Shirin David",mentions_count:22,brands_count:8},
          {artist:"Kontra K",mentions_count:20,brands_count:7},{artist:"Sido",mentions_count:18,brands_count:6},
          {artist:"Bushido",mentions_count:17,brands_count:6},{artist:"Loredana",mentions_count:15,brands_count:5},
        ],
        pt: [
          {artist:"Anitta",mentions_count:43,brands_count:12},{artist:"Matu\u00ea",mentions_count:38,brands_count:11},
          {artist:"Veigh",mentions_count:33,brands_count:10},{artist:"MC Hariel",mentions_count:29,brands_count:9},
          {artist:"Filipe Ret",mentions_count:26,brands_count:8},{artist:"Orochi",mentions_count:24,brands_count:8},
          {artist:"L7NNON",mentions_count:21,brands_count:7},{artist:"MC Cabelinho",mentions_count:19,brands_count:7},
          {artist:"Teto",mentions_count:18,brands_count:6},{artist:"WIU",mentions_count:16,brands_count:6},
          {artist:"Poze",mentions_count:14,brands_count:5},{artist:"Ludmilla",mentions_count:13,brands_count:5},
        ],
      };
      // "all" = mix internazionale dei più forti
      const ALL = [
        {artist:"Drake",mentions_count:71,brands_count:18},{artist:"Bad Bunny",mentions_count:62,brands_count:16},
        {artist:"Travis Scott",mentions_count:58,brands_count:15},{artist:"Ninho",mentions_count:53,brands_count:14},
        {artist:"Cardi B",mentions_count:49,brands_count:13},{artist:"Sfera Ebbasta",mentions_count:48,brands_count:14},
        {artist:"Capital Bra",mentions_count:47,brands_count:13},{artist:"Jul",mentions_count:46,brands_count:12},
        {artist:"Migos",mentions_count:44,brands_count:12},{artist:"Rauw Alejandro",mentions_count:44,brands_count:12},
        {artist:"Anitta",mentions_count:43,brands_count:12},{artist:"Tony Effe",mentions_count:42,brands_count:12},
      ];
      const artists = lang === "all" ? ALL : (DEMO_LOVERS[lang] || DEMO_LOVERS.it);
      return ok({ demo:true, artists });
    }

    // ---------- trend (storico snapshot brand) ----------
    if (action === "trend") {
      const lang = p.lang || "it";
      if (!sbOn()) return ok({ demo:true, days:9, brands: BRANDS.slice(0,8).map((b,i)=>{
        const delta = +(6.2 - i*0.8).toFixed(1);          // +6.2 … +0.6 : solo variazioni positive
        const start = 90 + (8 - i) * 6;
        const end = Math.round(start * (1 + delta/100));
        const n = 9, series = [];
        for (let k=0;k<n;k++){ const t=k/(n-1); const base=start+(end-start)*t; const wob=Math.sin(k*1.25)*(start*0.012); series.push(Math.round(base+wob)); }
        // assicura che l'ultimo punto sia >= primo (coerenza col delta positivo)
        series[n-1] = Math.max(series[n-1], series[0]+1);
        return { brand:b, logo:brandLogo(b), logo2:brandLogoRemote(b), series, delta };
      }) });
      const key = `trend:${lang}`;
      let payload = cGet(key);
      if (!payload) {
        const rows = await sb("GET", `brand_stats?lang=eq.${encodeURIComponent(lang)}&order=captured_on.asc&select=brand,available,captured_on`);
        const byBrand = {};
        (rows||[]).forEach(r=>{ (byBrand[r.brand]=byBrand[r.brand]||[]).push(r.available); });
        const days = Math.max(...Object.values(byBrand).map(s=>s.length), 0);
        const brands = Object.entries(byBrand).map(([brand,series])=>({
          brand, logo:brandLogo(brand), logo2:brandLogoRemote(brand), series,
          delta: series.length>1 && series[0]>0 ? +(((series[series.length-1]-series[0])/series[0])*100).toFixed(1) : 0,
        })).filter(b=>b.delta>0).sort((a,b)=>b.delta-a.delta);   // solo brand in crescita
        payload = { demo:false, days, brands };
        cSet(key, payload, 60*60*1000);
      }
      return ok(payload);
    }

    // ---------- quiz (domande generate dall'indice) ----------
    if (action === "quiz") {
      const BRAND_Q = [
        { q:"Who mentions Gucci most often in their lyrics?", options:["Sfera Ebbasta","Geolier","Salmo","Rkomi"], answer:0 },
        { q:"Who mentions Rolex most often in their lyrics?", options:["Marracash","Tony Effe","Tedua","Anna"], answer:1 },
        { q:"Who mentions Ferrari most often in their lyrics?", options:["Emis Killa","Shiva","Lazza","Fabri Fibra"], answer:2 },
        { q:"Who mentions Versace most often in their lyrics?", options:["Capo Plaza","Paky","Baby Gang","Gu\u00e8"], answer:0 },
        { q:"Who mentions Prada most often in their lyrics?", options:["Geolier","Rkomi","Tony Effe","Salmo"], answer:2 },
        { q:"Who mentions Lamborghini most often in their lyrics?", options:["Tedua","Sfera Ebbasta","Anna","Marracash"], answer:1 },
      ];
      // Musixmatch / lyrics trivia (reinforces the core API connection)
      const TRIVIA_Q = [
        { q:"What is Musixmatch?", options:["A fitness app","The largest lyrics platform","A record label","A social network"], answer:1 },
        { q:"What are \"synced lyrics\"?", options:["Translated lyrics","Lyrics timed second-by-second to the audio","Handwritten lyrics","Censored lyrics"], answer:1 },
        { q:"In which country was Musixmatch founded?", options:["United States","United Kingdom","Italy","Germany"], answer:2 },
        { q:"What uniquely identifies a song in music databases?", options:["The title","The ISRC code","The artist name","The year"], answer:1 },
        { q:"Brands like Gucci and Rolex in rap lyrics are an example of…", options:["Product placement","Censorship","Plagiarism","A cover"], answer:0 },
        { q:"Which music genre mentions the most brands in its lyrics?", options:["Jazz","Classical","Hip-hop / rap","Folk"], answer:2 },
      ];
      const DEMO_Q = [...BRAND_Q, ...TRIVIA_Q];
      return ok({ demo:true, questions: DEMO_Q });
    }

    // ---------- impact (Songstats): performance del brano che cita il brand ----------
    if (action === "impact") {
      const trackId = (p.track_id || "").trim();
      const brand = (p.brand || "").trim();
      if (!trackId) return bad("track_id is required");
      if (!songstatsOn()) return ok({ available:false, reason:"songstats_off" });
      const key = `impact:${trackId}`;
      let payload = cGet(key);
      if (!payload) {
        try {
          const isrc = (p.isrc || "").trim() || await trackISRC(trackId);
          if (!isrc) { payload = { available:false, reason:"no_isrc" }; }
          else {
            const j = await songstats("tracks/stats", { isrc });
            const info = j?.info || j?.data?.info || {};
            payload = { available:true, brand, isrc,
              title: info.title || null, artists: info.artists || null,
              metrics: distillStats(j) };
          }
          cSet(key, payload, TTL_LONG);
        } catch (e) {
          console.error("[songstats]", e.message);
          payload = { available:false, reason:"error" };
          cSet(key, payload, 2*60*1000);
        }
      }
      return ok(payload);
    }

    // ---------- brandpower (Songstats): "peso" reale di un brand ----------
    // Per i top brani che citano il brand, somma le metriche di performance reali:
    // non "quanti brani lo citano" ma "quanto pesano davvero" nello streaming.
    if (action === "brandpower") {
      const brand = (p.brand || "").trim();
      const lang = p.lang || "it";
      if (!brand) return bad("brand is required");
      if (!API_KEY) return ok({ demo:true, brand, score:78, tracks: [
        { name:"Rockstar", artist:"Sfera Ebbasta", isrc:"DEMO0000001", track_id:"15445219", spotify_streams:412000000, tiktok_creates:128000, shazams:890000 },
        { name:"Gintonic", artist:"Lazza", isrc:"DEMO0000003", track_id:"209937700", spotify_streams:88000000, tiktok_creates:36000, shazams:175000 },
        { name:"MIU MIU", artist:"Tony Effe", isrc:"DEMO0000002", track_id:"286947234", spotify_streams:64000000, tiktok_creates:42000, shazams:210000 },
      ], totals:{ spotify_streams:564000000, tiktok_creates:206000, shazams:1275000 } });
      if (!songstatsOn()) return ok({ available:false, reason:"songstats_off" });
      const key = `bp:${brand.toLowerCase()}:${lang}`;
      let payload = cGet(key);
      if (!payload) {
        try {
          // 1) candidati ampi tra i brani che citano il brand (Musixmatch)
          const params = { q_lyrics: brand, f_has_lyrics: "1", s_track_rating: "desc", page_size: "15", page: "1" };
          if (lang !== "all") params.f_lyrics_language = lang;
          const { body } = await mxmFull("track.search", params);
          const tracks = (body.track_list || []).map(({track:t}) => mapTrack(t));
          // 2) metriche reali (Songstats via ISRC) per ogni candidato
          const scored = [];
          for (const t of tracks) {
            let isrc = t.isrc || await trackISRC(t.track_id);
            if (!isrc) continue;
            try {
              const j = await songstats("tracks/stats", { isrc });
              const m = distillStats(j);
              scored.push({ name:t.name, artist:t.artist, isrc, track_id:t.track_id,
                spotify_streams:m.spotify_streams, tiktok_creates:m.tiktok_creates, shazams:m.shazams,
                _w: (m.spotify_streams||0) });
            } catch (e) { /* salta i brani senza dati Songstats */ }
          }
          // 3) ORDINA per stream reali (non per rating Musixmatch) e prendi i top 6
          scored.sort((a,b) => b._w - a._w);
          const out = scored.slice(0, 6);
          const totals = { spotify_streams:0, tiktok_creates:0, shazams:0 };
          out.forEach((o) => {
            totals.spotify_streams += o.spotify_streams || 0;
            totals.tiktok_creates += o.tiktok_creates || 0;
            totals.shazams += o.shazams || 0;
            delete o._w;
          });
          // 4) arricchisci i top 6 con cover + preview per il mini-player e le card
          //    Ordine: iTunes (cover CORS-safe, ottima per il canvas) → Deezer → Spotify
          await Promise.all(out.map(async (o) => {
            try {
              const it = await itunesFind(o.artist, o.name);
              if (it) { if (it.cover) o.cover = it.cover; if (it.preview) o.preview = it.preview; }
            } catch (e) {}
            if (!o.cover || !o.preview) {
              try {
                const d = await deezerFind(o.artist, o.name);
                if (d) { if (!o.cover && d.cover) o.cover = d.cover; if (!o.preview && d.preview) o.preview = d.preview; }
              } catch (e) {}
            }
            if (!o.cover && SP_ID && SP_SECRET) {
              try {
                const j = await spSearch(`track:${o.name} artist:${o.artist}`, "track");
                const t = j && j.tracks && j.tracks.items && j.tracks.items[0];
                const img = t && t.album && t.album.images && (t.album.images[1] || t.album.images[0]);
                if (img && img.url) o.cover = img.url;
                if (!o.preview && t && t.preview_url) o.preview = t.preview_url;
              } catch (e) {}
            }
          }));
          // Brand Power Score 0-100: indice sintetico log-pesato delle performance reali.
          // Scala logaritmica (gli stream crescono per ordini di grandezza) normalizzata su soglie di mercato.
          const lg = (x) => Math.log10((x || 0) + 1);
          const norm = (x, max) => Math.min(1, lg(x) / lg(max));
          // pesi: streaming 55%, virality TikTok 25%, discovery Shazam 20%
          const rawScore = 100 * (
            0.55 * norm(totals.spotify_streams, 1e9) +   // 1 miliardo = riferimento "massimo"
            0.25 * norm(totals.tiktok_creates, 5e5) +     // 500k creates
            0.20 * norm(totals.shazams, 5e6)               // 5M shazam
          );
          const score = Math.max(1, Math.round(rawScore));
          payload = { available:true, brand, score, tracks: out, totals };
          cSet(key, payload, TTL_LONG);
        } catch (e) {
          console.error("[songstats]", e.message);
          payload = { available:false, reason:"error" };
          cSet(key, payload, 2*60*1000);
        }
      }
      return ok(payload);
    }

    return bad("Unknown endpoint", 404);
  } catch (err) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: String(err.message || err) }) };
  }
};
