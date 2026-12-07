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
