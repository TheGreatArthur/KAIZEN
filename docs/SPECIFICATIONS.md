# Refonte complète — Application d’apprentissage du japonais

## 1. Mission
Tu interviens comme Lead Developer Full Stack spécialisé en Next.js, TypeScript et applications pédagogiques. Reprends mon projet existant et reconstruis-le autour du PDF de cours fourni. L'utilisateur doit pouvoir suivre le cours, apprendre le vocabulaire et la grammaire, s'entraîner, passer des micro-examens, apprendre les deux syllabaires et suivre sa progression. La pédagogie, la fiabilité et la robustesse priment sur le design.

## 2. Audit initial
Analyse tout le repository : architecture, dépendances, composants réutilisables, code mort, duplications, données à préserver et système existant de tracé des hiragana. Lis le PDF en entier, illustrations et tableaux compris. Inventorie chaque leçon, exemple et exercice avec sa page source. Passe ensuite directement à l'implémentation, sans t'arrêter à un rapport théorique.

## 3. Stack technique
- Next.js App Router, React, TypeScript strict, Tailwind CSS.
- React Context ou Zustand si nécessaire ; Zod pour valider les données.
- IndexedDB ou localStorage selon les besoins, derrière une abstraction de persistance.
- Canvas API ou SVG et Pointer Events pour l'écriture.
- Vitest, React Testing Library, Playwright, ESLint, Prettier.
- Versions stables compatibles ; respecter le gestionnaire de paquets existant.
- Server Components par défaut lorsque pertinent ; Client Components pour les interactions.
- Pas de backend complexe, authentification ou service externe payant en V1 sauf nécessité liée à l'existant. Préparer une évolution vers une synchronisation distante sans la simuler.

