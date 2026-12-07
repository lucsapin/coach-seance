# Contexte projet — Coach Séance

## Qu'est-ce que c'est ?

PWA (app mobile installable) de suivi de séances de sport full body avec chrono
integré. Cible : iPhone, ouvert depuis l'écran d'accueil, plein écran, utilisable
à la salle (donc souvent hors ligne ou avec un réseau faible).

## Stack

- 100 % front statique : HTML + CSS + JS vanilla, zéro build, zéro dépendance.
- Hébergé sur GitHub Pages (racine du dépôt) : https://lucsapin.github.io/coach-seance/
- Auth GitHub pour pousser : token dans `.env` (`GITHUB_TOKEN`), jamais commité.

## Principes directeurs

1. **Zéro build** : le site doit rester servi tel quel par GitHub Pages.
2. **Offline-first** : tout doit marcher sans réseau (service worker + cache).
3. **Mobile-first** : écran tactile, gros boutons, écran qui reste allumé pendant le chrono.
4. **Français** : toute l'UI est en français.
5. **Usage perso** : pas de compte, pas de backend, données locales uniquement (localStorage).

## Structure du dépôt

```
├── index.html              # page unique (GitHub Pages sert la racine)
├── manifest.webmanifest    # métadonnées PWA
├── sw.js                   # service worker (cache app shell, offline)
├── assets/
│   ├── style.css           # styles
│   ├── programs.js         # données des séances (PROGRAMS)
│   └── app.js              # logique chrono + UI
├── context/                # contexte, roadmap, décisions (ce dossier)
├── README.md
├── .env.example            # variables attendues (.env est gitignoré)
└── .gitignore
```

## Sessions disponibles

5 programmes : A et B (KB + poids du corps, supersets), C (poids du corps),
D (kettlebell), E (rééducation genou). Voir `assets/programs.js`.
