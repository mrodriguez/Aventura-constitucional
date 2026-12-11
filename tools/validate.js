/* Validación del banco de preguntas y pruebas de la lógica. Uso: node tools/validate.js */
const assert = require("assert");
const { REGIONS, QUESTIONS } = require("../js/questions.js");
const L = require("../js/logic.js");
const S = require("../js/sprites.js");

let errors = 0;
function check(cond, msg) { if (!cond) { errors++; console.error("✗ " + msg); } }

// --- Banco de preguntas ---
const seen = new Set();
REGIONS.forEach(function (r) {
  const bank = QUESTIONS[r.id];
  check(Array.isArray(bank), "Región sin preguntas: " + r.id);
  if (!bank) return;
  check(bank.length >= r.run, r.id + ": hay " + bank.length + " preguntas y cada partida pide " + r.run);
  bank.forEach(function (q, i) {
    const tag = r.id + "#" + (i + 1);
    check(typeof q.q === "string" && q.q.length > 10, tag + ": enunciado vacío");
    check(Array.isArray(q.o) && q.o.length === 4, tag + ": debe tener 4 opciones");
    check(q.o && new Set(q.o).size === 4, tag + ": opciones repetidas");
    check(Number.isInteger(q.a) && q.a >= 0 && q.a <= 3, tag + ": índice correcto inválido");
    check(typeof q.art === "string" && q.art.length > 0, tag + ": falta referencia al artículo");
    check(!seen.has(q.q), tag + ": enunciado duplicado");
    seen.add(q.q);
  });
});
REGIONS.forEach(function (r) {
  check(r.npc && r.npc.name && r.npc.icon && r.npc.tip && r.npc.tip.length > 40, "Falta el NPC completo en " + r.id);
});
check(new Set(REGIONS.map(function (r) { return r.id; })).size === REGIONS.length, "IDs de región duplicados");
check(REGIONS.filter(function (r) { return r.boss; }).length === 1, "Debe haber exactamente un jefe final");
Object.keys(QUESTIONS).forEach(function (k) { check(REGIONS.some(function (r) { return r.id === k; }), "Preguntas huérfanas: " + k); });

// --- Sprites ---
S.names().forEach(function (n) {
  const rows = S.pixels(n), pal = S.palette(n);
  check(rows && rows.length === S.SIZE, "Sprite " + n + ": debe tener " + S.SIZE + " filas");
  if (!rows) return;
  rows.forEach(function (r, i) {
    check(r.length === S.SIZE, "Sprite " + n + " fila " + i + ": mide " + r.length + " en vez de " + S.SIZE);
    r.split("").forEach(function (c) { if (c !== ".") check(pal[c], "Sprite " + n + ": color desconocido '" + c + "'"); });
  });
  check(rows.join("").replace(/\./g, "").length > 20, "Sprite " + n + ": casi vacío");
});
REGIONS.forEach(function (r) {
  check(S.pixels("npc-" + r.id), "Falta el sprite del NPC de " + r.id);
  check(S.pixels("land-" + r.id), "Falta el edificio de " + r.id);
});
check(S.pixels("hero"), "Falta el sprite del héroe");

