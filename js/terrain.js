/* Terreno pixelado del mapa: hierba, lagos con orilla, bosques, flores y caminos de tierra.
 * La generación es determinista (misma semilla y tamaño, mismo mapa) y no toca el DOM,
 * así se puede probar con node. Solo paint() usa el canvas.
 */
(function (root) {
  "use strict";

  var COLORS = {
    ".": "#3b7d4f", ",": "#337046", "'": "#458c58",   // hierba (base, oscura, clara)
    w: "#3a6fb0", W: "#6aa0dc",                       // agua y destello
    s: "#d9c58a",                                     // orilla de arena
    p: "#c49a62", q: "#9c7647",                       // camino y borde
    t: "#1f5c3a", T: "#2f8a5c", k: "#5a3a22",         // copa, copa clara, tronco
    f: "#f2c14e", F: "#e8685e", r: "#8a90a6"          // flor amarilla, flor roja, roca
  };
  var GRASS = { ".": 1, ",": 1, "'": 1 };

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function center(region, cols, rows) {
    return [Math.round(region.pos[0] * (cols - 1) / 100), Math.round(region.pos[1] * (rows - 1) / 100)];
  }

  /** Celdas despejadas alrededor de cada región (edificio y personaje). Las etiquetas llevan fondo oscuro y pueden ir sobre el terreno. */
  function reserved(cols, rows, regions) {
    var res = [];
    for (var y = 0; y < rows; y++) { res.push([]); for (var x = 0; x < cols; x++) res[y].push(false); }
    regions.forEach(function (r) {
      var c = center(r, cols, rows);
      for (var dy = -6; dy <= 5; dy++) for (var dx = -5; dx <= 5; dx++) {
        var xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && yy >= 0 && xx < cols && yy < rows) res[yy][xx] = true;
      }
    });
    return res;
  }

  function generate(cols, rows, regions, seed) {
    var rand = rng(seed || 7);
    var g = [], x, y;
    for (y = 0; y < rows; y++) {
      g.push([]);
      for (x = 0; x < cols; x++) { var v = rand(); g[y].push(v < 0.18 ? "," : v < 0.28 ? "'" : "."); }
    }
    var res = reserved(cols, rows, regions);
    var centers = regions.map(function (r) { return center(r, cols, rows); });

    // Caminos: línea de centro a centro, de 3 celdas de ancho, con borde.
    function stamp(px, py) {
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) === 2) continue;
        var xx = px + dx, yy = py + dy;
        if (xx >= 0 && yy >= 0 && xx < cols && yy < rows) g[yy][xx] = "p";
      }
    }
    for (var i = 1; i < centers.length; i++) {
      var x0 = centers[i - 1][0], y0 = centers[i - 1][1], x1 = centers[i][0], y1 = centers[i][1];
      var dxl = Math.abs(x1 - x0), dyl = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dxl - dyl;
      for (;;) {
        stamp(x0, y0);
        if (x0 === x1 && y0 === y1) break;
        var e2 = 2 * err;
        if (e2 > -dyl) { err -= dyl; x0 += sx; }
        if (e2 < dxl) { err += dxl; y0 += sy; }
      }
    }
    var edge = [];
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      if (!GRASS[g[y][x]]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return g[y + d[1]] && g[y + d[1]][x + d[0]] === "p"; })) edge.push([x, y]);
    }
    edge.forEach(function (c) { g[c[1]][c[0]] = "q"; });

    // Lagos con orilla irregular y arena alrededor.
    function lake(cxf, cyf, rxf, ryf, phase) {
      var cx = cxf * cols, cy = cyf * rows, rx = rxf * cols, ry = ryf * rows;
      for (var yy = 0; yy < rows; yy++) for (var xx = 0; xx < cols; xx++) {
        var nx = (xx - cx) / rx, ny = (yy - cy) / ry, ang = Math.atan2(ny, nx);
        var k = 1 + 0.16 * Math.sin(ang * 3 + phase) + 0.08 * Math.sin(ang * 5 + phase * 2);
        if (nx * nx + ny * ny <= k * k && !res[yy][xx] && GRASS[g[yy][xx]]) g[yy][xx] = rand() < 0.05 ? "W" : "w";
      }
    }
    lake(0.13, 0.17, 0.12, 0.10, 0.6);
    lake(0.50, 0.90, 0.08, 0.06, 2.1);
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      if (!GRASS[g[y][x]] || res[y][x]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(function (d) {
        var c = g[y + d[1]] && g[y + d[1]][x + d[0]]; return c === "w" || c === "W";
      })) g[y][x] = "s";
    }

    // Bosques: árboles agrupados y algunos sueltos, siempre fuera de las zonas reservadas.
    var clusters = [[0.06, 0.40], [0.45, 0.12], [0.60, 0.62], [0.93, 0.86], [0.40, 0.80], [0.92, 0.30], [0.20, 0.93], [0.62, 0.07]];
    var attempts = Math.floor(cols * rows / 14);
    function tryTree(tx, ty) {
      var cells = [];
      var shape = [[-1, -5], [0, -5], [1, -5], [-2, -4], [-1, -4], [0, -4], [1, -4], [2, -4],
        [-2, -3], [-1, -3], [0, -3], [1, -3], [2, -3], [-1, -2], [0, -2], [1, -2], [0, -1], [0, 0]];
      for (var i2 = 0; i2 < shape.length; i2++) {
        var cx2 = tx + shape[i2][0], cy2 = ty + shape[i2][1];
        if (cx2 < 0 || cy2 < 0 || cx2 >= cols || cy2 >= rows) return false;
        if (res[cy2][cx2] || !GRASS[g[cy2][cx2]]) return false;
        cells.push([cx2, cy2, shape[i2][1]]);
      }
      cells.forEach(function (c, idx) {
        var isTrunk = c[2] >= -1;
        var light = c[2] === -5 || (c[2] === -4 && shape[idx][0] <= -1);
        g[c[1]][c[0]] = isTrunk ? "k" : light ? "T" : "t";
      });
      return true;
    }
    for (var a = 0; a < attempts; a++) {
      var tx, ty;
      if (rand() < 0.7) {
        var cl = clusters[Math.floor(rand() * clusters.length)];
        tx = Math.round(cl[0] * cols + (rand() + rand() - 1) * 0.14 * cols);
        ty = Math.round(cl[1] * rows + (rand() + rand() - 1) * 0.14 * rows);
      } else { tx = Math.floor(rand() * cols); ty = Math.floor(rand() * rows); }
      tryTree(tx, ty);
    }

    // Flores y rocas sueltas.
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      if (!GRASS[g[y][x]] || res[y][x]) continue;
      var d = rand();
      if (d < 0.012) g[y][x] = "f"; else if (d < 0.018) g[y][x] = "F"; else if (d < 0.022) g[y][x] = "r";
    }
    return { cols: cols, rows: rows, grid: g.map(function (r) { return r.join(""); }), centers: centers };
  }

  function paint(canvas, data) {
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return false;
    canvas.width = data.cols; canvas.height = data.rows;
    for (var y = 0; y < data.rows; y++) for (var x = 0; x < data.cols; x++) {
      ctx.fillStyle = COLORS[data.grid[y][x]] || COLORS["."];
      ctx.fillRect(x, y, 1, 1);
    }
    return true;
  }

  var api = { COLORS: COLORS, generate: generate, reserved: reserved, paint: paint };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Terrain = api;
})(typeof window !== "undefined" ? window : globalThis);
