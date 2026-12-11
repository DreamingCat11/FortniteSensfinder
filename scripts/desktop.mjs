// Baut die App und legt eine eigenstaendige HTML-Datei fuer den Desktop-Modus ab.
// Alles wird eingebettet: JavaScript, CSS, Schriften und das App-Icon.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const desktop = join(root, "desktop");

function fail(message) {
  console.error(message);
  process.exit(1);
}

console.log("Baue App ...");
const build = spawnSync(process.execPath, ["run", "build"], { cwd: root, stdio: "inherit" });
if (build.status !== 0) {
  fail("Build fehlgeschlagen. Die Desktop-Datei bleibt unveraendert.");
}

let html = readFileSync(join(dist, "index.html"), "utf8");

// JavaScript und CSS einbetten.
let scripts = 0;
let styles = 0;

html = html.replace(/<script[^>]*\ssrc="\/?([^"]+\.js)"[^>]*><\/script>/g, (_match, src) => {
  scripts += 1;
  return `<script type="module">\n${readFileSync(join(dist, src), "utf8")}\n</script>`;
});

html = html.replace(/<link[^>]*\srel="stylesheet"[^>]*\shref="\/?([^"]+\.css)"[^>]*>/g, (_match, href) => {
  styles += 1;
  return `<style>\n${readFileSync(join(dist, href), "utf8")}\n</style>`;
});

if (scripts === 0 || styles === 0) {
  fail(`Einbetten fehlgeschlagen (Skripte: ${scripts}, Styles: ${styles}).`);
}

// Schriften lokal einbetten und die Google-Verweise entfernen.
const fontDir = join(desktop, "fonts");
let fontFiles = [];
try {
  fontFiles = readdirSync(fontDir).filter((name) => name.endsWith(".woff2"));
} catch {
  fail("desktop/fonts/ fehlt. Bitte einmal 'bun scripts/fetch-fonts.mjs' ausfuehren.");
}
if (fontFiles.length === 0) {
  fail("Keine Schriftdateien in desktop/fonts/ gefunden.");
}

const fontCss = fontFiles
  .map((file) => {
    const match = /^(.+)-(\d+)\.woff2$/.exec(file);
    if (!match) return "";
    const family = match[1]
      .split("-")
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
    const weight = match[2];
    const data = readFileSync(join(fontDir, file)).toString("base64");
    return `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
  })
  .filter(Boolean)
  .join("\n");

html = html.replace(/<link[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>/g, "");
html = html.replace("</head>", `<style id="local-fonts">\n${fontCss}\n</style>\n</head>`);
html = html.replace(/\scrossorigin(=?["][^"]*["])?/g, "");

// Harte Kontrolle: ohne lokale Dateien waere das Fenster leer.
if (html.includes("/assets/") || html.includes("fonts.googleapis.com") || html.includes("fonts.gstatic.com")) {
  fail("Es sind noch externe oder lokale Verweise in der HTML-Datei. Abbruch.");
}

// App-Icon als Windows-ICO (PNG-Inhalt, ab Vista gueltig).
let icon;
try {
  icon = readFileSync(join(desktop, "icon.png"));
} catch {
  fail("desktop/icon.png fehlt.");
}
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0); // reserviert
icoHeader.writeUInt16LE(1, 2); // Typ: Icon
icoHeader.writeUInt16LE(1, 4); // Anzahl Bilder
icoHeader.writeUInt8(0, 6); // Breite 256
icoHeader.writeUInt8(0, 7); // Hoehe 256
icoHeader.writeUInt16LE(1, 10); // Ebenen
icoHeader.writeUInt16LE(32, 12); // Bit pro Pixel
icoHeader.writeUInt32LE(icon.length, 14);
icoHeader.writeUInt32LE(22, 18); // Daten beginnen nach dem Kopf

mkdirSync(desktop, { recursive: true });
writeFileSync(join(desktop, "Sensfinder.html"), html, "utf8");
writeFileSync(join(desktop, "Sensfinder.ico"), Buffer.concat([icoHeader, icon]));

const kb = Math.round(Buffer.byteLength(html) / 1024);
console.log(`Fertig: desktop/Sensfinder.html (${kb} kB, ${fontFiles.length} Schriften, Icon mit dabei).`);
