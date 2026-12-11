# PDF coverage report

Source: `docs/Japonais-niveau-1.pdf` (56 physical pages, scanned photos). Page numbers below are **physical pages of the file**; the transcription used to write the content is in [`docs/pdf/TRANSCRIPTION.md`](pdf/TRANSCRIPTION.md).

Machine-readable counterpart: [`src/content/source-manifest.json`](../src/content/source-manifest.json), regenerated with `pnpm manifest` and checked by `tests/content/integrity.test.ts` (exercises without lesson, broken references, lessons without exam, duplicate ids, missing answers, unreferenced content, answer-pattern syntax, missing illustration files, and every expected answer graded as correct). The table at the end is generated from the manifest with `node scripts/pdf-coverage.mjs`; the page notes were checked by hand against the scans.

## Summary

| Part | Pages | Status |
| --- | --- | --- |
| Prononciation | 1–3 | Integrated (tables, rules, examples, writing of を/ぢ/づ) |
| Sommaire | 4–6 | Used for the titles of lessons 11–20 |
| Salutations | 7 | Integrated, illustration redrawn |
| Leçons 1–10 | 8–56 | Integrated: explanations, tables, dialogues, vocabulary, illustrations, every exercise of the PDF |
| Leçons 11–20 | — | **Absent from the file** (only in the summary): listed as unavailable, no content invented |

## Gaps and adaptations (not invented)

- **Lesson 5, page 2 is missing** from the file (it goes from « Leçon 5 – Page 1 » to « Page 3 »). The questions of p25 that depend on it are shown with a warning and no answer.
- **p22**: the hands of watches 1–5 are unreadable on the scan; only the example (9:10) is used.
- **p39 Q2** is ambiguous and is not used. **p40 Q6–9** depend on the current year: adapted with the year 2026.
- **p48** has pictures only: the adjective pairs are deduced from the pictures and the p47 vocabulary; the handwritten words of a student were masked in the cropped illustration.
- **Student handwriting** (notably pp. 12–15, 17, 34–35, 41–42, 48) is excluded: it contains answers, some of them wrong.
- **L4 item 11** (« A.M. 12:30 » [sic]) and **L9 item 10** (third line missing) are kept only in their readable part.
- The illustrations of the scans are redrawn as scenes (Fluent Emoji drawings, SVG clocks, calendars and money) that keep their content: same objects, prices, times, days and pairs. The original crops remain in `public/illustrations/`. The PDF page numbers are kept in the content and the manifest but no longer shown in the interface.

## Statuses

`intégré` (content shown in the lesson), `adapté en exercice interactif`, `support visuel intégré`, `illisible`, `non intégré` (with a reason). Supplementary exercises (`origin: supplementary`) and generated vocabulary MCQs are not listed here: they reuse the notions of the lesson in new contexts and are counted per lesson in the manifest.

## Page by page

