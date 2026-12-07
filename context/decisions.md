# Décisions (ADR light)

## 2025-12 — Garder un site 100 % statique sans build

**Décision** : HTML/CSS/JS vanilla servis tels quels par GitHub Pages.
**Pourquoi** : le projet est un outil perso utilisé à la salle ; un build (Vite, etc.)
ajoute de la friction pour zéro bénéfice fonctionnel. Les fichiers restent éditables
directement sur téléphone si besoin.

## 2025-12 — Service worker + cache app shell

**Décision** : rendre l'app fully offline via `sw.js` (stratégie cache-first sur
l'app shell, network-fallback).
**Pourquoi** : la salle = souvent mauvaise connexion. Sans ça, l'app ne se lance pas
hors ligne alors qu'elle est installée sur l'écran d'accueil.

## 2025-12 — État local uniquement (localStorage)

**Décision** : pas de backend, la progression et les options vivent dans
`localStorage`.
**Pourquoi** : usage perso, un seul appareil. Un backend ajouterait de la complexité
sans valeur.

## 2025-12 — Wake Lock + vibration

**Décision** : demander un wake lock pendant le chrono, vibrer aux transitions.
**Pourquoi** : à la salle, l'écran qui s'éteint mid-série est le pire défaut d'une
app de chrono. `navigator.vibrate` est un fallback utile quand le son est coupé.

## 2025-12 — Intégration à l'app Santé : option 1 validée (raccourci Shortcuts)

**Décision** : pas d'API HealthKit directe, mais un bouton « Ajouter à Santé » en
fin de séance qui ouvre le raccourci Shortcuts `Coach Séance Santé` via
`shortcuts://x-callback-url/run-shortcut?...&input=<durée>`.
**Pourquoi** : HealthKit est une API native Swift/Objective-C. Une PWA ne peut ni
lire ni écrire dans l'app Santé (aucune API web équivalente, Apple ne l'expose pas
au navigateur). Parmi les deux voies possibles, l'utilisateur a validé l'option 1 :
1. ✅ **Raccourci Shortcuts** « Ajouter un entraînement » déclenché depuis le bouton
   de synthèse (choisi).
2. ❌ Une **vraie app native** (SwiftUI + HealthKit) — hors scope du projet 100 %
   statique.
**Mise en place** : recette dans le README (créer le raccourci nommé exactement
`Coach Séance Santé`, action « Ajouter un entraînement » avec la durée passée en
entrée).

## 2025-12 — Dossier `context/`

**Décision** : centraliser contexte, roadmap et décisions dans `context/` plutôt
que de tout mettre dans le README.
**Pourquoi** : garder le README orienté utilisateur, et ce dossier orienté
contributeur (moi inclus) pour reprendre le projet rapidement.
