/* Interfaz del juego: mapa, partida de preguntas, estadísticas y guardado. */
(function () {
  "use strict";
  var L = window.Logic;
  var REGIONS = window.REGIONS;
  var QUESTIONS = window.QUESTIONS;
  var STORAGE_KEY = "aventura-constitucional:v1";

  // ---------- Sprites (con respaldo a emoji si el navegador no puede dibujarlos) ----------
  function spriteImg(name, cls) { return window.Sprites ? window.Sprites.img(name, cls) : null; }

  // ---------- Utilidades ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function regionById(id) { return REGIONS.filter(function (r) { return r.id === id; })[0]; }
  function regionIndex(id) { for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].id === id) return i; return -1; }

  // ---------- Guardado ----------
  function load() {
    try { return L.migrate(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
    catch (e) { return L.newState(); }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento: seguimos sin guardar */ }
  }
  var state = load();

  // ---------- Sonido (WebAudio, sin archivos externos) ----------
  var Sound = {
    ctx: null,
    ensure: function () {
      if (!state.sound) return null;
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    tone: function (freq, dur, type, delay, vol) {
      var ctx = this.ensure();
      if (!ctx) return;
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.07, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    },
    click: function () { this.tone(520, 0.06, "square", 0, 0.04); },
    correct: function () { this.tone(660, 0.1, "triangle"); this.tone(880, 0.16, "triangle", 0.09); },
    wrong: function () { this.tone(200, 0.3, "sawtooth", 0, 0.06); this.tone(150, 0.3, "sawtooth", 0.12, 0.06); },
    win: function () { var self = this; [523, 659, 784, 1047].forEach(function (f, i) { self.tone(f, 0.22, "triangle", i * 0.12); }); },
    lose: function () { var self = this; [392, 330, 262, 196].forEach(function (f, i) { self.tone(f, 0.28, "sawtooth", i * 0.16, 0.05); }); },
    level: function () { var self = this; [784, 988, 1175, 1568].forEach(function (f, i) { self.tone(f, 0.15, "square", i * 0.08, 0.04); }); }
  };

  // ---------- Vistas ----------
  var views = { map: $("view-map"), npc: $("view-npc"), quiz: $("view-quiz"), result: $("view-result") };
  function show(name) {
    Object.keys(views).forEach(function (k) { views[k].classList.toggle("hidden", k !== name); });
    current.view = name;
  }

  var current = { view: "map", regionId: null, review: false, times: [], tick: null, qStart: 0, run: [], idx: 0, lives: L.LIVES, answered: false, timer: null };

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add("hidden"); }, 2600);
  }

  // ---------- HUD ----------
  var lastLevel = L.levelFromXp(state.xp);
  function renderHud() {
    var level = L.levelFromXp(state.xp);
    $("level-num").textContent = level;
    $("level-title").textContent = L.titleForLevel(level);
    $("xp-fill").style.width = L.xpIntoLevel(state.xp) / L.XP_PER_LEVEL * 100 + "%";
    $("xp-text").textContent = L.xpIntoLevel(state.xp) + " / " + L.XP_PER_LEVEL + " XP";
    $("xp-total").textContent = state.xp;
    var sound = $("btn-sound");
    sound.textContent = state.sound ? "🔊 Sonido" : "🔇 Sonido";
    sound.setAttribute("aria-pressed", String(state.sound));
    if (level > lastLevel) { Sound.level(); toast("¡Subes al nivel " + level + ": " + L.titleForLevel(level) + "!"); }
    lastLevel = level;
  }

  // ---------- Mapa ----------
  function defaultPosition() {
    for (var i = 0; i < REGIONS.length; i++) {
      if (L.isUnlocked(REGIONS, state, i) && !state.completed[REGIONS[i].id]) return REGIONS[i].id;
    }
    return REGIONS[REGIONS.length - 1].id;
  }
  var walkTimer = null, walkStop = null;
  function setHeroFrame(name) {
    var img = $("hero").querySelector("img");
    var url = window.Sprites && window.Sprites.dataUrl(name);
    if (img && url) img.src = url;
  }
  function stopWalking() {
    clearInterval(walkTimer); clearTimeout(walkStop); walkTimer = walkStop = null;
    $("hero").classList.remove("walking");
    setHeroFrame("hero");
  }
  /** Pone al personaje mirando hacia donde va y alterna los pies mientras dura el trayecto. */
  function startWalking(fromRegion, toRegion) {
    var img = $("hero").querySelector("img");
    if (!img || !fromRegion || fromRegion.id === toRegion.id) return;
    stopWalking();
    if (toRegion.pos[0] !== fromRegion.pos[0]) img.style.transform = toRegion.pos[0] < fromRegion.pos[0] ? "scaleX(-1)" : "";
    var f = 0;
    $("hero").classList.add("walking");
    walkTimer = setInterval(function () { f = f ? 0 : 1; setHeroFrame(f ? "hero-walk1" : "hero-walk2"); }, 130);
    walkStop = setTimeout(stopWalking, 720);
  }

  function placeHero(regionId, animate) {
    var r = regionById(regionId) || REGIONS[0];
    var hero = $("hero");
    if (animate) startWalking(regionById(state.position), r);
    if (!animate) hero.style.transition = "none";
    hero.style.left = r.pos[0] + "%";
    hero.style.top = r.pos[1] + "%";
    if (!animate) { void hero.offsetWidth; hero.style.transition = ""; }
    state.position = r.id;
  }

  function renderMap() {
    var nodes = $("nodes"), paths = $("paths");
    nodes.textContent = ""; paths.textContent = "";
    var currentId = defaultPosition();

    for (var i = 1; i < REGIONS.length; i++) {
      var a = REGIONS[i - 1], b = REGIONS[i];
      var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", a.pos[0]); line.setAttribute("y1", a.pos[1]);
      line.setAttribute("x2", b.pos[0]); line.setAttribute("y2", b.pos[1]);
      if (state.completed[a.id]) line.setAttribute("class", "done");
      paths.appendChild(line);
    }

    REGIONS.forEach(function (r, idx) {
      var unlocked = L.isUnlocked(REGIONS, state, idx);
      var done = !!state.completed[r.id];
      var b = el("button", "node" + (r.boss ? " boss" : "") + (unlocked ? "" : " locked") + (done ? " completed" : "") + (r.id === currentId ? " current" : ""));
      b.type = "button";
      b.style.left = r.pos[0] + "%";
      b.style.top = r.pos[1] + "%";
      b.setAttribute("aria-label", r.name + (done ? " (completada)" : unlocked ? "" : " (bloqueada)"));
      b.title = r.desc;
      var spr = spriteImg("land-" + r.id, "sprite-node");
      if (spr) {
        b.appendChild(spr);
        if (!unlocked) b.appendChild(el("span", "lock", "🔒"));
      } else {
        b.appendChild(el("span", null, unlocked ? r.icon : "🔒"));
      }
      b.appendChild(el("span", "label", r.name));
      if (done) b.appendChild(el("span", "check", "✓"));
      b.addEventListener("click", function () { onNodeClick(r, unlocked); });
      nodes.appendChild(b);
    });

    placeHero(state.position && regionById(state.position) ? state.position : currentId, false);
    renderReviewButton();
  }

  function renderReviewButton() {
    var n = L.failedQuestions(state, QUESTIONS).length;
    var b = $("btn-review");
    b.classList.toggle("hidden", n === 0);
    b.textContent = "🔁 Repaso de falladas (" + n + ")" + (state.reviewDay === today() ? "" : " · +" + L.XP_REVIEW + " XP hoy");
  }

  function onNodeClick(region, unlocked) {
    Sound.click();
    if (!unlocked) {
      var prev = REGIONS[regionIndex(region.id) - 1];
      toast("Bloqueada: completa antes «" + prev.name + "».");
      return;
    }
    if (current.timer) return;
    var moving = state.position !== region.id;
    placeHero(region.id, true);
    save();
    current.timer = setTimeout(function () { current.timer = null; showNpc(region.id); }, moving ? 750 : 150);
  }

  // ---------- Partida ----------
  function showNpc(regionId) {
    var r = regionById(regionId);
    current.regionId = regionId;
    var av = $("npc-avatar");
    av.textContent = "";
    var npcSprite = spriteImg("npc-" + regionId, "sprite-npc");
    if (npcSprite) av.appendChild(npcSprite); else av.textContent = r.npc.icon;
    $("npc-name").textContent = r.npc.name;
    $("npc-region").textContent = r.icon + " " + r.name + " · " + r.desc;
    $("npc-tip").textContent = "«" + r.npc.tip + "»";
    var box = $("npc-mission");
    box.textContent = "";
    [
      [state.perfect[regionId], "🎯", "Perfecta: completa la región sin ningún fallo", L.XP_PERFECT],
      [state.fast[regionId], "⚡", "Veloz: completa la región con menos de " + (L.FAST_AVG_MS / 1000) + " s de media por pregunta", L.XP_FAST]
    ].forEach(function (m) {
      box.appendChild(el("div", "mission" + (m[0] ? " done" : ""), (m[0] ? "✅ " : m[1] + " ") + m[2] + " (+" + m[3] + " XP" + (m[0] ? ", cumplida" : "") + ")"));
    });
    $("btn-npc-start").textContent = state.completed[regionId] ? "Repetir prueba" : "Empezar prueba";
    show("npc");
    $("btn-npc-start").focus({ preventScroll: true });
  }

  function startReview() {
    var bank = L.failedQuestions(state, QUESTIONS);
    if (!bank.length) { toast("No tienes preguntas falladas pendientes."); return; }
    current.review = true;
    current.regionId = null;
    current.run = L.pickRun(bank, Math.min(5, bank.length));
    current.times = [];
    current.idx = 0;
    current.lives = L.LIVES;
    $("quiz-title").textContent = "🔁 Repaso de falladas";
    show("quiz");
    renderQuestion();
  }

  function startRun(regionId) {
    var region = regionById(regionId);
    current.review = false;
    current.regionId = regionId;
    current.run = L.pickRun(QUESTIONS[regionId], region.run).map(function (q) { q.r = regionId; return q; });
    current.idx = 0;
    current.lives = L.LIVES;
    current.mistakes = 0;
    current.times = [];
    $("quiz-title").textContent = region.icon + " " + region.name;
    show("quiz");
    renderQuestion();
  }

  function renderLives() {
    var s = "";
    for (var i = 0; i < L.LIVES; i++) s += i < current.lives ? "❤️" : "🖤";
    $("lives").textContent = s;
    $("lives").setAttribute("aria-label", current.lives + " vidas");
  }

  function today() {
    var d = new Date();
    function two(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }
  function renderMeta() {
    $("streak").textContent = state.streak >= 2 ? "🔥 " + state.streak + " seguidas" : "";
  }
  function showTimer(ms) {
    var t = $("q-timer");
    t.textContent = "⏱ " + Math.floor(ms / 1000) + " s";
    t.classList.toggle("slow", ms > L.FAST_AVG_MS);
  }
  function stopTick() { if (current.tick) { clearInterval(current.tick); current.tick = null; } }
  function startTick() {
    stopTick();
    current.qStart = Date.now();
    showTimer(0);
    current.tick = setInterval(function () { showTimer(Date.now() - current.qStart); }, 250);
  }

  function renderQuestion() {
    var q = current.run[current.idx];
    current.answered = false;
    renderMeta();
    startTick();
    renderLives();
    $("progress-fill").style.width = current.idx / current.run.length * 100 + "%";
    $("progress-text").textContent = "Pregunta " + (current.idx + 1) + " de " + current.run.length;
    $("q-art").textContent = "";   // la referencia se revela tras responder, para no dar pistas
    $("q-text").textContent = q.q;
    $("feedback").classList.add("hidden");
    $("btn-next").classList.add("hidden");
    var box = $("options");
    box.textContent = "";
    q.o.forEach(function (text, i) {
      var b = el("button", "option");
      b.type = "button";
      b.appendChild(el("span", "key", String(i + 1)));
      b.appendChild(el("span", null, text));
      b.addEventListener("click", function () { answer(i); });
      box.appendChild(b);
    });
  }

  function answer(i) {
    if (current.answered) return;
    current.answered = true;
    stopTick();
    var elapsed = Math.min(Date.now() - current.qStart, 60000);
    current.times.push(elapsed);
    showTimer(elapsed);
    var q = current.run[current.idx];
    var correct = i === q.a;
    var buttons = $("options").children;
    for (var k = 0; k < buttons.length; k++) {
      buttons[k].disabled = true;
      if (k === q.a) buttons[k].classList.add("correct");
      else if (k === i) buttons[k].classList.add("wrong");
    }
    L.recordAnswer(state, q.r || current.regionId, correct, q.q);
    renderMeta();
    if (!correct) { current.lives -= 1; current.mistakes = (current.mistakes || 0) + 1; }
    renderLives();

    var fb = $("feedback");
    fb.className = "feedback " + (correct ? "ok" : "bad");
    fb.textContent = (correct ? "¡Correcto! +" + L.XP_CORRECT + " XP. " : "Incorrecto. ") + "Referencia: " + q.art + ".";
    $("q-art").textContent = q.art;

    var last = current.idx + 1 >= current.run.length;
    var next = $("btn-next");
    next.textContent = current.lives <= 0 || last ? "Ver resultado →" : "Siguiente →";
    next.classList.remove("hidden");
    next.focus({ preventScroll: true });

    if (correct) Sound.correct(); else Sound.wrong();
    save();
    renderHud();
  }

  function next() {
    if (!current.answered) return;
    if (current.lives <= 0) return finish(false);
    if (current.idx + 1 >= current.run.length) return finish(true);
    current.idx += 1;
    renderQuestion();
  }

  function finishReview(won) {
    var bonus = won && L.reviewBonus(state, today());
    var unlockedR = L.checkAchievements(state, REGIONS);
    var left = L.failedQuestions(state, QUESTIONS).length;
    $("progress-fill").style.width = "100%";
    save(); renderHud();
    $("result-icon").textContent = won ? "📚" : "💀";
    $("result-title").textContent = won ? "Repaso completado" : "Derrota en el repaso";
    $("result-text").textContent = (won ? "Has repasado la tanda. " : "Te has quedado sin vidas. ") +
      (left ? "Te quedan " + left + " preguntas falladas por repasar." : "No te queda ninguna pregunta fallada: ¡al día!") +
      (bonus ? " 🔁 Misión «Repaso al día» cumplida: +" + L.XP_REVIEW + " XP." : "");
    var achR = $("result-achievements");
    achR.textContent = "";
    unlockedR.forEach(function (id) {
      var a = L.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
      achR.appendChild(el("div", null, "🏅 Logro: " + a.name));
    });
    if (won) Sound.win(); else Sound.lose();
    show("result");
  }

  function finish(won) {
    if (current.review) return finishReview(won);
    var region = regionById(current.regionId);
    var firstTime = false;
    $("progress-fill").style.width = "100%";
    var perfectNow = false, fastNow = false;
    if (won) {
      firstTime = L.completeRegion(state, region.id);
      if (current.mistakes === 0) perfectNow = L.perfectRegion(state, region.id);
      var avg = current.times.length ? current.times.reduce(function (a, b) { return a + b; }, 0) / current.times.length : Infinity;
      fastNow = L.fastRegion(state, region.id, avg);
    }
    var unlocked = L.checkAchievements(state, REGIONS);
    save();
    renderHud();

    $("result-icon").textContent = won ? (region.boss ? "🏆" : "🎉") : "💀";
    $("result-title").textContent = won ? (region.boss ? "¡Has derrotado al Tribunal Constitucional Maestro!" : "¡Región conquistada!") : "Derrota";
    var txt;
    if (won) {
      txt = region.name + " superada" + (firstTime ? " (+" + L.XP_REGION + " XP de bonus)." : ".");
      var idx = regionIndex(region.id);
      if (firstTime && idx + 1 < REGIONS.length) txt += " Se desbloquea «" + REGIONS[idx + 1].name + "».";
      if (!firstTime) txt += " Ya la habías completado: sigues sumando XP por cada acierto.";
      if (perfectNow) txt += " 🎯 Misión «Perfecta» cumplida: +" + L.XP_PERFECT + " XP.";
      if (fastNow) txt += " ⚡ Misión «Veloz» cumplida: +" + L.XP_FAST + " XP.";
    } else {
      txt = "Te has quedado sin vidas en «" + region.name + "». Repasa y vuelve a intentarlo: las preguntas cambian en cada intento.";
    }
    $("result-text").textContent = txt;

    var ach = $("result-achievements");
    ach.textContent = "";
    unlocked.forEach(function (id) {
      var a = L.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
      ach.appendChild(el("div", null, "🏅 Logro: " + a.name));
    });

    if (won) Sound.win(); else Sound.lose();
    show("result");
  }

  function toMap() {
    stopTick();
    if (current.timer) { clearTimeout(current.timer); current.timer = null; }
    renderMap();
    show("map");
  }

  // ---------- Estadísticas ----------
  function renderStats() {
    var body = $("stats-body");
    body.textContent = "";
    var totalA = 0, totalC = 0;
    REGIONS.forEach(function (r) {
      var s = state.stats[r.id] || { answered: 0, correct: 0 };
      totalA += s.answered; totalC += s.correct;
      var pct = s.answered ? Math.round(s.correct / s.answered * 100) : 0;
      var tr = el("tr");
      tr.appendChild(el("td", null, r.icon + " " + r.name + (state.completed[r.id] ? " ✓" : "") + (state.perfect[r.id] ? " 🎯" : "") + (state.fast[r.id] ? " ⚡" : "")));
      tr.appendChild(el("td", null, String(s.answered)));
      tr.appendChild(el("td", null, String(s.correct)));
      tr.appendChild(el("td", null, s.answered ? pct + "%" : "–"));
      var td = el("td");
      var bar = el("span", "bar"), fill = document.createElement("i");
      fill.style.width = pct + "%";
      bar.appendChild(fill); td.appendChild(bar); tr.appendChild(td);
      body.appendChild(tr);
    });
    var pctAll = totalA ? Math.round(totalC / totalA * 100) : 0;
    $("stats-summary").textContent = "Total: " + totalC + "/" + totalA + " aciertos (" + pctAll + "%) · Mejor racha: " + state.bestStreak + " · Racha actual: " + state.streak + " · Misiones: " + (Object.keys(state.perfect).length + Object.keys(state.fast).length) + "/" + REGIONS.length * 2;

    var list = $("ach-list");
    list.textContent = "";
    L.ACHIEVEMENTS.forEach(function (a) {
      var on = !!state.achievements[a.id];
      list.appendChild(el("li", on ? "" : "off", (on ? "🏅 " : "🔒 ") + a.name + " — " + a.desc));
    });
  }

  // ---------- Eventos ----------
  $("btn-stats").addEventListener("click", function () { Sound.click(); renderStats(); $("dlg-stats").showModal(); });
  $("btn-close-stats").addEventListener("click", function () { $("dlg-stats").close(); });
  $("btn-sound").addEventListener("click", function () {
    state.sound = !state.sound; save(); renderHud(); if (state.sound) Sound.click();
  });
  var resetTimer = null;
  $("btn-reset").addEventListener("click", function () {
    var b = $("btn-reset");
    if (!resetTimer) {   // primer toque: pedir confirmación en la propia página (confirm() no funciona en todos los entornos)
      b.textContent = "¿Seguro? Pulsa otra vez";
      resetTimer = setTimeout(function () { resetTimer = null; b.textContent = "Borrar progreso"; }, 4000);
      return;
    }
    clearTimeout(resetTimer); resetTimer = null; b.textContent = "Borrar progreso";
    state = L.newState(); lastLevel = 1; save();
    $("dlg-stats").close(); renderHud(); toMap(); toast("Progreso borrado.");
  });
  $("btn-npc-back").addEventListener("click", function () { Sound.click(); toMap(); });
  $("btn-npc-start").addEventListener("click", function () { Sound.click(); startRun(current.regionId); });
  $("btn-back").addEventListener("click", function () { Sound.click(); toMap(); });
  $("btn-map").addEventListener("click", function () { Sound.click(); toMap(); });
  $("btn-retry").addEventListener("click", function () {
    Sound.click();
    if (current.review) startReview(); else startRun(current.regionId);
  });
  $("btn-review").addEventListener("click", function () { Sound.click(); startReview(); });
  $("btn-next").addEventListener("click", next);

  document.addEventListener("keydown", function (e) {
    if ($("dlg-stats").open) return;
    if (current.view === "npc") return;
    if (current.view !== "quiz") return;
    if (!current.answered && e.key >= "1" && e.key <= "4") {
      answer(Number(e.key) - 1);
    } else if (current.answered && (e.key === "Enter" || e.key === " ")) {
      if (document.activeElement === $("btn-next")) return;   // el botón ya gestiona su propio clic
      e.preventDefault(); next();
    }
  });

  // ---------- Inicio ----------
  var heroSprite = spriteImg("hero", "sprite-hero");
  if (heroSprite) { $("hero").textContent = ""; $("hero").appendChild(heroSprite); }
  renderHud();
  renderMap();
  show("map");
})();
