# Coach Séance 💪

Suivi de séance full body (kettlebell + poids du corps) avec chrono intégré.

Sert à la salle, depuis l'écran d'accueil d'un iPhone. **Fonctionne hors ligne.**

## Séances

- **Séance A** : squat goblet, pompes, rowing 1 bras, fentes, gainage, élévations
- **Séance B** : swing, développé militaire, tractions/rows, squats bulgares, gainage latéral, curl/triceps
- **Séance C** : poids du corps
- **Séance D** : kettlebell
- **Séance E** : rééducation du genou

Format : supersets alternés, 30 min par séance, 2x/semaine.

## Fonctionnalités

- Chrono avec enchaînement automatique des étapes
- Bips sonores + vibration aux transitions
- Écran qui reste allumé pendant le chrono (wake lock)
- Progression et options sauvegardées localement (localStorage)
- PWA installable, fonctionnelle hors ligne (service worker)
- Mode sombre / clair (suit le système, bascule manuelle dans ⚙️ Réglages)
- Temps de travail / repos éditables dans ⚙️ Réglages
- Export / import d'une séance en JSON (⚙️ Réglages)
- Écran de synthèse en fin de séance (durée totale, nombre d'étapes)

## Raccourci Siri

Ouvrir l'app Shortcuts → nouveau raccourci → action « Ouvrir une URL » avec :

```
https://lucsapin.github.io/coach-seance/?action=start&prog=A
```

Actions disponibles : `start`, `pause`, `next` ; paramètre `prog` = A à E.
Dire « Dis Siri, lance ma séance » au raccourci nommé ainsi.

## Ajouter la séance à l'app Santé

En fin de séance, le bouton **❤️ Ajouter à Santé** ouvre l'app Raccourcis
(une PWA ne peut pas écrire directement dans l'app Santé). Il faut créer une
fois le raccourci suivant :

1. Ouvrir l'app **Raccourcis** → créer un raccourci nommé exactement
   `Coach Séance Santé`
2. Action **Nombre** sur l'entrée du raccourci (pour extraire les minutes)
3. Action **Ajouter un entraînement** (Santé) :
   - Type : *Renforcement musculaire traditionnel*
   - Durée : le résultat de l'action Nombre
   - Date : maintenant

Le bouton de synthèse passe alors la durée de la séance en entrée du raccourci.

## Structure

```
├── index.html            # page unique
├── manifest.webmanifest  # PWA
├── sw.js                 # service worker (offline)
├── assets/               # style.css, programs.js (données), app.js (logique)
└── context/              # contexte, roadmap, décisions
```

## Site

Disponible sur GitHub Pages : https://lucsapin.github.io/coach-seance/

## Installation sur iPhone

Ouvrir le site dans Safari, bouton Partager, puis "Sur l'écran d'accueil". L'application s'ouvre en plein écran, sans barre de navigation.

## Licence

Fait pour l'usage personnel.
