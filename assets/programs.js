// Données des séances. Constantes de timing en secondes.
window.REST = 45;
window.WORK = 40; // fenêtre pour effectuer la série

// Construit un bloc en superset : n paires exA/exB, repos après chaque paire sauf la dernière
function pair(block, n, aName, aDetail, bName, bDetail, restSec) {
  const steps = [];
  for (let i = 1; i <= n; i++) {
    const serie = n > 1 ? "Série " + i + " - " : "";
    steps.push({ block, name: aName, detail: serie + aDetail, kind: "work", seconds: window.WORK, timed: "work" });
    steps.push({ block, name: bName, detail: serie + bDetail, kind: "work", seconds: window.WORK, timed: "work" });
    if (i < n) steps.push({ block, name: "Repos superset", detail: restSec + " s", kind: "rest", seconds: restSec, timed: "rest" });
  }
  return steps;
}

// Bloc simple : exercices seuls qui s'enchaînent (pas de vraie pause)
function single(block, name, detail, seconds) {
  return [{ block, name, detail, kind: "work", seconds: seconds }];
}

const DONE_STEP = { block: "Fin", name: "Séance terminée", detail: "Étirements 2 min, hydratation", kind: "done" };

window.PROGRAMS = {
  A: [
    ...pair("Bloc 1", 4, "Squat goblet", "8 reps, KB au buste", "Pompes", "8-12 reps"),
    ...pair("Bloc 2", 3, "Rowing KB 1 bras", "10 reps par bras", "Fentes marchées", "10 reps par jambe, KB en main"),
    ...single("Bloc 3", "Gainage", "3 x 40 s (20 s de micro-repos)", 160),
    ...single("Bloc 3", "Élévations latérales", "2 x 12-15, KB ou charge légère", 80),
    DONE_STEP
  ],
  B: [
    ...pair("Bloc 1", 4, "Swing kettlebell", "10 reps", "Développé militaire", "6-8 reps par bras"),
    ...pair("Bloc 2", 3, "Tractions / Rows KB", "8-10 reps", "Squats bulgares", "8-10 reps par jambe, KB"),
    ...single("Bloc 3", "Gainage latéral", "3 x 30 s par côté (micro-repos)", 200),
    ...single("Bloc 3", "Curl + Triceps KB", "Superset : 2 x 12 chacun", 100),
    DONE_STEP
  ],
  C: [
    ...pair("Bloc 1", 4, "Squat poids du corps", "15 reps", "Pompes", "8-12 reps"),
    ...pair("Bloc 2", 3, "Fentes alternées", "12 reps par jambe", "Rowing inversé / Superman", "12 reps (sous une table ou au sol)"),
    ...single("Bloc 3", "Gainage", "3 x 40 s (20 s de micro-repos)", 160),
    ...single("Bloc 3", "Dips sur chaise + Mountain climbers", "2 x 12 dips puis 20 climbers", 100),
    DONE_STEP
  ],
  D: [
    ...pair("Bloc 1", 4, "Swing kettlebell", "10 reps", "Squat goblet", "8 reps, KB au buste"),
    ...pair("Bloc 2", 3, "Clean & Press", "5 reps par bras", "Rowing KB 1 bras", "10 reps par bras"),
    ...pair("Bloc 3", 3, "Soulevé de terre sumo", "10 reps, KB au sol", "Gainage lateral KB", "30 s par côté"),
    DONE_STEP
  ],
  E: [
    // Échauffement poids du corps
    { block: "Échauffement", name: "Vélo ou marche", detail: "5 min, allure douce, genoux lubrifiés", kind: "work", seconds: 300 },
    { block: "Échauffement", name: "Mobilisation rotule", detail: "Glisse la rotule doucement gauche/droite et haut/bas, 30 s", kind: "work", seconds: 30 },
    { block: "Échauffement", name: "Extensions de genou assis", detail: "10 extensions lentes, sans charge, pied relâché", kind: "work", seconds: 60 },
    { block: "Échauffement", name: "Mini-squats", detail: "10 squats amplitude partielle, dos au mur si besoin", kind: "work", seconds: 60 },
    { block: "Échauffement", name: "Marche sur place", detail: "1 min, appuis contrôlés, genou aligné sur le pied", kind: "work", seconds: 60 },

    // Renforcement machines, séries longues charges légères
    { block: "Renforcement", name: "Presse à cuisses", detail: "3 x 15, charge légère, amplitude sans douleur, 45 s de pause entre séries", kind: "work", seconds: 240 },
    { block: "Renforcement", name: "Leg extension", detail: "3 x 12, monte lent, redescent 3 s, sans verrouiller le genou en haut", kind: "work", seconds: 210 },
    { block: "Renforcement", name: "Leg curl (ischio-jambiers)", detail: "3 x 12, ischios = stabilisateurs clés de la rotule", kind: "work", seconds: 210 },
    { block: "Renforcement", name: "Abducteurs (machine ou bande)", detail: "3 x 15 par côté, gainage latéral de hanche", kind: "work", seconds: 210 },

    // Équilibre et proprioception
    { block: "Équilibre", name: "Appui monopodal", detail: "3 x 30 s par jambe, yeux ouverts, genou légèrement fléchi", kind: "work", seconds: 200 },
    { block: "Équilibre", name: "Appui monopodal, yeux fermés", detail: "3 x 20 s par jambe, à côté d'un support pour sécurité", kind: "work", seconds: 150 },
    { block: "Équilibre", name: "Fentes très courtes", detail: "2 x 8 par jambe, petit pas, genou contrôlé", kind: "work", seconds: 120 },
    { block: "Équilibre", name: "Calf raises", detail: "2 x 15, montées sur pointes, appui sur un mur", kind: "work", seconds: 90 },
    DONE_STEP
  ]
};
