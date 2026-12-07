# Roadmap

## Fait (v1.1)

- [x] Split du monolithe `index.html` en `assets/style.css` / `assets/programs.js` / `assets/app.js`
- [x] PWA offline : `manifest.webmanifest` + `sw.js` (cache app shell)
- [x] Persistance de l'état (séance, étape, options) dans `localStorage`
- [x] Wake Lock : l'écran reste allumé pendant le chrono
- [x] Vibration en plus des bips à la fin des étapes
- [x] Correction de la grille des onglets (5 onglets sur 2 colonnes → auto-fit)
- [x] Dossier `context/` (ce fichier, `project.md`, `decisions.md`)

## À venir (par ordre de priorité)

- [ ] Historique des séances terminées (date + programme, stocké en localStorage)
- [ ] Mode sombre/clair (préférence système via `prefers-color-scheme`)
- [ ] Édition des temps de repos/travail par programme sans toucher au code
- [ ] Export/import de la configuration (JSON)
- [ ] Raccourci Siri / raccourci iOS pour démarrer la séance en cours
- [ ] Écran de synthèse en fin de séance (temps total, étapes faites)

## Non prévu

- Backend, comptes utilisateurs, synchro multi-appareils (hors scope usage perso).
