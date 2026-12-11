// Laedt die latin-Schnitte der beiden Schriften als lokale woff2-Dateien.
// Einmalig ausfuehren: die Dateien liegen danach in desktop/fonts/.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "desktop", "fonts");
const cssUrl =
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap";

const ua =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const css = await (await fetch(cssUrl, { headers: { "User-Agent": ua } })).text();

mkdirSync(outDir, { recursive: true });

let saved = 0;
for (const block of css.split("@font-face").slice(1)) {
  const family = /font-family: '([^']+)'/.exec(block)?.[1];
  const weight = /font-weight: (\d+)/.exec(block)?.[1];
  const url = /src: url\((https:[^)]+)\)/.exec(block)?.[1];
  const range = /unicode-range: ([^;]+);/.exec(block)?.[1]?.trim();
  if (!family || !weight || !url || !range) continue;
  if (!range.startsWith("U+0000-00FF")) continue; // nur latin

  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  const name = `${family.toLowerCase().replaceAll(" ", "-")}-${weight}.woff2`;
  writeFileSync(join(outDir, name), bytes);
  saved += 1;
  console.log(`${name}: ${Math.round(bytes.length / 1024)} kB`);
}

if (saved === 0) {
  console.error("Keine Schriften gefunden.");
  process.exit(1);
}
console.log(`${saved} Schriftdateien in desktop/fonts/`);
