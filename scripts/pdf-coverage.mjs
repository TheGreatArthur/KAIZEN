// Generates the table of docs/PDF_COVERAGE.md from src/content/source-manifest.json.
// Usage: node scripts/pdf-coverage.mjs > /tmp/table.md (the surrounding text is maintained by hand).
import { readFileSync } from "node:fs";

const m = JSON.parse(readFileSync(new URL("../src/content/source-manifest.json", import.meta.url), "utf8"));

/** Hand-checked notes for pages with a particularity (see docs/pdf/TRANSCRIPTION.md). */
const NOTES = {
  4: "Sommaire : leçons 11 à 20 annoncées mais absentes du fichier (titres et notions seulement).",
  5: "Sommaire (suite).",
  6: "Sommaire (suite).",
  12: "Réponses manuscrites d'un élève exclues (pp. 12–15).",
  19: "Propriétaires des objets déduits des illustrations.",
  22: "Montres 1 à 5 illisibles : questions non reprises (seul l'exemple 9:10 est intégré).",
  25: "Questions dépendant de la page 2 de la leçon 5, absente du PDF : affichées avec un avertissement, sans réponse inventée.",
  34: "Réponses manuscrites d'un élève exclues (pp. 34–35).",
  39: "Question 2 ambiguë : non reprise.",
  40: "Questions 6 à 9 dépendant de l'année : adaptées avec l'année 2026.",
  48: "Page sans texte : paires d'adjectifs déduites des images ; annotations manuscrites masquées dans l'illustration.",
};

const statusOf = (e) => {
  if (e.kind === "lesson") return "non intégré (leçon absente du PDF)";
  if (e.kind === "section") return e.id.includes("#illustration") ? "support visuel intégré" : "intégré";
  if (e.kind === "exercise") return "adapté en exercice interactif";
  return "intégré";
};
const TYPE = { lesson: "leçon", section: "section", vocabulary: "vocabulaire", exercise: "exercice" };

const rows = [];
for (let page = 1; page <= m.pageCount; page++) {
  const entries = m.entries.filter((e) => e.origin === "pdf" && e.pages[0] === page && (e.kind !== "lesson" || m.pages[page].includes(e.id)));
  const groups = new Map();
  for (const e of entries) {
    const key = `${e.lessonId}|${e.kind}|${e.kind === "exercise" ? (e.originalExerciseId ?? "—") : ""}|${statusOf(e)}`;
    groups.set(key, [...(groups.get(key) ?? []), e.id]);
  }
  if (groups.size === 0) {
    // Content spanning several pages is listed under its first page.
    const ids = m.pages[page];
    rows.push(
      ids.length
        ? `| ${page} | — | — | — | ${ids.length > 4 ? `${ids.slice(0, 3).join(", ")}… (${ids.length})` : ids.join(", ")} | intégré (contenu commencé page précédente) | ${NOTES[page] ?? ""} |`
        : `| ${page} | — | — | — | — | non intégré | ${NOTES[page] ?? ""} |`,
    );
  }
  let first = true;
  for (const [key, ids] of groups) {
    const [lessonId, kind, original, status] = key.split("|");
    const shown = kind === "vocabulary" ? `${ids.length} mots (${ids[0]}…)` : ids.length > 4 ? `${ids.slice(0, 3).join(", ")}… (${ids.length})` : ids.join(", ");
    rows.push(`| ${page} | ${lessonId} | ${TYPE[kind]} | ${original || "—"} | ${shown} | ${status} | ${first ? (NOTES[page] ?? "") : ""} |`);
    first = false;
  }
}
console.log("| Page | Leçon | Type | Identifiant original | Identifiant applicatif | Statut | Commentaire |");
console.log("| --- | --- | --- | --- | --- | --- | --- |");
console.log(rows.join("\n"));
