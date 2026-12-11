/* Sprites pixel art de La Aventura Constitucional (rejillas de 16x16, sin imágenes externas).
 * - Personajes: una plantilla base con sombreros y paletas distintas (héroe + un NPC por región).
 * - Edificios: se dibujan con rectángulos y se les añade el contorno automáticamente.
 * La parte de datos es pura (probable con node); la parte de DOM solo se usa en el navegador.
 */
(function (root) {
  "use strict";
  var SIZE = 16;

  var COLORS = {
    o: "#1b1530", e: "#1b1530", k: "#2b2342",
    w: "#f3ecda", g: "#aab0c4", G: "#5d647a",
    y: "#f2c14e", Y: "#c8892a",
    r: "#d9534f", R: "#8e2f35",
    b: "#4a7bd9", B: "#2a4a96",
    n: "#8a5a34", N: "#4e2f1a",
    l: "#4cc38a", L: "#2f8a5c",
    s: "#f1c9a0", S: "#d89f73",
    p: "#8a5ad6", P: "#5a3a99"
  };

  // ---------- Personajes ----------
  var BASE = [
    "................",
    "................",
    "......oooo......",
    ".....ohhhho.....",
    "....ohhhhhho....",
    "....ohssssho....",
    "....osesseso....",
    "....osssssso....",
    ".....osssso.....",
    "....orrrrrro....",
    "...orrrbbrrro...",
    "..osrrrbbrrrso..",
    "..osrrrrrrrrso..",
    "...orrrrrrrro...",
    "...orrRooRrro...",
    "....ooo..ooo...."
  ];
  // Cada sombrero reemplaza algunas filas de la plantilla (índice de fila -> fila nueva).
  var HATS = {
    none: {},
    crown: { 1: ".....y.yy.y.....", 2: ".....yyyyyy....." },
    wizard: { 0: ".......HH.......", 1: "......HHHH......", 2: ".....HHHHHH.....", 3: "...HHHHHHHHHH..." },
    helmet: { 2: "......gggg......", 3: ".....gggggg.....", 4: "....gggggggg....", 5: "....ogssssgo...." },
    hood: { 2: "......RRRR......", 3: ".....RrrrrR.....", 4: "....RrrrrrrR....", 5: "....RssssssR...." },
    cap: { 3: ".....HHHHHH.....", 4: "....HHHHHHHH...." }
  };

  // hat: tipo de sombrero; H: color del sombrero; hair; robe: [principal, sombra]; belt; skin
  var CHARACTERS = {
    hero:        { hat: "wizard", H: "b", hair: "N", robe: ["B", "k"], belt: "y", skin: "s" },
    preliminar:  { hat: "crown",  H: "y", hair: "N", robe: ["p", "P"], belt: "y", skin: "s" },
    derechos:    { hat: "none",   H: "n", hair: "k", robe: ["n", "N"], belt: "G", skin: "S" },
    corona:      { hat: "cap",    H: "r", hair: "Y", robe: ["R", "k"], belt: "y", skin: "s" },
    cortes:      { hat: "hood",   H: "n", hair: "N", robe: ["G", "k"], belt: "w", skin: "s" },
    gobierno:    { hat: "none",   H: "g", hair: "g", robe: ["k", "o"], belt: "w", skin: "s" },
    judicial:    { hat: "hood",   H: "l", hair: "w", robe: ["l", "L"], belt: "y", skin: "S" },
    territorial: { hat: "cap",    H: "n", hair: "N", robe: ["Y", "N"], belt: "w", skin: "s" },
    economia:    { hat: "cap",    H: "y", hair: "n", robe: ["r", "R"], belt: "Y", skin: "S" },
    reforma:     { hat: "none",   H: "r", hair: "r", robe: ["G", "k"], belt: "Y", skin: "s" },
    tribunal:    { hat: "helmet", H: "g", hair: "g", robe: ["p", "P"], belt: "y", skin: "s" }
  };

  // Pies para la animación de caminar (la fila 15 cambia; el resto del cuerpo se queda igual).
  var FEET = { 1: "...ooo....ooo...", 2: ".....ooo.ooo...." };

  function characterGrid(def, frame) {
    var rows = BASE.slice();
    if (frame && FEET[frame]) rows[15] = FEET[frame];
    var hat = HATS[def.hat] || {};
    Object.keys(hat).forEach(function (i) { rows[Number(i)] = hat[i]; });
    return rows;
  }
  function characterPalette(def) {
    var p = {};
    Object.keys(COLORS).forEach(function (k) { p[k] = COLORS[k]; });
    p.h = COLORS[def.hair]; p.H = COLORS[def.H];
    p.r = COLORS[def.robe[0]]; p.R = COLORS[def.robe[1]];
    p.b = COLORS[def.belt]; p.s = COLORS[def.skin];
    return p;
  }

  // ---------- Edificios (lista de [color, x, y, ancho, alto]) ----------
  var LANDMARKS = {
    // Templo con columnas
    preliminar: [["g", 1, 13, 14, 2], ["w", 3, 6, 2, 7], ["w", 7, 6, 2, 7], ["w", 11, 6, 2, 7],
      ["g", 2, 4, 12, 2], ["w", 4, 2, 8, 2], ["y", 7, 1, 2, 2], ["G", 4, 6, 1, 7], ["G", 8, 6, 1, 7], ["G", 12, 6, 1, 7]],
    // Escudo con cruz
    derechos: [["b", 3, 2, 10, 7], ["b", 4, 9, 8, 2], ["b", 5, 11, 6, 1], ["b", 7, 12, 2, 1],
      ["y", 7, 3, 2, 8], ["y", 4, 6, 8, 2], ["B", 3, 8, 10, 1]],
    // Castillo con bandera
    corona: [["g", 2, 7, 12, 7], ["g", 2, 4, 3, 3], ["g", 11, 4, 3, 3], ["g", 2, 3, 1, 1], ["g", 4, 3, 1, 1],
      ["g", 11, 3, 1, 1], ["g", 13, 3, 1, 1], ["g", 6, 5, 4, 2], ["n", 8, 1, 1, 4], ["r", 9, 1, 3, 2],
      ["N", 6, 10, 4, 4], ["G", 3, 9, 1, 2], ["G", 12, 9, 1, 2], ["G", 2, 13, 12, 1]],
    // Parlamento con cúpula
    cortes: [["b", 5, 2, 6, 2], ["b", 4, 4, 8, 2], ["y", 7, 1, 2, 1], ["w", 2, 7, 12, 2],
      ["g", 3, 9, 2, 4], ["g", 7, 9, 2, 4], ["g", 11, 9, 2, 4], ["G", 1, 13, 14, 1]],
    // Torre fortificada con engranaje
    gobierno: [["G", 4, 3, 8, 10], ["G", 4, 2, 2, 1], ["G", 7, 2, 2, 1], ["G", 10, 2, 2, 1],
      ["y", 6, 4, 4, 4], ["G", 7, 5, 2, 2], ["N", 6, 10, 4, 3], ["g", 4, 3, 1, 10]],
    // Árbol del bosque
    judicial: [["n", 7, 9, 2, 5], ["l", 3, 3, 10, 6], ["l", 5, 1, 6, 2], ["L", 3, 7, 10, 2], ["y", 7, 4, 2, 2], ["N", 6, 13, 4, 1]],
    // Montaña con nieve
    territorial: [["w", 6, 2, 2, 1], ["w", 5, 3, 4, 1], ["G", 4, 4, 6, 1], ["G", 3, 5, 8, 1], ["G", 2, 6, 10, 1],
      ["G", 1, 7, 13, 6], ["g", 5, 7, 2, 3], ["l", 1, 12, 14, 2]],
    // Puesto de mercado con toldo
    economia: [["r", 2, 3, 12, 2], ["w", 4, 3, 2, 2], ["w", 8, 3, 2, 2], ["w", 12, 3, 2, 2],
      ["N", 2, 5, 1, 8], ["N", 13, 5, 1, 8], ["n", 2, 9, 12, 2], ["y", 5, 7, 2, 2], ["Y", 9, 7, 2, 2], ["N", 2, 13, 12, 1]],
    // Yunque con llama
    reforma: [["r", 6, 3, 4, 5], ["y", 7, 5, 2, 3], ["r", 7, 1, 2, 2], ["G", 3, 8, 10, 2],
      ["G", 5, 10, 6, 2], ["G", 4, 12, 8, 2], ["g", 3, 8, 10, 1]],
    // Fortaleza oscura con ojo
    tribunal: [["P", 2, 5, 12, 9], ["P", 2, 2, 3, 3], ["P", 11, 2, 3, 3], ["p", 5, 4, 6, 1], ["p", 2, 5, 12, 1],
      ["r", 6, 7, 4, 3], ["y", 7, 8, 2, 1], ["k", 6, 11, 4, 3]]
  };

  function landmarkGrid(ops) {
    var g = [];
    for (var y = 0; y < SIZE; y++) { g.push([]); for (var x = 0; x < SIZE; x++) g[y].push("."); }
    ops.forEach(function (op) {
      for (var yy = op[2]; yy < op[2] + op[4]; yy++)
        for (var xx = op[1]; xx < op[1] + op[3]; xx++)
          if (xx >= 0 && xx < SIZE && yy >= 0 && yy < SIZE) g[yy][xx] = op[0];
    });
    // contorno automático alrededor de lo dibujado
    var out = g.map(function (r) { return r.slice(); });
    for (var y2 = 0; y2 < SIZE; y2++) for (var x2 = 0; x2 < SIZE; x2++) {
      if (g[y2][x2] !== ".") continue;
      var near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) {
        var nx = x2 + d[0], ny = y2 + d[1];
        return nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && g[ny][nx] !== ".";
      });
      if (near) out[y2][x2] = "o";
    }
    return out.map(function (r) { return r.join(""); });
  }

  // ---------- API de datos ----------
  function names() {
    var list = ["hero", "hero-walk1", "hero-walk2"];
    Object.keys(LANDMARKS).forEach(function (k) { list.push("npc-" + k); list.push("land-" + k); });
    return list;
  }
  function parse(name) {
    if (name === "hero") return { type: "char", key: "hero" };
    var w = /^hero-walk([12])$/.exec(name);
    if (w) return { type: "char", key: "hero", frame: Number(w[1]) };
    var m = /^(npc|land)-(.+)$/.exec(name);
    if (!m) return null;
    return m[1] === "npc" ? (CHARACTERS[m[2]] ? { type: "char", key: m[2] } : null) : (LANDMARKS[m[2]] ? { type: "land", key: m[2] } : null);
  }
  function pixels(name) {
    var p = parse(name);
    if (!p) return null;
    return p.type === "char" ? characterGrid(CHARACTERS[p.key], p.frame) : landmarkGrid(LANDMARKS[p.key]);
  }
  function palette(name) {
    var p = parse(name);
    if (!p) return null;
    return p.type === "char" ? characterPalette(CHARACTERS[p.key]) : COLORS;
  }

  // ---------- DOM (solo navegador) ----------
  var cache = {};
  function dataUrl(name) {
    if (cache[name] !== undefined) return cache[name];
    cache[name] = null;
    try {
      if (typeof document === "undefined") return null;
      var rows = pixels(name), pal = palette(name);
      if (!rows) return null;
      var c = document.createElement("canvas");
      c.width = SIZE; c.height = SIZE;
      var ctx = c.getContext("2d");
      if (!ctx) return null;
      for (var y = 0; y < SIZE; y++) for (var x = 0; x < SIZE; x++) {
        var ch = rows[y][x];
        if (ch === ".") continue;
        ctx.fillStyle = pal[ch] || "#f0f";
        ctx.fillRect(x, y, 1, 1);
      }
      cache[name] = c.toDataURL("image/png");
    } catch (e) { cache[name] = null; }
    return cache[name];
  }
  function img(name, cls) {
    var url = dataUrl(name);
    if (!url) return null;
    var i = document.createElement("img");
    i.src = url; i.alt = ""; i.draggable = false;
    i.className = "sprite" + (cls ? " " + cls : "");
    return i;
  }

  var api = { SIZE: SIZE, COLORS: COLORS, names: names, pixels: pixels, palette: palette, dataUrl: dataUrl, img: img };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Sprites = api;
})(typeof window !== "undefined" ? window : globalThis);