## 4. Architecture cible
Adapter cette structure à l'existant si nécessaire. Chaque route d'écriture ou de lecture contient un `page.tsx`.

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── cours/
│   │   ├── page.tsx
│   │   └── [lessonId]/
│   │       ├── page.tsx
│   │       ├── exercices/page.tsx
│   │       └── examen/page.tsx
│   ├── kana/
│   │   ├── page.tsx
│   │   ├── hiragana/
│   │   │   ├── page.tsx
│   │   │   ├── ecriture/page.tsx
│   │   │   └── lecture/page.tsx
│   │   └── katakana/
│   │       ├── page.tsx
│   │       ├── ecriture/page.tsx
│   │       └── lecture/page.tsx
│   ├── revisions/page.tsx
│   ├── progression/page.tsx
│   └── parametres/page.tsx
├── components/{ui,layout,navigation}/
├── features/
│   ├── lessons/
│   ├── exercises/
│   ├── exams/
│   ├── kana/{handwriting,recognition,reading}/
│   ├── vocabulary/
│   ├── progress/
│   └── review/
├── content/
│   ├── lessons/
│   ├── exercises/
│   ├── exams/
│   ├── vocabulary/
│   ├── grammar/
│   ├── kana/{hiragana,katakana,words}.json
│   └── source-manifest.json
├── hooks/
├── stores/
├── schemas/
├── types/
└── lib/{corrections,japanese,scoring,storage,validation}/
public/{illustrations,kana/strokes,audio}/
tests/{unit,integration,e2e}/
docs/{PDF_COVERAGE,ARCHITECTURE,IMPLEMENTATION}.md
```

Séparer strictement contenus pédagogiques, interface, logique métier, correction, progression et persistance. Ne pas coder les leçons directement dans les composants React.

## 5. Intégration exhaustive du PDF
Respecter l'ordre et la progression du cours. Intégrer toutes les explications, règles, leçons, exemples, dialogues, traductions, vocabulaire, consignes, tableaux, illustrations utiles et exercices. Ne pas remplacer le cours par un résumé. Conserver les supports nécessaires à chaque exercice. Référencer les pages sources et distinguer les contenus originaux des contenus complémentaires. Signaler précisément les passages illisibles et continuer le reste sans inventer.

## 6. Modélisation pédagogique
Utiliser des identifiants stables, des unions discriminées et des schémas Zod. Exemple indicatif :

```typescript
interface SourceReference {
  origin: 'pdf' | 'supplementary';
  pages?: number[];
  originalExerciseId?: string;
}
interface Lesson {
  id: string;
  order: number;
  title: string;
  description: string;
  objectives: string[];
  prerequisiteIds: string[];
  sections: LessonSection[];
  vocabularyIds: string[];
  exerciseIds: string[];
  examId: string;
  source: SourceReference;
}
interface Vocabulary {
  id: string;
  japanese: string;
  reading: string;
  romaji?: string;
  french: string;
  lessonId: string;
}
interface Exercise {
  id: string;
  lessonId: string;
  type: ExerciseType;
  payload: ExercisePayload;
  instruction: string;
  correction: Correction;
  conceptIds: string[];
  difficulty: 1 | 2 | 3;
  source: SourceReference;
}
interface Correction {
  acceptedAnswers: string[];
  explanation: string;
}
interface MicroExam {
  id: string;
  lessonId: string;
  questions: Exercise[];
  passingScore: number;
}
```

Définir précisément LessonSection (explication, grammaire, exemple, dialogue, tableau, illustration), ExerciseType et ExercisePayload. Adapter la correction aux différents types d'activités. Éviter `any` et les structures non typées.

## 7. Pages de leçon
Afficher titre, objectifs, explications, règles grammaticales, exemples japonais et traductions françaises, vocabulaire et supports visuels. En bas : « S’entraîner », « Passer le micro-examen », « Leçon suivante ». Navigation libre entre les leçons ; aucun verrouillage artificiel.

## 8. Moteur d'exercices
Créer un moteur générique : QCM, textes à trous, traductions dans les deux sens, remise en ordre, associations, particules, conjugaison, construction de phrases, lecture de kana, reconnaissance du vocabulaire, dialogues, illustrations, tableaux et écriture manuscrite.

Adapter tous les exercices du PDF sans changer leur objectif. Ajouter des exercices complémentaires qui réutilisent les mêmes notions dans un contexte inédit. Exemple : après このズボンはいくらですか。, demander le prix d'une chemise ou d'un sac, comprendre la réponse du vendeur ou compléter un dialogue. Employer le vocabulaire déjà étudié ; fournir la traduction des nouveaux mots indispensables. Utiliser un japonais naturel et adapté au niveau. Les contenus sont structurés et vérifiables, non générés à la volée par une API IA.

## 9. Correction
Après chaque réponse d'entraînement, afficher le résultat, la réponse attendue, une explication courte, la règle concernée et les variantes acceptées. Normaliser espaces, ponctuation facultative, largeur Unicode, variantes romaji et équivalences kana/kanji lorsque pertinentes. Ne pas masquer les erreurs de particules, dakuten, voyelles longues ou petits kana lorsqu'elles sont évaluées. Pour les traductions libres, accepter plusieurs formulations et signaler les réponses non reconnues sans les déclarer nécessairement fausses. Correction déterministe, sans service externe.

## 10. Micro-examens
Un examen par leçon, accessible même sans entraînement préalable. Environ 5 à 10 questions ciblant compréhension, vocabulaire, grammaire et construction de phrases, dont au moins une application inédite. Corrections uniquement à la fin. Afficher score, bonnes réponses, erreurs, explications, notions à revoir, liens vers la leçon et les révisions, bouton recommencer. Seuil configurable de 80 % par défaut. Conserver toutes les tentatives et le meilleur score ; varier les questions si le corpus le permet.

## 11. Hiragana
Conserver et améliorer l'écriture existante. Couvrir les 46 caractères de base, dakuten, handakuten, petits や/ゆ/よ, petit っ et particularités de lecture. Tracé souris, doigt et stylet ; modèle, ordre et direction des traits, modes guidé et libre, effacement, annulation et validation. Utiliser des références vectorielles si nécessaire ; tolérer les variations naturelles. Ne pas présenter une comparaison approximative comme une reconnaissance fiable.

Lecture dans les deux sens : kana vers transcription, transcription vers kana, reconnaissance parmi plusieurs choix et identification audio si disponible. Lire des mots composés exclusivement de caractères déjà étudiés : いぬ, ねこ, さかな, くるま, みず, etc.

## 12. Katakana
Même parcours complet que les hiragana, avec les 46 caractères de base, dakuten, handakuten, combinaisons, voyelles longues ー, petit ッ et combinaisons d'emprunts étrangers. Exemples naturels : カメラ, テレビ, ホテル, コーヒー, コンピューター. Mutualiser les composants, algorithmes et logique de progression des deux syllabaires.

## 13. Audio
Utiliser si possible la synthèse vocale native avec une voix japonaise pour les kana, mots, exemples, dialogues et exercices auditifs. Vérifier la disponibilité réelle des voix ; proposer une alternative textuelle ou désactiver proprement l'audio si indisponible.

## 14. Progression et persistance
Enregistrer leçons consultées/terminées, exercices, réponses, résultats et tentatives d'examens, kana étudiés/maîtrisés, erreurs récurrentes, dernière activité et préférences. Persistance après fermeture et actualisation. Versionner le schéma et prévoir les migrations. Export/import validé de la progression et réinitialisation avec confirmation. Ne pas confondre stockage local et synchronisation multi-appareils.

## 15. Révisions
Réviser les erreurs d'exercices et d'examens, vocabulaire, grammaire et kana confondus. Répétition espacée simple, transparente et déterministe : les notions échouées reviennent plus souvent que les notions maîtrisées.

## 16. Mobile-first et responsive
Compatible iOS, Android, tablette et ordinateur. Sur mobile : navigation inférieure accessible au pouce, leçons sur une colonne, cibles tactiles confortables (viser 44 px), saisie adaptée au clavier virtuel, canvas large, safe areas iOS, portrait/paysage et aucun débordement horizontal involontaire. Sur desktop : navigation latérale, contenu central, sommaire si utile et navigation clavier.

Canvas : Pointer Events, gestion du devicePixelRatio, proportions stables, redimensionnement sans perte des tracés, gestion pointercancel, empêcher le défilement uniquement dans la zone de tracé, compatibilité Safari iOS. Tester les largeurs 320, 375, 390, 430, 768, 1024 et 1440 px.

## 17. Interface sans AI slop
Première version sobre, lisible et fonctionnelle. Supprimer slogans, introductions creuses, badges décoratifs, dégradés, glassmorphism, emojis excessifs, cartes imbriquées, animations inutiles, statistiques fictives, gamification sans intérêt et textes répétitifs. Chaque texte doit enseigner, donner une consigne, expliquer une réponse, informer ou permettre de naviguer. Polices compatibles japonais, contrastes, focus visible, labels et erreurs accessibles.

## 18. Navigation principale
- Accueil : reprendre la dernière leçon, progression réelle et révisions.
- Cours : leçons ordonnées, exercices et examens.
- Kana : hiragana et katakana, écriture, lecture et reconnaissance.
- Révisions : erreurs, vocabulaire, grammaire et kana.
- Progression : historique, résultats, notions maîtrisées.
- Paramètres : préférences et gestion des données.

Aucune donnée fictive pour remplir les pages.

## 19. Couverture du PDF
Créer `docs/PDF_COVERAGE.md` avec un tableau : page, leçon, type, identifiant original, identifiant applicatif, statut, commentaire. Statuts : intégré, adapté en exercice interactif, support visuel intégré, illisible, non intégré avec justification. Créer `src/content/source-manifest.json` exploitable automatiquement. Détecter les exercices sans leçon, références inexistantes, leçons sans examen, identifiants dupliqués, réponses manquantes et contenus non référencés. Vérifier manuellement la correspondance avec toutes les pages. Ne pas déclarer l'intégration terminée avant traitement de tous les éléments lisibles.

## 20. Tests et validation
Tests unitaires : normalisation japonaise, correction, scores, progression, validation des données, sélection des mots selon les kana étudiés et répétition espacée. Tests composants : formulaires, corrections, résultats, interactions tactiles.

Tests end-to-end : ouvrir et lire une leçon, lancer les exercices, répondre juste et faux, consulter les corrections, passer un examen, consulter les résultats, revenir aux notions à revoir, actualiser et vérifier la persistance, tracer un hiragana puis un katakana, faire un exercice de lecture et utiliser l'application en résolution mobile. Tester l'accès direct à l'examen sans entraînement et l'absence de correction avant la fin.

Exécuter lint, typecheck, tests et build de production. Corriger les erreurs. Distinguer les tests exécutés des vérifications restant à faire, notamment sur un véritable iPhone.

## 21. Ordre d'implémentation
1. Audit et lecture exhaustive du PDF.
2. Architecture Next.js, modèles, navigation et persistance.
3. Intégration des contenus pédagogiques.
4. Moteur d'exercices et corrections.
5. Micro-examens.
6. Hiragana et katakana.
7. Progression et révisions.
8. Validation responsive (mobile-first dès les premières phases).
9. Tests, couverture et documentation.

Si le volume du PDF impose plusieurs phases, maintenir un état précis dans `docs/IMPLEMENTATION.md` et poursuivre méthodiquement.

## 22. Contraintes impératives
Pas de simple démonstration, de leçons génériques, de boutons factices, de TODO sur les fonctionnalités principales, de contenu inventé pour les pages illisibles, de suppression injustifiée des fonctionnalités utiles ou de destruction des données existantes. Ne pas complexifier inutilement l'architecture ni privilégier le design. Ne pas s'arrêter au plan.

## 23. Livrables et critères de fin
Application Next.js fonctionnelle et responsive, totalité du contenu lisible du PDF, exercices originaux et complémentaires corrigés, micro-examen par leçon, parcours complets hiragana/katakana avec écriture et lecture, progression persistante, révisions, tests automatisés, documentation technique, rapport de couverture et README d'installation/lancement.

Fournir un bilan des fonctionnalités implémentées, fichiers modifiés, tests réellement exécutés et limitations restantes.

**Commence maintenant par analyser le repository et le PDF, puis passe directement à l'implémentation. La finalité est une véritable application pédagogique, pas une vitrine visuellement attractive mais vide.**
