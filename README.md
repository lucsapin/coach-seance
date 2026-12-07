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

Actions disponibles : `start`, `pause`, `next`.

### Choisir quelle séance lancer

C'est le paramètre `prog` à la fin de l'URL qui décide (A par défaut dans
l'exemple ci-dessus). Il suffit de changer la lettre :

| Séance | URL |
|---|---|
| A · KB + PDC | `?action=start&prog=A` |
| B · KB + PDC | `?action=start&prog=B` |
| C · Poids du corps | `?action=start&prog=C` |
| D · Kettlebell | `?action=start&prog=D` |
| E · Rééduc genou | `?action=start&prog=E` |

Astuce : créer **un raccourci par séance** (ex. « Lance séance B ») avec chacun
son URL, ou un seul raccourci avec un menu A/B/C/D/E (recette ci-dessous).

### Raccourci avec menu de choix (A/B/C/D/E)

1. App **Raccourcis** → « + » → nommer le raccourci (ex. « Coach Séance »)
2. Action **Choisir dans une liste** → saisir les 5 éléments : `A`, `B`, `C`, `D`, `E`
3. Sous chaque élément (ou via une action **Si** par choix), action
   **Ouvrir une URL** avec :
   - choix A → `https://lucsapin.github.io/coach-seance/?action=start&prog=A`
   - choix B → `...?action=start&prog=B` (idem C, D, E)

   Version compacte : une seule action **Ouvrir une URL** avec l'URL
   `https://lucsapin.github.io/coach-seance/?action=start&prog=` suivie de la
   variable « Résultat de la liste » (le raccourci colle A/B/C/D/E derrière).
4. « Exécuter » pour tester, puis « Dis Siri, coach séance ».

### Erreur « conversion de format RTF en URL »

Si Raccourcis refuse d'ouvrir l'URL (la concaténation texte + variable produit
du texte riche RTF), la méthode qui marche à coup sûr :

- **Solution 0 (testée, recommandée)** : action **Texte** avec le champ
  `https://lucsapin.github.io/coach-seance/?action=start&prog=` + la variable
  « Élément sélectionné » → action **Convertir en URL** (Rechercher « convertir
  en URL » dans la galerie d'actions) avec la sortie du Texte → action
  **Ouvrir une URL** avec cette URL convertie.

Sinon :

- **Solution 1 (recommandée)** : remplacer « Ouvrir une URL » par une action
  **URL** : protocole `https`, hôte `lucsapin.github.io`, chemin `coach-seance/`,
  puis touche « Ajouter un paramètre d'URL » (ligne qui apparaît sous le chemin,
  ou déplie l'action) : clé `action` = `start`, puis un second paramètre clé
  `prog` = variable « Choisir dans la liste ». L'action URL fabrique un vrai
  lien, puis « Ouvrir une URL » avec cette sortie.
- **Solution 1 bis (plus simple)** : action **Texte** dont le champ contient
  `https://lucsapin.github.io/coach-seance/?action=start&prog=` suivi de la
  variable de la liste, puis « Ouvrir une URL » avec la sortie de l'action
  Texte (texte brut = URL valide).
  une URL » : le champ contient `https://lucsapin.github.io/coach-seance/?action=start&prog=`
  + la variable. La sortie de l'action Texte est du texte brut, accepté comme URL.
- **Solution 3 (sans variable)** : ignorer la liste et prévoir 5 blocs « Si le
  choix = A/B/C/D/E » avec chacun une URL écrite en dur — aucun formatage, ça marche à coup sûr.

Les séances importées en JSON (clé personnalisée) sont aussi acceptables dans
`prog`.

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
