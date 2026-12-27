// Teilt src/data/reiche/alle.json (ca. 16 MB) in eine Datei pro Reich auf:
// public/data/reiche/<slug>.json. Der Cloudflare-Worker liest sie über
// env.ASSETS, statt alle Daten im Worker-Code mitzuschleppen.
// Läuft automatisch in "npm run cf:build"; das Ergebnis wird nicht eingecheckt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = join(root, "public/data/reiche");
const alle = JSON.parse(readFileSync(join(root, "src/data/reiche/alle.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const eintraege = Object.entries(alle);
for (const [slug, reich] of eintraege) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Ungültiger Slug: ${slug}`);
  writeFileSync(join(out, `${slug}.json`), JSON.stringify(reich));
}
console.log(`split-reiche: ${eintraege.length} Dateien in public/data/reiche/`);