| Page | Leçon | Type | Identifiant original | Identifiant applicatif | Statut | Commentaire |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | prononciation | section | — | prononciation#voyelles, prononciation#tableau-hiragana, prononciation#consonnes | intégré |  |
| 2 | prononciation | section | — | prononciation#o-wo, prononciation#ji-zu, prononciation#voyelles-longues-1… (6) | intégré |  |
| 2 | prononciation | vocabulaire | — | 10 mots (pr-okashi…) | intégré |  |
| 2 | prononciation | exercice | PR-3 | pr-ex-o-wo, pr-ex-hanaji, pr-ex-kozutsumi… (5) | adapté en exercice interactif |  |
| 2 | prononciation | exercice | PR-4 | pr-ex-ookii | adapté en exercice interactif |  |
| 2 | prononciation | exercice | PR-5 | pr-ex-okaasan, pr-ex-kuukou, pr-ex-sensei | adapté en exercice interactif |  |
| 3 | prononciation | section | — | prononciation#exceptions | intégré |  |
| 3 | prononciation | vocabulaire | — | 5 mots (pr-arigatou…) | intégré |  |
| 3 | prononciation | exercice | PR-5 | pr-ex-arigatou, pr-ex-oneesan, pr-ex-kinou… (5) | adapté en exercice interactif |  |
| 4 | lecon-11 | leçon | — | lecon-11 | non intégré (leçon absente du PDF) | Sommaire : leçons 11 à 20 annoncées mais absentes du fichier (titres et notions seulement). |
| 4 | lecon-12 | leçon | — | lecon-12 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-13 | leçon | — | lecon-13 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-14 | leçon | — | lecon-14 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-15 | leçon | — | lecon-15 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-16 | leçon | — | lecon-16 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-17 | leçon | — | lecon-17 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-18 | leçon | — | lecon-18 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-19 | leçon | — | lecon-19 | non intégré (leçon absente du PDF) |  |
| 4 | lecon-20 | leçon | — | lecon-20 | non intégré (leçon absente du PDF) |  |
| 5 | — | — | — | lecon-11, lecon-12, lecon-13… (10) | intégré (contenu commencé page précédente) | Sommaire (suite). |
| 6 | — | — | — | lecon-11, lecon-12, lecon-13… (10) | intégré (contenu commencé page précédente) | Sommaire (suite). |
| 7 | salutations | section | — | salutations#scenes, salutations#liste | intégré |  |
| 7 | salutations | vocabulaire | — | 5 mots (sa-ohayou…) | intégré |  |
| 7 | salutations | exercice | SA-1 | sa-ex-morning, sa-ex-afternoon, sa-ex-evening… (6) | adapté en exercice interactif |  |
| 8 | lecon-01 | section | — | lecon-01#illustration | support visuel intégré |  |
| 8 | lecon-01 | section | — | lecon-01#objectif, lecon-01#etre-present, lecon-01#nationalites | intégré |  |
| 8 | lecon-01 | vocabulaire | — | 14 mots (l01-doitsujin…) | intégré |  |
| 9 | lecon-01 | section | — | lecon-01#exemple-exercice, lecon-01#vocabulaire | intégré |  |
| 9 | lecon-01 | vocabulaire | — | 12 mots (l01-hajimemashite…) | intégré |  |
| 9 | lecon-01 | exercice | L1-3 | l01-ex-3-1, l01-ex-3-2 | adapté en exercice interactif |  |
| 9 | lecon-01 | exercice | L1-3 / L1-5-ex1 | l01-ex-3-3, l01-ex-3-4 | adapté en exercice interactif |  |
| 9 | lecon-01 | exercice | L1-4-vocab | l01-ex-vocab-hajimemashite | adapté en exercice interactif |  |
| 10 | lecon-01 | section | — | lecon-01#dialogue, lecon-01#pays-langues | intégré |  |
| 10 | lecon-01 | vocabulaire | — | 15 mots (l01-igirisu…) | intégré |  |
| 10 | lecon-01 | exercice | L1-4-table | l01-ex-country-nationality, l01-ex-language | adapté en exercice interactif |  |
| 11 | lecon-01 | section | — | lecon-01#hai-iie | intégré |  |
| 11 | lecon-01 | exercice | L1-5-ex2 | l01-ex-5-2-1, l01-ex-5-2-2, l01-ex-5-2-3, l01-ex-5-2-4 | adapté en exercice interactif |  |
| 11 | lecon-01 | exercice | L1-5-ex3 | l01-ex-5-3-1, l01-ex-5-3-2 | adapté en exercice interactif |  |
| 11 | lecon-01 | exercice | L1-5-ex4 | l01-ex-5-4-dialogue | adapté en exercice interactif |  |
| 12 | lecon-02 | section | — | lecon-02#illustration | support visuel intégré | Réponses manuscrites d'un élève exclues (pp. 12–15). |
| 12 | lecon-02 | section | — | lecon-02#objectif, lecon-02#conjugaison, lecon-02#professions, lecon-02#annotations | intégré |  |
| 12 | lecon-02 | vocabulaire | — | 13 mots (l02-job-1…) | intégré |  |
| 12 | lecon-02 | exercice | L2-1-table | l02-ex-conj-table | adapté en exercice interactif |  |
| 12 | lecon-02 | exercice | L2-2 | l02-ex-job-match | adapté en exercice interactif |  |
| 13 | lecon-02 | section | — | lecon-02#avant-maintenant | intégré |  |
| 13 | lecon-02 | exercice | L2-3 / L2-5-ex1 | l02-ex-3-1, l02-ex-3-2, l02-ex-3-3, l02-ex-3-6 | adapté en exercice interactif |  |
| 13 | lecon-02 | exercice | L2-3 | l02-ex-3-4, l02-ex-3-5, l02-ex-3-7 | adapté en exercice interactif |  |
| 14 | lecon-02 | section | — | lecon-02#vocabulaire, lecon-02#san, lecon-02#dialogue | intégré |  |
| 14 | lecon-02 | vocabulaire | — | 6 mots (l02-ohayou…) | intégré |  |
| 14 | lecon-02 | exercice | L2-4-vocab | l02-ex-san | adapté en exercice interactif |  |
| 14 | lecon-02 | exercice | L2-4 | l02-ex-genki | adapté en exercice interactif |  |
| 15 | lecon-02 | section | — | lecon-02#metier | intégré |  |
| 15 | lecon-02 | exercice | L2-5-ex1 | l02-ex-5-1-4, l02-ex-5-1-5 | adapté en exercice interactif |  |
| 15 | lecon-02 | exercice | L2-5-ex2 | l02-ex-5-2-1, l02-ex-5-2-2 | adapté en exercice interactif |  |
| 15 | lecon-02 | exercice | L2-5-ex3 | l02-ex-dialogue-tanaka | adapté en exercice interactif |  |
| 16 | lecon-03 | section | — | lecon-03#illustration | support visuel intégré |  |
| 16 | lecon-03 | section | — | lecon-03#kosoado, lecon-03#objets | intégré |  |
| 16 | lecon-03 | vocabulaire | — | 16 mots (l03-obj-1…) | intégré |  |
| 16 | lecon-03 | exercice | L3-1-table | l03-ex-kosoado-place | adapté en exercice interactif |  |
| 17 | lecon-03 | section | — | lecon-03#illustration-2 | support visuel intégré |  |
| 17 | lecon-03 | section | — | lecon-03#exemple | intégré |  |
| 17 | lecon-03 | vocabulaire | — | 7 mots (l03-obj-17…) | intégré |  |
| 17 | lecon-03 | exercice | L3-2 | l03-ex-2-1, l03-ex-2-2, l03-ex-2-3, l03-ex-2-4 | adapté en exercice interactif |  |
| 18 | lecon-03 | section | — | lecon-03#vocabulaire-douane, lecon-03#particules, lecon-03#dialogue | intégré |  |
| 18 | lecon-03 | vocabulaire | — | 14 mots (l03-zeikanin…) | intégré |  |
| 18 | lecon-03 | exercice | L3-3 | l03-ex-customs-particles, l03-ex-dore, l03-ex-tr-mine | adapté en exercice interactif |  |
| 19 | lecon-03 | section | — | lecon-03#dare-no | intégré | Propriétaires des objets déduits des illustrations. |
| 19 | lecon-03 | section | — | lecon-03#illustration-proprietaires | support visuel intégré |  |
| 19 | lecon-03 | vocabulaire | — | 1 mots (l03-dare…) | intégré |  |
| 19 | lecon-03 | exercice | L3-4 | l03-ex-4-1, l03-ex-4-2, l03-ex-4-3, l03-ex-4-4 | adapté en exercice interactif |  |
| 20 | lecon-03 | section | — | lecon-03#doko-no, lecon-03#nombres | intégré |  |
| 20 | lecon-03 | exercice | L3-5-ex2 | l03-ex-5-1, l03-ex-5-2, l03-ex-5-3, l03-ex-5-4 | adapté en exercice interactif |  |
| 20 | lecon-03 | exercice | L3-5-sûji | l03-ex-num-1, l03-ex-num-2, l03-ex-num-3… (7) | adapté en exercice interactif |  |
| 21 | lecon-04 | section | — | lecon-04#heures, lecon-04#minutes | intégré |  |
| 21 | lecon-04 | exercice | L4-1 | l04-ex-read-1, l04-ex-read-2, l04-ex-read-3… (5) | adapté en exercice interactif |  |
| 22 | lecon-04 | section | — | lecon-04#exemple, lecon-04#montres, lecon-04#vocabulaire | intégré | Montres 1 à 5 illisibles : questions non reprises (seul l'exemple 9:10 est intégré). |
| 22 | lecon-04 | vocabulaire | — | 13 mots (l04-otokonohito…) | intégré |  |
| 22 | lecon-04 | exercice | L4-2-ex1 | l04-ex-2-1-1, l04-ex-2-1-2, l04-ex-2-1-3… (5) | adapté en exercice interactif |  |
| 22 | lecon-04 | exercice | L4-2-ex2 | l04-ex-read-5 | adapté en exercice interactif |  |
| 22 | lecon-04 | exercice | L4-3 | l04-ex-sumimasen | adapté en exercice interactif |  |
| 23 | lecon-04 | section | — | lecon-04#dialogue, lecon-04#memoriser, lecon-04#lieux | intégré |  |
| 23 | lecon-04 | vocabulaire | — | 17 mots (l04-place-1…) | intégré |  |
| 23 | lecon-04 | exercice | L4-3 | l04-ex-dialogue-fill | adapté en exercice interactif |  |
| 23 | lecon-04 | exercice | L4-5 | l04-ex-place-match | adapté en exercice interactif |  |
| 24 | lecon-04 | section | — | lecon-04#han | intégré |  |
| 24 | lecon-04 | vocabulaire | — | 1 mots (l04-han…) | intégré |  |
| 24 | lecon-04 | exercice | L4-6 | l04-ex-6-1, l04-ex-6-2, l04-ex-6-3… (11) | adapté en exercice interactif |  |
| 24 | lecon-04 | exercice | L4-6-dialogue | l04-ex-dialogue-onna | adapté en exercice interactif |  |
| 25 | lecon-05 | section | — | lecon-05#revision-questions, lecon-05#page-manquante | intégré | Questions dépendant de la page 2 de la leçon 5, absente du PDF : affichées avec un avertissement, sans réponse inventée. |
| 25 | lecon-05 | vocabulaire | — | 1 mots (l05-denwabangou…) | intégré |  |
| 25 | lecon-05 | exercice | L5-3 | l05-ex-3-q-phone | adapté en exercice interactif |  |
| 26 | lecon-05 | section | — | lecon-05#infos-personnelles, lecon-05#comment-demander, lecon-05#jours, lecon-05#exemple-jours | intégré |  |
| 26 | lecon-05 | vocabulaire | — | 14 mots (l05-getsu…) | intégré |  |
| 26 | lecon-05 | exercice | L5-3 | l05-ex-3-1, l05-ex-3-2, l05-ex-3-3… (7) | adapté en exercice interactif |  |
| 26 | lecon-05 | exercice | L5-5 | l05-ex-5-1-ashita, l05-ex-5-1-asatte, l05-ex-5-1-kinou, l05-ex-5-1-ototoi | adapté en exercice interactif |  |
| 26 | lecon-05 | exercice | L5-4 | l05-ex-weekday-match, l05-ex-order-week | adapté en exercice interactif |  |
| 27 | lecon-05 | section | — | lecon-05#vocabulaire, lecon-05#dialogue | intégré |  |
| 27 | lecon-05 | vocabulaire | — | 6 mots (l05-e…) | intégré |  |
| 27 | lecon-05 | exercice | L5-5 | l05-ex-5-2-ashita, l05-ex-5-2-asatte, l05-ex-5-2-kinou, l05-ex-5-2-ototoi | adapté en exercice interactif |  |
| 27 | lecon-05 | exercice | L5-6 | l05-ex-dialogue-comprehension, l05-ex-ne | adapté en exercice interactif |  |
| 28 | lecon-05 | section | — | lecon-05#calendrier | intégré |  |
| 28 | lecon-05 | exercice | L5-7 | l05-ex-7-1, l05-ex-7-2-ashita, l05-ex-7-2-asatte… (5) | adapté en exercice interactif |  |
| 29 | lecon-06 | section | — | lecon-06#objectif | intégré |  |
| 29 | lecon-06 | vocabulaire | — | 4 mots (l06-asagohan…) | intégré |  |
| 29 | lecon-06 | exercice | L6-1 | l06-ex-objective-particles | adapté en exercice interactif |  |
| 30 | lecon-06 | section | — | lecon-06#phrases | intégré |  |
| 30 | lecon-06 | vocabulaire | — | 13 mots (l06-hanashimasu…) | intégré |  |
| 30 | lecon-06 | exercice | L6-1-phrases | l06-ex-tr-1, l06-ex-tr-2 | adapté en exercice interactif |  |
| 31 | lecon-06 | section | — | lecon-06#illustration-journee | support visuel intégré |  |
| 31 | lecon-06 | section | — | lecon-06#exemple | intégré |  |
| 31 | lecon-06 | exercice | L6-2 | l06-ex-2-1, l06-ex-2-2, l06-ex-2-3… (11) | adapté en exercice interactif |  |
| 32 | lecon-06 | section | — | lecon-06#vocabulaire, lecon-06#dialogue | intégré |  |
| 32 | lecon-06 | vocabulaire | — | 14 mots (l06-maiasa…) | intégré |  |
| 32 | lecon-06 | exercice | L6-3 | l06-ex-order-1, l06-ex-goro | adapté en exercice interactif |  |
| 33 | lecon-06 | section | — | lecon-06#moments, lecon-06#groupes, lecon-06#tableau-verbes, lecon-06#colonnes | intégré |  |
| 33 | lecon-06 | vocabulaire | — | 3 mots (l06-asa…) | intégré |  |
| 33 | lecon-06 | exercice | L6-4 | l06-ex-group-1, l06-ex-group-2, l06-ex-group-3… (5) | adapté en exercice interactif |  |
| 34 | lecon-06 | section | — | lecon-06#annotations | intégré | Réponses manuscrites d'un élève exclues (pp. 34–35). |
| 34 | lecon-06 | exercice | L6-5-ex1 | l06-ex-5-1-1, l06-ex-5-1-1-answer, l06-ex-5-1-2… (12) | adapté en exercice interactif |  |
| 34 | lecon-06 | exercice | L6-5-ex2 | l06-ex-5-2-1, l06-ex-5-2-2, l06-ex-5-2-3… (19) | adapté en exercice interactif |  |
| 34 | lecon-06 | exercice | L6-5-ex3 | l06-ex-5-3 | adapté en exercice interactif |  |
| 34 | lecon-06 | exercice | L6-5-ex4 | l06-ex-5-4 | adapté en exercice interactif |  |
| 35 | lecon-06 | section | — | lecon-06#satou | intégré |  |
| 35 | lecon-06 | exercice | L6-5-ex5 | l06-ex-5-5-1, l06-ex-5-5-2, l06-ex-5-5-3… (6) | adapté en exercice interactif |  |
| 36 | lecon-07 | section | — | lecon-07#calendrier, lecon-07#mois, lecon-07#jours | intégré |  |
| 36 | lecon-07 | exercice | L7-1 | l07-ex-day-1, l07-ex-day-3, l07-ex-day-8… (8) | adapté en exercice interactif |  |
| 37 | lecon-07 | section | — | lecon-07#exemples | intégré |  |
| 37 | lecon-07 | exercice | L7-2-ex1 | l07-ex-2-1-1, l07-ex-2-1-2, l07-ex-2-1-3… (5) | adapté en exercice interactif |  |
| 38 | lecon-07 | section | — | lecon-07#vocabulaire, lecon-07#dialogue | intégré |  |
| 38 | lecon-07 | vocabulaire | — | 7 mots (l07-kongetsu…) | intégré |  |
| 38 | lecon-07 | exercice | L7-2-ex2 | l07-ex-2-2-1, l07-ex-2-2-2, l07-ex-2-2-3 | adapté en exercice interactif |  |
| 38 | lecon-07 | exercice | L7-3 | l07-ex-dialogue-tomoko, l07-ex-dialogue-jacques | adapté en exercice interactif |  |
| 38 | lecon-07 | exercice | L7-3-vocab | l07-ex-kara-cause | adapté en exercice interactif |  |
| 39 | lecon-07 | section | — | lecon-07#temps, lecon-07#questions-annee | intégré | Question 2 ambiguë : non reprise. |
| 39 | lecon-07 | vocabulaire | — | 14 mots (l07-tesuto…) | intégré |  |
| 39 | lecon-07 | exercice | L7-4 | l07-ex-4-1, l07-ex-4-3, l07-ex-4-4… (7) | adapté en exercice interactif |  |
| 39 | lecon-07 | exercice | L7-5-vocab | l07-ex-time-match | adapté en exercice interactif |  |
| 40 | lecon-07 | section | — | lecon-07#fetes | intégré | Questions 6 à 9 dépendant de l'année : adaptées avec l'année 2026. |
| 40 | lecon-07 | vocabulaire | — | 5 mots (l07-parisai…) | intégré |  |
| 40 | lecon-07 | exercice | L7-5-questions | l07-ex-5-paris, l07-ex-5-christmas, l07-ex-5-valentine… (6) | adapté en exercice interactif |  |
| 41 | lecon-08 | section | — | lecon-08#monnaie, lecon-08#centaines | intégré |  |
| 41 | lecon-08 | exercice | L8-2 | l08-ex-2-1, l08-ex-2-2, l08-ex-2-3… (11) | adapté en exercice interactif |  |
| 41 | lecon-08 | exercice | L8-1 | l08-ex-hundreds | adapté en exercice interactif |  |
| 42 | lecon-08 | section | — | lecon-08#exemple, lecon-08#prix | intégré |  |
| 42 | lecon-08 | vocabulaire | — | 8 mots (l08-item-enpitsu…) | intégré |  |
| 42 | lecon-08 | exercice | L8-2-prix | l08-ex-price-enpitsu, l08-ex-price-kaban, l08-ex-price-macchi… (11) | adapté en exercice interactif |  |
| 43 | lecon-08 | section | — | lecon-08#vocabulaire, lecon-08#dialogue, lecon-08#adjectif | intégré |  |
| 43 | lecon-08 | vocabulaire | — | 18 mots (l08-tenin…) | intégré |  |
| 43 | lecon-08 | exercice | L8-3 | l08-ex-dialogue-fill, l08-ex-comprehension | adapté en exercice interactif |  |
| 44 | lecon-08 | section | — | lecon-08#kosoado | intégré |  |
| 44 | lecon-08 | vocabulaire | — | 3 mots (l08-kono…) | intégré |  |
| 44 | lecon-08 | exercice | L8-5 | l08-ex-5-1, l08-ex-5-2, l08-ex-5-3… (7) | adapté en exercice interactif |  |
| 44 | lecon-08 | exercice | L8-4 | l08-ex-kono-kore, l08-ex-kosoado-table | adapté en exercice interactif |  |
| 45 | lecon-08 | exercice | L8-5 | l08-ex-5-8, l08-ex-5-9, l08-ex-5-10, l08-ex-5-11 | adapté en exercice interactif |  |
| 45 | lecon-08 | exercice | L8-5-dialogue | l08-ex-dialogue-tenin | adapté en exercice interactif |  |
| 46 | lecon-09 | section | — | lecon-09#illustration | support visuel intégré |  |
| 46 | lecon-09 | section | — | lecon-09#deux-adjectifs, lecon-09#avec-desu | intégré |  |
| 46 | lecon-09 | exercice | L9-1 | l09-ex-na-desu-1, l09-ex-i-desu-1, l09-ex-na-choice | adapté en exercice interactif |  |
| 47 | lecon-09 | section | — | lecon-09#adjectifs-i, lecon-09#adjectifs-na, lecon-09#compteur | intégré |  |
| 47 | lecon-09 | vocabulaire | — | 23 mots (l09-hiroi…) | intégré |  |
| 47 | lecon-09 | exercice | L9-2 | l09-ex-type | adapté en exercice interactif |  |
| 48 | lecon-09 | section | — | lecon-09#contraires, lecon-09#contraires-note | intégré | Page sans texte : paires d'adjectifs déduites des images ; illustration redessinée. |
| 48 | lecon-09 | exercice | L9-3 | l09-ex-3-1, l09-ex-3-2, l09-ex-3-3… (11) | adapté en exercice interactif |  |
| 49 | lecon-09 | section | — | lecon-09#vocabulaire, lecon-09#no-omission | intégré |  |
| 49 | lecon-09 | vocabulaire | — | 13 mots (l09-haittekudasai…) | intégré |  |
| 49 | lecon-09 | exercice | L9-ex1 | l09-ex-count-1-1, l09-ex-count-1-2, l09-ex-count-1-3… (5) | adapté en exercice interactif |  |
| 49 | lecon-09 | exercice | L9-ex2 | l09-ex-count-2-1, l09-ex-count-2-2, l09-ex-count-2-3… (8) | adapté en exercice interactif |  |
| 49 | lecon-09 | exercice | L9-4 | l09-ex-kekkou | adapté en exercice interactif |  |
| 50 | lecon-09 | section | — | lecon-09#dialogue, lecon-09#exemple-devoirs | intégré |  |
| 50 | lecon-09 | exercice | L9-5 | l09-ex-5-1, l09-ex-5-2, l09-ex-5-3… (5) | adapté en exercice interactif |  |
| 51 | lecon-09 | exercice | L9-5 | l09-ex-5-6, l09-ex-5-7, l09-ex-5-8… (5) | adapté en exercice interactif |  |
| 51 | lecon-09 | exercice | L9-5-dialogue | l09-ex-ueda | adapté en exercice interactif |  |
| 52 | lecon-10 | section | — | lecon-10#regle, lecon-10#tableau-i | intégré |  |
| 52 | lecon-10 | section | — | lecon-10#illustration | support visuel intégré |  |
| 52 | lecon-10 | vocabulaire | — | 10 mots (l10-i-1…) | intégré |  |
| 52 | lecon-10 | exercice | L10-1 | l10-ex-1-i-1, l10-ex-1-i-2, l10-ex-1-i-3… (11) | adapté en exercice interactif |  |
| 53 | lecon-10 | section | — | lecon-10#tableau-na, lecon-10#exemple-na, lecon-10#exemples-dialogue, lecon-10#vocabulaire | intégré |  |
| 53 | lecon-10 | vocabulaire | — | 7 mots (l10-na-1…) | intégré |  |
| 53 | lecon-10 | exercice | L10-1 | l10-ex-1-na-1, l10-ex-1-na-2, l10-ex-exam-na | adapté en exercice interactif |  |
| 53 | lecon-10 | exercice | L10-2-ex1 | l10-ex-2-1-1, l10-ex-2-1-2, l10-ex-2-1-3 | adapté en exercice interactif |  |
| 54 | lecon-10 | vocabulaire | — | 15 mots (l10-mouichido…) | intégré |  |
| 54 | lecon-10 | exercice | L10-2-ex2 | l10-ex-2-2-1, l10-ex-2-2-2, l10-ex-2-2-3… (9) | adapté en exercice interactif |  |
| 55 | lecon-10 | section | — | lecon-10#dialogue | intégré |  |
| 55 | lecon-10 | exercice | L10-4 | l10-ex-4-1, l10-ex-4-2, l10-ex-4-3… (5) | adapté en exercice interactif |  |
| 55 | lecon-10 | exercice | L10-3 | l10-ex-wakarimasen | adapté en exercice interactif |  |
| 56 | lecon-10 | section | — | lecon-10#marqueurs, lecon-10#exemple-devoirs | intégré |  |
| 56 | lecon-10 | vocabulaire | — | 3 mots (l10-eki…) | intégré |  |
| 56 | lecon-10 | exercice | L10-6 | l10-ex-6-1, l10-ex-6-2, l10-ex-6-3… (7) | adapté en exercice interactif |  |
| 56 | lecon-10 | exercice | L10-5 | l10-ex-time-markers | adapté en exercice interactif |  |
