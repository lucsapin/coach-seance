// Logique du chrono et de l'UI. Dépend de assets/programs.js (window.PROGRAMS).
(function () {
  const STORAGE_KEY = "coach-seance-state-v1";

  let session = "A";
  let idx = 0;
  let done = new Set();
  let timerId = null;
  let remaining = 0;
  let running = false;
  let autoMode = true;
  let soundOn = true;
  let audioCtx = null;
  let wakeLock = null;

  const $ = (id) => document.getElementById(id);

  // --- Persistance -----------------------------------------------------------

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        session, idx, done: [...done], autoMode, soundOn
      }));
    } catch (e) {}
  }

  function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s && PROGRAMS[s.session]) {
        session = s.session;
        idx = Math.min(s.idx || 0, PROGRAMS[session].length - 1);
        done = new Set(Array.isArray(s.done) ? s.done : []);
        autoMode = s.autoMode !== false;
        soundOn = s.soundOn !== false;
      }
    } catch (e) {}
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

  function stopTimer(silent) {
    if (timerId) { clearInterval(timerId); timerId = null; }
    running = false;
    releaseWakeLock();
    if (!silent) { render(); save(); }
  }

  function startTimer(seconds) {
    const step = currentStep();
    remaining = seconds !== undefined ? seconds : step.seconds;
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
          startTimer(); // enchaînement automatique
          return;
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
    idx = 0;
    done = new Set();
    render(); save();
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
    } else if (!running) {
      timerEl.classList.add("idle");
      timerEl.textContent = fmt(step.seconds);
      $("btnMain").textContent = "Démarrer";
      $("phaseHint").textContent = step.kind === "rest"
        ? "Repos : respire, prépare la paire suivante."
        : "Fenêtre de " + step.seconds + " s pour ta série. Termine avant ? Clique Suivant.";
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
  }

  // --- Événements -------------------------------------------------------------

  document.querySelectorAll(".tab").forEach(t =>
    t.onclick = () => switchSession(t.dataset.prog));

  $("btnMain").onclick = () => {
    if (currentStep().kind === "done") { switchSession(session); return; }
    if (running) stopTimer(); else startTimer();
  };
  $("btnPrev").onclick = prev;
  $("btnNext").onclick = next;
  $("btnAuto").onclick = () => { autoMode = !autoMode; render(); save(); };
  $("btnSound").onclick = () => { soundOn = !soundOn; render(); save(); };

  // --- Init -------------------------------------------------------------------

  restore();
  render();
})();
