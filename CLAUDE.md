# Instructions permanentes — Application de japonais

## Mission
Refondre le projet existant en application pédagogique Next.js, en suivant `docs/SPECIFICATIONS.md` et le PDF de cours fourni dans le repository.

## Règles de travail
- Auditer le repository et lire intégralement le PDF avant de modifier le code. Puis implémenter directement, sans s'arrêter au plan.
- Préserver les fonctionnalités utiles, notamment le tracé des hiragana, et les données existantes.
- Respecter l'ordre du PDF et intégrer tous ses contenus pédagogiques lisibles. Signaler les pages illisibles sans inventer leur contenu.
- Utiliser Next.js App Router, TypeScript strict et une architecture modulaire séparant contenus, interface, logique métier et persistance.
- Privilégier la pédagogie et la fonctionnalité au design. Supprimer l'AI slop, les contenus génériques et les fonctionnalités factices.
- Concevoir mobile-first, avec prise en charge du tactile, de Safari iOS et de la navigation clavier.
- Ne pas introduire de service IA à l'exécution, de dépendance inutile ou de backend complexe sans justification.
- Associer chaque exercice et micro-examen à sa leçon. Autoriser l'examen sans entraînement préalable.
- Maintenir `docs/PDF_COVERAGE.md`, `docs/IMPLEMENTATION.md` et le manifeste de couverture.
- Exécuter lint, vérification TypeScript, tests et build avant de déclarer le travail terminé. Ne jamais prétendre avoir exécuté un test non réalisé.
- Documenter les décisions, limitations et éventuels blocages. Ne pas écraser les modifications utilisateur ni supprimer les données existantes.

## Démarrage
Lire `docs/SPECIFICATIONS.md`, localiser le PDF et examiner le repository. Si un fichier indispensable manque, le signaler. Sinon, commencer immédiatement l'implémentation.
