# Roadmap

## Fait (v1.2)

- [x] Mode sombre/clair (préférence système `prefers-color-scheme` + bascule manuelle persistée)
- [x] Édition des temps de travail/repos via l'UI (sans toucher au code), persistés en localStorage
- [x] Export/import d'une séance en JSON (avec validation)
- [x] Raccourci Siri via actions URL (`?action=start&prog=A`)
- [x] Écran de synthèse en fin de séance (durée totale, nombre d'étapes)
- [x] v1.1 : split du monolithe, PWA offline (manifest + sw), persistance localStorage, wake lock, vibration, grille d'onglets, dossier `context/`

## Non fait (volontairement)

- ~~Historique des séances terminées~~ — retiré de la roadmap (pas prioritaire pour l'usage)

## À y réfléchir

- [ ] Intégration à l'app Santé (HealthKit) — voir l'analyse dans `decisions.md` : impossible nativement depuis une PWA, faisable seulement via un raccourci Shortcuts "Ajouter un entraînement"

## Idées futures

- [ ] Personnalisation complète des programmes (création de séances custom dans l'UI)
