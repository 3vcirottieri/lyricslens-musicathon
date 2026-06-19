// Scarica i loghi dei brand in public/logos/ (una tantum).
// Uso: node scripts/fetch-logos.mjs   (da dentro la cartella lyricslens, serve Node 18+)
import { mkdir, writeFile } from "node:fs/promises";

const DOMAINS = {
  "gucci": "gucci.com", "ferrari": "ferrari.com", "rolex": "rolex.com",
  "lamborghini": "lamborghini.com", "prada": "prada.com", "nike": "nike.com",
  "balenciaga": "balenciaga.com", "versace": "versace.com", "armani": "armani.com",
  "chanel": "chanel.com", "dior": "dior.com", "fendi": "fendi.com",
  "moncler": "moncler.com", "louis-vuitton": "louisvuitton.com", "porsche": "porsche.com",
  "mercedes": "mercedes-benz.com", "maserati": "maserati.com", "adidas": "adidas.com",
  "cartier": "cartier.com", "bentley": "bentleymotors.com",
};

await mkdir("public/logos", { recursive: true });
let ok = 0, ko = 0;
for (const [slug, domain] of Object.entries(DOMAINS)) {
  try {
    const res = await fetch(`https://www.google.com/s2/favicons?domain=${domain}&sz=64`);
    if (!res.ok) throw new Error(res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 200) throw new Error("icona vuota");
    await writeFile(`public/logos/${slug}.png`, buf);
    console.log(`✓ ${slug}`); ok++;
  } catch (e) {
    console.log(`✗ ${slug} (${e.message}) — userà il fallback online`); ko++;
  }
}
console.log(`\nFatto: ${ok} scaricati, ${ko} mancanti. Ora fai il drag & drop della cartella su Netlify.`);