// --- Lógica ---
function seeded(seed) { let s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

assert.strictEqual(L.levelFromXp(0), 1);
assert.strictEqual(L.levelFromXp(99), 1);
assert.strictEqual(L.levelFromXp(100), 2);
assert.strictEqual(L.titleForLevel(1), "Aspirante");
assert.strictEqual(L.titleForLevel(99), "Constitucionalista Legendario");

// pickRun conserva cuál es la respuesta correcta tras barajar
REGIONS.forEach(function (r) {
  for (let seed = 1; seed <= 20; seed++) {
    const run = L.pickRun(QUESTIONS[r.id], r.run, seeded(seed));
    assert.strictEqual(run.length, r.run);
    run.forEach(function (rq) {
      const orig = QUESTIONS[r.id].find(function (q) { return q.q === rq.q; });
      assert.strictEqual(rq.o[rq.a], orig.o[orig.a], "Se perdió la respuesta correcta en " + r.id);
      assert.strictEqual(new Set(rq.o).size, 4);
    });
  }
});

// Respuestas, XP, racha y regiones
let st = L.newState();
L.recordAnswer(st, "preliminar", true);
assert.strictEqual(st.xp, 10);
assert.strictEqual(st.streak, 1);
L.recordAnswer(st, "preliminar", false);
assert.strictEqual(st.streak, 0);
assert.strictEqual(st.bestStreak, 1);
assert.deepStrictEqual(st.stats.preliminar, { answered: 2, correct: 1 });

assert.strictEqual(L.completeRegion(st, "preliminar"), true);
assert.strictEqual(L.completeRegion(st, "preliminar"), false, "El bonus de región solo se da una vez");
assert.strictEqual(st.xp, 50);

assert.strictEqual(L.isUnlocked(REGIONS, st, 0), true);
assert.strictEqual(L.isUnlocked(REGIONS, st, 1), true);
assert.strictEqual(L.isUnlocked(REGIONS, st, 2), false);

// Logros
st = L.newState();
for (let i = 0; i < 10; i++) L.recordAnswer(st, "derechos", true);
L.completeRegion(st, "derechos");
const got = L.checkAchievements(st, REGIONS);
["first_correct", "streak10", "master_t1"].forEach(function (id) { assert.ok(got.includes(id), "Falta logro " + id); });
assert.deepStrictEqual(L.checkAchievements(st, REGIONS), [], "Los logros no se repiten");
REGIONS.forEach(function (r) { L.completeRegion(st, r.id); });
assert.ok(L.checkAchievements(st, REGIONS).includes("legend"));

// Migración de guardados corruptos
assert.deepStrictEqual(L.migrate(null), L.newState());
assert.strictEqual(L.migrate({ xp: "mucho" }).xp, 0);
assert.strictEqual(L.migrate({ xp: 70 }).xp, 70);


// Modo repaso: se apuntan las falladas y se quitan al acertarlas
st = L.newState();
L.recordAnswer(st, "preliminar", false, QUESTIONS.preliminar[0].q);
L.recordAnswer(st, "preliminar", false, QUESTIONS.preliminar[0].q);
L.recordAnswer(st, "derechos", false, QUESTIONS.derechos[1].q);
assert.strictEqual(st.failed.preliminar.length, 1, "No se duplican las falladas");
let fq = L.failedQuestions(st, QUESTIONS);
assert.strictEqual(fq.length, 2);
assert.ok(fq.some(function (q) { return q.r === "derechos"; }));
L.recordAnswer(st, "preliminar", true, QUESTIONS.preliminar[0].q);
assert.strictEqual(L.failedQuestions(st, QUESTIONS).length, 1, "Acertar la quita del repaso");
assert.strictEqual(L.migrate({ xp: 5 }).failed && Object.keys(L.migrate({ xp: 5 }).failed).length, 0);

// Región perfecta: bonus solo una vez y logro
st = L.newState();
assert.strictEqual(L.perfectRegion(st, "preliminar"), true);
assert.strictEqual(L.perfectRegion(st, "preliminar"), false);
assert.strictEqual(st.xp, L.XP_PERFECT);
assert.ok(L.checkAchievements(st, REGIONS).includes("perfect"));
assert.deepStrictEqual(L.migrate({}).perfect, {});

// Misión «Veloz»: límite de media, una vez por región
st = L.newState();
assert.strictEqual(L.fastRegion(st, "preliminar", L.FAST_AVG_MS + 1), false, "Por encima del límite no cuenta");
assert.strictEqual(L.fastRegion(st, "preliminar", Infinity), false);
assert.strictEqual(L.fastRegion(st, "preliminar", L.FAST_AVG_MS), true, "El límite exacto sí cuenta");
assert.strictEqual(L.fastRegion(st, "preliminar", 1000), false, "Solo una vez por región");
assert.strictEqual(st.xp, L.XP_FAST);
assert.ok(L.checkAchievements(st, REGIONS).includes("fast"));

// Misión «Repaso al día»: una vez por día
st = L.newState();
assert.strictEqual(L.reviewBonus(st, "2026-12-10"), true);
assert.strictEqual(L.reviewBonus(st, "2026-12-10"), false, "No se repite el mismo día");
assert.strictEqual(L.reviewBonus(st, "2026-12-11"), true, "Al día siguiente vuelve a dar bonus");
assert.strictEqual(st.xp, 2 * L.XP_REVIEW);
assert.ok(L.checkAchievements(st, REGIONS).includes("review"));

// Racha larga
st = L.newState();
for (let i = 0; i < 25; i++) L.recordAnswer(st, "cortes", true);
assert.ok(L.checkAchievements(st, REGIONS).includes("streak25"));
assert.deepStrictEqual(L.migrate({}).fast, {});
assert.strictEqual(L.migrate({}).reviewDay, null);
assert.strictEqual(L.migrate({ reviewDay: 5 }).reviewDay, null);

if (errors) { console.error("\n" + errors + " error(es) en el banco de preguntas."); process.exit(1); }
const total = Object.keys(QUESTIONS).reduce(function (n, k) { return n + QUESTIONS[k].length; }, 0);
console.log("✓ OK: " + total + " preguntas en " + REGIONS.length + " regiones; lógica verificada.");
