/* Lógica pura del juego (sin DOM), para poder probarla con node. */
(function (root) {
  const XP_CORRECT = 10;
  const XP_REGION = 40;
  const XP_PERFECT = 20;
  const XP_FAST = 15;
  const FAST_AVG_MS = 12000;   // media máxima por pregunta para la misión «Veloz»
  const XP_REVIEW = 10;
  const LIVES = 3;
  const XP_PER_LEVEL = 100;
  const TITLES = ["Aspirante", "Opositor novato", "Opositor", "Letrado aprendiz", "Constitucionalista", "Maestro del Reino", "Constitucionalista Legendario"];

  const ACHIEVEMENTS = [
    { id: "first_correct", name: "Primer artículo dominado", desc: "Acierta tu primera pregunta." },
    { id: "streak10", name: "10 respuestas seguidas", desc: "Encadena 10 aciertos sin fallar." },
    { id: "master_t1", name: "Maestro del Título I", desc: "Completa la región Derechos y Libertades." },
    { id: "expert", name: "Experto Constitucional", desc: "Completa 5 regiones." },
    { id: "perfect", name: "Sin un fallo", desc: "Completa una región sin cometer ningún error." },
    { id: "fast", name: "Rayo constitucional", desc: "Completa una región con la misión Veloz." },
    { id: "review", name: "Repasador", desc: "Completa un repaso de falladas." },
    { id: "streak25", name: "Racha imparable", desc: "Encadena 25 aciertos sin fallar." },
    { id: "legend", name: "Constitucionalista Legendario", desc: "Completa las 10 regiones." }
  ];

  function levelFromXp(xp) { return 1 + Math.floor(Math.max(0, xp) / XP_PER_LEVEL); }
  function xpIntoLevel(xp) { return Math.max(0, xp) % XP_PER_LEVEL; }
  function titleForLevel(level) { return TITLES[Math.min(Math.max(level, 1), TITLES.length) - 1]; }

  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /** Elige n preguntas al azar y baraja las opciones, recalculando el índice correcto. */
  function pickRun(bank, n, rnd) {
    return shuffle(bank, rnd).slice(0, n).map(function (q) {
      const order = shuffle(q.o.map(function (_, i) { return i; }), rnd);
      return { q: q.q, art: q.art, r: q.r, o: order.map(function (i) { return q.o[i]; }), a: order.indexOf(q.a) };
    });
  }

  function newState() {
    return { version: 1, xp: 0, position: null, completed: {}, stats: {}, failed: {}, perfect: {}, fast: {}, reviewDay: null, streak: 0, bestStreak: 0, achievements: {}, sound: true };
  }

  function migrate(raw) {
    const base = newState();
    if (!raw || typeof raw !== "object") return base;
    return {
      version: 1,
      xp: Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
      position: typeof raw.position === "string" ? raw.position : null,
      completed: raw.completed && typeof raw.completed === "object" ? raw.completed : {},
      stats: raw.stats && typeof raw.stats === "object" ? raw.stats : {},
      fast: raw.fast && typeof raw.fast === "object" ? raw.fast : {},
      reviewDay: typeof raw.reviewDay === "string" ? raw.reviewDay : null,
      perfect: raw.perfect && typeof raw.perfect === "object" ? raw.perfect : {},
      failed: raw.failed && typeof raw.failed === "object" ? raw.failed : {},
      streak: Number.isFinite(raw.streak) ? raw.streak : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? raw.bestStreak : 0,
      achievements: raw.achievements && typeof raw.achievements === "object" ? raw.achievements : {},
      sound: raw.sound !== false
    };
  }

  /** Preguntas falladas aún pendientes, como objetos de pregunta con su región (r). */
  function failedQuestions(state, questions) {
    const out = [];
    Object.keys(state.failed || {}).forEach(function (rid) {
      (state.failed[rid] || []).forEach(function (text) {
        const q = (questions[rid] || []).filter(function (x) { return x.q === text; })[0];
        if (q) out.push({ q: q.q, o: q.o, a: q.a, art: q.art, r: rid });
      });
    });
    return out;
  }

  function isUnlocked(regions, state, index) {
    return index === 0 || !!state.completed[regions[index - 1].id];
  }

  /** Registra una respuesta. Con qText, además mantiene la lista de preguntas falladas (para el modo repaso). */
  function recordAnswer(state, regionId, correct, qText) {
    const s = state.stats[regionId] || (state.stats[regionId] = { answered: 0, correct: 0 });
    if (qText) {
      const list = state.failed[regionId] || (state.failed[regionId] = []);
      const at = list.indexOf(qText);
      if (correct && at >= 0) list.splice(at, 1);
      if (!correct && at < 0) list.push(qText);
    }
    s.answered += 1;
    if (correct) {
      s.correct += 1;
      state.xp += XP_CORRECT;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    } else {
      state.streak = 0;
    }
    return state;
  }

  /** Marca la región como completada. Devuelve true solo la primera vez (y suma el bonus). */
  function completeRegion(state, regionId) {
    if (state.completed[regionId]) return false;
    state.completed[regionId] = true;
    state.xp += XP_REGION;
    return true;
  }

  /** Misión secundaria: región completada sin errores. Bonus solo la primera vez. */
  function perfectRegion(state, regionId) {
    if (state.perfect[regionId]) return false;
    state.perfect[regionId] = true;
    state.xp += XP_PERFECT;
    return true;
  }

  /** Misión «Veloz»: región ganada con una media de tiempo por pregunta dentro del límite. Una vez por región. */
  function fastRegion(state, regionId, avgMs) {
    if (state.fast[regionId] || !(avgMs <= FAST_AVG_MS)) return false;
    state.fast[regionId] = true;
    state.xp += XP_FAST;
    return true;
  }

  /** Misión «Repaso al día»: bonus una vez por día (dayStr = "AAAA-MM-DD" en hora local). */
  function reviewBonus(state, dayStr) {
    if (state.reviewDay === dayStr) return false;
    state.reviewDay = dayStr;
    state.xp += XP_REVIEW;
    return true;
  }

  /** Devuelve los logros recién desbloqueados y los marca en el estado. */
  function checkAchievements(state, regions) {
    const unlocked = [];
    function grant(id, cond) {
      if (cond && !state.achievements[id]) { state.achievements[id] = true; unlocked.push(id); }
    }
    const totalCorrect = Object.keys(state.stats).reduce(function (n, k) { return n + state.stats[k].correct; }, 0);
    const done = regions.filter(function (r) { return state.completed[r.id]; }).length;
    grant("first_correct", totalCorrect >= 1);
    grant("streak10", state.bestStreak >= 10);
    grant("master_t1", !!state.completed.derechos);
    grant("expert", done >= 5);
    grant("fast", Object.keys(state.fast).length >= 1);
    grant("review", state.reviewDay !== null);
    grant("streak25", state.bestStreak >= 25);
    grant("perfect", Object.keys(state.perfect).length >= 1);
    grant("legend", done >= regions.length);
    return unlocked;
  }

  const api = { XP_CORRECT, XP_REGION, XP_PERFECT, XP_FAST, FAST_AVG_MS, XP_REVIEW, LIVES, XP_PER_LEVEL, ACHIEVEMENTS, levelFromXp, xpIntoLevel, titleForLevel, shuffle, pickRun, newState, migrate, isUnlocked, failedQuestions, recordAnswer, completeRegion, perfectRegion, fastRegion, reviewBonus, checkAchievements };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof window !== "undefined" ? window : globalThis);
