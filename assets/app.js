// Logique du chrono et de l'UI. Dépend de assets/programs.js (window.PROGRAMS).
(function () {
  const STORAGE_KEY = "coach-seance-state-v1";
  const PROGRAMS_KEY = "coach-seance-programs-v1";
  const DEFAULT_TIMINGS = { work: 40, rest: 45 };
  const APP_VERSION = "1.3.0"; // doit correspondre à version.txt

  // Anti-cache iOS : si le site déployé est plus récent que la version en cache,
  // on purge tous les caches et on recharge.
  async function checkVersion() {
    try {
      const res = await fetch("version.txt", { cache: "no-store" });
      const v = (await res.text()).trim();
      if (v && v !== APP_VERSION) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        location.reload(true);
      }
    } catch (e) {}
  }

  let session = "A";
  let idx = 0;
  let done = new Set();
  let timerId = null;
  let remaining = 0;
  let running = false;
  let autoMode = true;
  let soundOn = true;
  let theme = "auto"; // "auto" | "dark" | "light"
  let timings = { ...DEFAULT_TIMINGS };
  let audioCtx = null;
  let wakeLock = null;
  let sessionStartedAt = null;
  let summaryShown = false;
  let lastElapsedMin = 0;
  const SHORTCUT_NAME = "Coach Séance Santé";
  // shortcuts:// n'existe que sur iOS : le bouton Santé n'a de sens que là-bas
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const $ = (id) => document.getElementById(id);

  // --- Persistance -----------------------------------------------------------

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        session, idx, done: [...done], autoMode, soundOn, theme, timings, sessionStartedAt
      }));
    } catch (e) {}
  }

  function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && PROGRAMS[s.session]) {
          session = s.session;
          idx = Math.min(s.idx || 0, PROGRAMS[session].length - 1);
          done = new Set(Array.isArray(s.done) ? s.done : []);
          autoMode = s.autoMode !== false;
          soundOn = s.soundOn !== false;
          if (["auto", "dark", "light"].includes(s.theme)) theme = s.theme;
          if (s.timings && typeof s.timings.work === "number" && typeof s.timings.rest === "number") {
            timings = { work: s.timings.work, rest: s.timings.rest };
          }
          if (typeof s.sessionStartedAt === "number") sessionStartedAt = s.sessionStartedAt;
        }
      }
    } catch (e) {}
    // Séances importées (JSON) persistées à part
    try {
      const rawP = localStorage.getItem(PROGRAMS_KEY);
      if (rawP) {
        const custom = JSON.parse(rawP);
        for (const k of Object.keys(custom)) {
          if (validSteps(custom[k])) PROGRAMS[k] = custom[k];
        }
      }
    } catch (e) {}
  }

  function saveCustomPrograms() {
    try {
      const custom = {};
      for (const k of Object.keys(PROGRAMS)) {
        if (!"ABCDE".includes(k)) custom[k] = PROGRAMS[k];
      }
      localStorage.setItem(PROGRAMS_KEY, JSON.stringify(custom));
    } catch (e) {}
  }

  // --- Thème ------------------------------------------------------------------

  function applyTheme() {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = theme;
    const label = { auto: "🌓 Thème : auto", dark: "🌙 Thème : sombre", light: "☀️ Thème : clair" }[theme];
    $("btnTheme").textContent = label;
  }

  // --- Wake lock (écran allumé pendant le chrono) -----------------------------

  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      }
    } catch (e) {}
  }

  function releaseWakeLock() {
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && running) requestWakeLock();
  });

  // --- Audio + vibration ------------------------------------------------------

  function beep(freq, duration) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.3, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      o.start(); o.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  function buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
  }

  // --- Chrono -----------------------------------------------------------------

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
  }

  function list() { return PROGRAMS[session]; }
  function currentStep() { return list()[idx]; }

  // Les étapes "timed" utilisent les réglages utilisateur (travail/repos éditables)
  function stepSeconds(step) {
    if (step.timed && timings[step.timed] > 0) return timings[step.timed];
    return step.seconds;
  }

  function stopTimer(silent) {
    if (timerId) { clearInterval(timerId); timerId = null; }
    running = false;
    releaseWakeLock();
    if (!silent) { render(); save(); }
  }

  function startTimer(seconds) {
    const step = currentStep();
    if (done.size === 0 && idx === 0) sessionStartedAt = Date.now();
    remaining = seconds !== undefined ? seconds : stepSeconds(step);
    running = true;
    requestWakeLock();
    beep(880, 0.15);
    timerId = setInterval(() => {
      remaining--;
      if (remaining <= 3 && remaining > 0) beep(660, 0.08);
      if (remaining <= 0) {
        stopTimer(true);
        beep(1000, 0.4);
        buzz([120, 60, 120]);
        done.add(idx);
        if (autoMode && idx < list().length - 1) {
          idx++;
          // ne jamais lancer de chrono sur l'étape "Séance terminée"
          if (currentStep().kind !== "done") { startTimer(); return; }
        }
        render(); save();
        return;
      }
      render();
    }, 1000);
    render(); save();
  }

  function next() {
    stopTimer(true);
    if (idx < list().length - 1) {
      done.add(idx);
      idx++;
      if (running) startTimer(); else { render(); save(); }
    } else { done.add(idx); render(); save(); }
  }

  function prev() {
    stopTimer(true);
    if (idx > 0) { idx--; done.delete(idx); }
    render(); save();
  }

  function switchSession(s) {
    stopTimer(true);
    session = s;
    resetProgress();
    render(); save();
  }

  // Remet la séance en cours à zéro (sans changer de programme)
  function resetProgress() {
    idx = 0;
    done = new Set();
    sessionStartedAt = null;
    summaryShown = false;
    $("summaryOverlay").hidden = true;
  }

  // --- Synthèse de fin de séance ----------------------------------------------

  function showSummary() {
    if (summaryShown) return;
    summaryShown = true;
    // Si la séance a été reprise en cours (sessionStartedAt inconnu), on estime
    // la durée comme la somme des durées des étapes : la synthèse s'affiche toujours.
    const elapsed = sessionStartedAt
      ? Math.round((Date.now() - sessionStartedAt) / 1000)
      : list().slice(0, -1).reduce((acc, s) => acc + stepSeconds(s), 0);
    lastElapsedMin = Math.max(1, Math.round(elapsed / 60));
    const n = list().length - 1;
    const date = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    $("summaryStats").innerHTML =
      `Séance <strong>${session}</strong> du ${date}<br>` +
      `Durée totale : <strong>${fmt(elapsed)}</strong><br>` +
      `Étapes : <strong>${n}</strong> · Bips ${soundOn ? "ON" : "OFF"}`;
    $("btnHealth").style.display = isIOS ? "" : "none";
    $("summaryOverlay").hidden = false;
  }

  // Ouvre le raccourci Shortcuts "Coach Séance Santé" (option 1, validée) :
  // une PWA ne peut pas écrire dans l'app Santé, le raccourci s'en charge.
  function logToHealth() {
    const input = `Séance ${session}, ${lastElapsedMin} min`;
    const url = "shortcuts://x-callback-url/run-shortcut?name=" +
      encodeURIComponent(SHORTCUT_NAME) +
      "&input=" + encodeURIComponent(input) +
      "&x-success=" + encodeURIComponent(location.origin + location.pathname);
    window.location.href = url;
  }

  // --- Export / import JSON ---------------------------------------------------

  function validSteps(steps) {
    return Array.isArray(steps) && steps.length > 1 && steps.every(s =>
      s && typeof s.name === "string" && s.name.length > 0 &&
      ["work", "rest", "done"].includes(s.kind) &&
      (s.kind === "done" || (typeof s.seconds === "number" && s.seconds > 0))
    );
  }

  function exportSession() {
    const payload = {
      app: "coach-seance",
      version: 1,
      exportedAt: new Date().toISOString(),
      program: session,
      timings,
      steps: list()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `coach-seance-${session}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importSession(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const key = String(data.program || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
        if (!key || !validSteps(data.steps)) throw new Error("format invalide");
        PROGRAMS[key] = data.steps.map(s => ({
          block: String(s.block || "Bloc 1"),
          name: s.name,
          detail: String(s.detail || ""),
          kind: s.kind,
          seconds: s.kind === "done" ? 0 : s.seconds,
          ...(s.timed ? { timed: s.timed } : {})
        }));
        if (!document.querySelector(`.tab[data-prog="${key}"]`)) {
          const b = document.createElement("button");
          b.className = "tab";
          b.dataset.prog = key;
          b.textContent = key;
          b.onclick = () => switchSession(key);
          $("tabs").appendChild(b);
        }
        saveCustomPrograms();
        switchSession(key);
        alert(`Séance "${key}" importée.`);
      } catch (e) {
        alert("Import impossible : fichier JSON de séance invalide.");
      }
    };
    reader.readAsText(file);
  }

  // --- Raccourci Siri / URL actions -------------------------------------------
  // ?action=start|pause|next&prog=A
  function handleUrlActions() {
    const p = new URLSearchParams(location.search);
    if (!p.has("action") && !p.has("prog")) return;
    const prog = (p.get("prog") || "").toUpperCase();
    if (prog && PROGRAMS[prog]) switchSession(prog);
    const action = p.get("action");
    if (action === "start" && currentStep().kind !== "done") startTimer();
    else if (action === "pause" && running) stopTimer();
    else if (action === "next") next();
    history.replaceState(null, "", location.pathname);
  }

  // --- Rendu ------------------------------------------------------------------

  function render() {
    const step = currentStep();
    document.querySelectorAll(".tab").forEach(t =>
      t.classList.toggle("active", t.dataset.prog === session));
    $("blockLabel").textContent = step.block;
    $("exName").textContent = step.name;
    $("exDetail").textContent = step.detail;

    const timerEl = $("timer");
    timerEl.classList.remove("rest", "work", "idle", "finished");

    if (step.kind === "done") {
      timerEl.textContent = "TERMINÉ";
      timerEl.classList.add("finished");
      $("btnMain").textContent = "Recommencer";
      $("phaseHint").textContent = "Séance terminée. Cardio zone 2 un autre jour.";
      showSummary();
    } else if (!running) {
      timerEl.classList.add("idle");
      timerEl.textContent = fmt(stepSeconds(step));
      $("btnMain").textContent = "Démarrer";
      $("phaseHint").textContent = step.kind === "rest"
        ? "Repos : respire, prépare la paire suivante."
        : "Fenêtre de " + stepSeconds(step) + " s pour ta série. Termine avant ? Clique Suivant.";
    } else {
      timerEl.classList.add(step.kind === "rest" ? "rest" : "work");
      timerEl.textContent = fmt(remaining);
      $("btnMain").textContent = "Pause";
      $("phaseHint").textContent = (autoMode ? "Auto : " : "") +
        (step.kind === "rest" ? "Repos en cours..." : "Série en cours. Fin du chrono = étape suivante.");
    }

    $("steps").innerHTML = list().map((s, i) => {
      let cls = "step";
      if (i < idx || (i === idx && done.has(i) && !running)) cls += " done";
      else if (i === idx) cls += " current";
      return `<li class="${cls}"><span>${i + 1}. ${s.name}</span><small>${s.block.replace("Bloc ", "B")}</small></li>`;
    }).join("");

    $("progress").style.width = Math.round((idx / (list().length - 1)) * 100) + "%";
    $("btnPrev").disabled = idx === 0;
    $("btnNext").disabled = idx === list().length - 1;
    $("btnAuto").textContent = "⚡ Enchaînement auto " + (autoMode ? "ON" : "OFF");
    $("btnAuto").classList.toggle("off", !autoMode);
    $("btnSound").textContent = soundOn ? "🔊 Bips ON" : "🔇 Bips OFF";
    $("btnSound").classList.toggle("off", !soundOn);
    $("inpWork").value = timings.work;
    $("inpRest").value = timings.rest;
  }

  // --- Événements -------------------------------------------------------------

  function bindTabs() {
    document.querySelectorAll(".tab").forEach(t => {
      if (!t.dataset.bound) { t.dataset.bound = "1"; t.onclick = () => switchSession(t.dataset.prog); }
    });
  }

  $("btnMain").onclick = () => {
    if (currentStep().kind === "done") { switchSession(session); return; }
    if (running) stopTimer(); else startTimer();
  };
  $("btnPrev").onclick = prev;
  $("btnNext").onclick = next;
  $("btnStop").onclick = () => { stopTimer(true); resetProgress(); render(); save(); };
  $("btnAuto").onclick = () => { autoMode = !autoMode; render(); save(); };
  $("btnSound").onclick = () => { soundOn = !soundOn; render(); save(); };
  $("btnTheme").onclick = () => {
    theme = theme === "auto" ? "light" : theme === "light" ? "dark" : "auto";
    applyTheme(); save(); render();
  };
  $("btnSettings").onclick = () => {
    const c = $("settingsCard");
    c.hidden = !c.hidden;
    render();
  };
  $("btnSaveTimings").onclick = () => {
    const w = parseInt($("inpWork").value, 10);
    const r = parseInt($("inpRest").value, 10);
    if (w >= 5 && w <= 600) timings.work = w;
    if (r >= 5 && r <= 600) timings.rest = r;
    if (!running) stopTimer(true);
    render(); save();
  };
  $("btnResetTimings").onclick = () => {
    timings = { ...DEFAULT_TIMINGS };
    if (!running) stopTimer(true);
    render(); save();
  };
  $("btnExport").onclick = exportSession;
  $("btnImport").onclick = () => $("fileImport").click();
  $("fileImport").onchange = (e) => {
    if (e.target.files && e.target.files[0]) importSession(e.target.files[0]);
    e.target.value = "";
  };
  $("btnCloseSummary").onclick = () => { $("summaryOverlay").hidden = true; };
  $("btnRestart").onclick = () => switchSession(session);
  $("btnHealth").onclick = logToHealth;

  // --- Init -------------------------------------------------------------------

  restore();
  bindTabs();
  applyTheme();
  render();
  handleUrlActions();
  checkVersion();
})();
