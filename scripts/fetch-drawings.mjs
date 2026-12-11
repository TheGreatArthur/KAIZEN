#!/usr/bin/env node
/**
 * Downloads the drawings listed in src/content/drawings.json from Microsoft Fluent Emoji (MIT licence)
 * into public/drawings/<key>.svg. Run once after adding a key; the SVGs are committed, nothing is fetched at runtime.
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";

const BASE = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/";
const catalogue = JSON.parse(await readFile(new URL("../src/content/drawings.json", import.meta.url), "utf8"));
const dir = new URL("../public/drawings/", import.meta.url);
await mkdir(dir, { recursive: true });

let fetched = 0;
for (const [key, path] of Object.entries(catalogue)) {
  const target = new URL(`${key}.svg`, dir);
  if (!process.argv.includes("--force")) {
    try {
      await access(target);
      continue;
    } catch {}
  }
  const res = await fetch(BASE + path.split("/").map(encodeURIComponent).join("/"));
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} for ${path}`);
  const svg = await res.text();
  if (!svg.trimStart().startsWith("<svg")) throw new Error(`${key}: not an SVG`);
  await writeFile(target, svg);
  fetched++;
}
console.log(`${fetched} drawing(s) downloaded, ${Object.keys(catalogue).length} in the catalogue.`);
