/* ═════════ track W: the wormhole. A century of talking machines, one hour in line ═════════ */
// A tunnel of printed rings, out at z = 5000. Each era is its own print world: newsprint sepia for
// the phonograph, pulp primaries mid-century, neon for the 80s and 90s, the brand stripes for now.
// Three machines stop and speak from comic panels; six more fly past with a snatch of their voice.
const ZW = 5000, WLEN = 560;
const ERA_PAL = {
  brand: [K.lilac, K.blue, K.cyan, K.coral, K.gold],
  sepia: [[240, 228, 198], [214, 176, 122], [170, 122, 80], [226, 198, 148], [128, 88, 60]],
  pulp: [[238, 226, 198], [226, 74, 58], [246, 196, 64], [64, 112, 178], [72, 164, 150]],
  neon: [[255, 76, 170], [40, 214, 232], [132, 84, 255], [255, 216, 64], [255, 126, 84]]
};
const ERA_BG = { // [background, haze]
  brand: [[11, 13, 28], [26, 28, 62]], sepia: [[26, 18, 13], [60, 44, 32]],
  pulp: [[12, 16, 34], [32, 40, 76]], neon: [[22, 8, 36], [58, 22, 82]]
};
const ERA_KEYS = [[0, "brand"], [34, "sepia"], [150, "sepia"], [196, "pulp"], [262, "pulp"], [312, "neon"], [386, "neon"], [436, "brand"], [800, "brand"]];
function eraMix(zr){
  for (let i = 0; i < ERA_KEYS.length - 1; i++){ const a = ERA_KEYS[i], b = ERA_KEYS[i + 1]; if (zr <= b[0]) return [a[1], b[1], sstep((zr - a[0]) / (b[0] - a[0]))]; }
  return ["brand", "brand", 0];
}
const eraCol = (zr, k) => { const m = eraMix(zr); return mixc(ERA_PAL[m[0]][k], ERA_PAL[m[1]][k], m[2]); };
// the counters: the year rewinds as you fall in, then runs forward; the line clock only runs forward
const YEARS = [[0, 2026], [40, 1877], [74, 1877], [146, 1910], [196, 1940], [246, 1960], [296, 1980], [356, 1990], [410, 2000], [456, 2010], [516, 2026], [800, 2026]];
const CLOCK = [[0, 0], [74, 120], [146, 540], [196, 1020], [246, 1440], [296, 1980], [356, 2460], [410, 2940], [456, 3480], [516, 4020], [800, 4020]];
function keyAt(T2, zr){
  if (zr <= T2[0][0]) return T2[0][1];
  for (let i = 0; i < T2.length - 1; i++){ const a = T2[i], b = T2[i + 1]; if (zr <= b[0]) return lerp(a[1], b[1], (zr - a[0]) / (b[0] - a[0])); }
  return T2[T2.length - 1][1];
}
// the machines, in order down the tunnel; side −1 is the left wall
const WM = [
  {k: "phonograph", s: 74, side: -1, era: "1877", name: "Phonograph", emo: "Anticipation", stop: 0, real: "Free merch. We got in line."},
  {k: "telephone", s: 146, side: 1, y: 1.3, era: "1910s", name: "Candlestick telephone", emo: "Confusion", card: [232, 214, 176], real: "When we first walked up, we had no idea where it went or how far."},
  {k: "radio", s: 196, side: -1, y: -1.2, era: "1940s", name: "Cathedral radio", emo: "Disbelief", card: [246, 196, 64], real: "It didn't stop. It wrapped around the entire floor."},
  {k: "transistor", s: 246, side: 1, y: 1.9, era: "1960s", name: "Transistor radio", emo: "Patience", card: [64, 112, 178], real: "We stayed put, sure it would speed up."},
  {k: "walkman", s: 296, side: -1, y: -0.4, era: "1980s", name: "Cassette player", emo: "Boredom", card: [255, 216, 64], real: "For most of it, our view was one long wall."},
  {k: "answering", s: 356, side: 1, era: "1990s", name: "Answering machine", emo: "Resignation", stop: 1, real: "Sessions came and went while we waited."},
  {k: "ipod", s: 410, side: -1, y: 1.5, era: "2000s", name: "MP3 player", emo: "Lost track of time", card: [255, 76, 170], real: "We had no idea how long we'd been waiting, or why."},
  {k: "phone", s: 456, side: 1, y: -0.9, era: "2010s", name: "Smartphone voice memo", emo: "Hope", card: K.coral, real: "We rounded the corner and finally saw the booths, and the headphones."},
  {k: "agent", s: 516, side: -1, era: "2026", name: "Voice agent, over headphones", emo: "Realization", stop: 2, real: "Three spoken questions for every person. That's why."}
];
const WSTOP = WM.filter(m => m.stop != null), WFLY = WM.filter(m => m.stop == null);
const INK = {w: 1.7, c: [11, 13, 28], a: 0.95}, INK1 = {w: 1, c: [11, 13, 28], a: 0.8};

/* ── shape helpers, all in a panel's local plane (x right, y up, smaller z nearer the viewer) ── */
const rrect = (x0, y0, x1, y1, r, z) => { const o = []; [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2], [x0 + r, y0 + r, PI], [x1 - r, y0 + r, PI * 1.5]].forEach(c => { for (let i = 0; i <= 3; i++){ const a = c[2] + i / 3 * PI / 2; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z]); } }); return o; };
const ell = (cx, cy, rx, ry, z, n, rot) => { const o = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0); for (let i = 0; i < n; i++){ const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c, z]); } return o; };
const arcb = (cx, cy, r0, r1, a0, a1, z, n) => { const o = []; for (let i = 0; i <= n; i++){ const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, z]); } for (let i = n; i >= 0; i--){ const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, z]); } return o; };
function hull(P){
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--){ const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up);
}
// a point in a group's local space, in the world (groups here only turn about y)
function wpt(g, x, y, z){
  const c = Math.cos(g.yaw), s = Math.sin(g.yaw);
  return [g.x + (g.dx || 0) + (c * x + s * z) * g.sx, g.y + (g.dy || 0) + y * g.sy, g.z + (g.dz || 0) + (-s * x + c * z) * g.sz];
}

/* ── the tunnel: rings of printed segments, a gutter between each, turning a little ring to ring ── */
function buildTunnel(){
  const g = group({name: "tunnel", zone: "WRM"}), NSEG = 10, WID = [3.4, 1.1, 2.3, 1.1, 2.9];
  W.wrings = [];
  for (let k = 0; 4 + k * 7 <= WLEN; k++){
    const z = ZW + 4 + k * 7, zr = z - ZW, ci = k % 5, r0 = 11, r1 = r0 + WID[ci], col = eraCol(zr, ci), rot = k * 0.11;
    for (let s = 0; s < NSEG; s++){
      const a0 = rot + s / NSEG * TAU, a1 = a0 + TAU / NSEG * 0.84, pts = [];
      for (let q = 0; q <= 3; q++){ const a = lerp(a0, a1, q / 3); pts.push([Math.cos(a) * r1, Math.sin(a) * r1, z]); }
      for (let q = 3; q >= 0; q--){ const a = lerp(a0, a1, q / 3); pts.push([Math.cos(a) * r0, Math.sin(a) * r0, z]); }
      const am = (a0 + a1) / 2;
      const p = poly(g, pts, col, {pl: 0.3, ht: ci === 0 ? {c: "dark", s: 0.34, g: [Math.cos(am) * r0, Math.sin(am) * r0, z, Math.cos(am) * r1, Math.sin(am) * r1, z], r: [0, 0.85], a: 0.55, cap: 160, max: 12} : null});
      p.rz = z; p.ht0 = p.ht; W.wrings.push(p);
    }
  }
  // print dust outside the tunnel, seen between the rings
  const d = group({name: "wdust", zone: "WRM"});
  W.dust = [];
  for (let i = 0; i < 240; i++){
    const a = rnd(i * 3 + 1) * TAU, r = 16 + Math.pow(rnd(i * 5 + 2), 0.7) * 34, z = ZW - 60 + rnd(i * 7 + 3) * (WLEN + 140), s = 0.25 + rnd(i * 11 + 4) * 0.6;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    const p = poly(d, [[x, y + s, z], [x + s, y, z], [x, y - s, z], [x - s, y, z]], mixc(eraCol(z - ZW, i % 5), [255, 255, 255], 0.2), {pl: -1, a: 0.8});
    p.rz = z; W.dust.push(p);
  }
  // the light at the far end
  const ex = group({name: "wexit", zone: "WRM", z: ZW + WLEN + 60});
  poly(ex, ell(0, 0, 13, 13, 0, 40), [255, 232, 190], {a: 0.22, em: 0.5, fog: 0, pl: -1, lay: -2});
  poly(ex, ell(0, 0, 8, 8, -0.1, 36), K.paper, {em: 1, fog: 0, pl: -1, lay: -2});
}

/* ── the five stripes: they curl into the mouth of the tunnel, and uncurl again at the end ── */
// each stripe is cut into short segments so the halftone grid only covers what's there (a ring's bounding box is mostly empty);
// the dots space by distance, not area, so the cuts line up and don't show
const SSEG = 12, SN = 60;
function buildStrip(name, z, i, rr, w, ds){
  const g = group({name, zone: "WRM", z}), ps = [];
  const ht = {c: "dark", s: ds, g: [0, 0, 0, rr + 3, 0, 0], mode: "rad", r: [0.2, 0.95], a: 0.5, cap: 1e5, max: 30};
  // the whole stripe underneath carries the out-of-register plates, so the cuts never show in them
  const under = poly(g, [[0, 0, 0], [1, 0, 0], [1, 1, 0]], RIBC[i], {pl: 0.7, pa: 0.6, fog: 0.3, bias: 2});
  for (let k = 0; k < SSEG; k++) ps.push(poly(g, [[0, 0, 0], [1, 0, 0], [1, 1, 0]], RIBC[i], {pl: -1, fog: 0.3, ht}));
  g.st = {rr, w, c: -1, ys: 0, ps: ps.concat([under]), segs: ps, under, ht, dots: true};
  return g;
}
// c = 0: a straight stripe at height ys; c = 1: a closed ring of radius rr. It bends, it doesn't morph.
function curlStrip(g, c, ys){
  const st = g.st; if (Math.abs(st.c - c) < 1e-4 && st.ys === ys) return; st.c = c; st.ys = ys;
  const L = TAU * st.rr, rho = st.rr / Math.max(0.0005, c), my = lerp(ys, -st.rr, Math.min(1, c)), per = SN / SSEG;
  const at = (q, v) => { const th = (q / SN - 0.5) * L / rho; return [(rho + v) * Math.sin(th), my + rho - (rho + v) * Math.cos(th), 0]; };
  const full = [];
  for (let q = 0; q <= SN; q++) full.push(at(q, st.w / 2));
  for (let q = SN; q >= 0; q--) full.push(at(q, -st.w / 2));
  setPts(st.under, full);
  st.segs.forEach((p, k) => {
    const q0 = k * per, q1 = (k + 1) * per + (k < SSEG - 1 ? 0.12 : 0), pts = [];
    for (let q = q0; q <= q1 + 1e-9; q += (q1 - q0) / per) pts.push(at(q, st.w / 2));
    for (let q = q1; q >= q0 - 1e-9; q -= (q1 - q0) / per) pts.push(at(q, -st.w / 2));
    setPts(p, pts);
  });
}
W.curl = 0; W.uncurl = 0; W.exitDx = 0;
function buildStrips(){
  W.pstrips = []; W.xstrips = [];
  for (let i = 0; i < 5; i++){
    W.pstrips.push(buildStrip("wps" + i, ZW - 3, i, 11.8 + i * 1.9, 1.35, 1.12));
    W.xstrips.push(buildStrip("wxs" + i, ZW + WLEN + 8, i, 15.6 + i * 1.75, 1.25, 0.9));
  }
}

/* ── the three stops: a comic panel each, in the print style of its era, with a part that breaks the frame ── */
function stopPanel(m, build){
  const x = m.side * 4.7, y = 1.0, z = ZW + m.s, w = 7.4, h = 7.8;
  const g = group({name: "wp-" + m.k, zone: "WRM", x, y, z, batch: true, bz: 0.6, bias: 0.4, on: 0, stag: 0});
  g.clip = Q(-w / 2, -h / 2, w / 2, h / 2, 0);
  const f = group({name: "wf-" + m.k, zone: "WRM", x, y, z, on: 0, stag: 0});
  const b = 0.36, x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  [Q(x0 - b, y0 - b, x1 + b, y0, -0.03), Q(x0 - b, y1, x1 + b, y1 + b, -0.03), Q(x0 - b, y0, x0, y1, -0.03), Q(x1, y0, x1 + b, y1, -0.03)].forEach(q => poly(f, q, K.paper, {pl: 0.8, pa: 0.7, bias: -0.5}));
  const pop = group({name: "wo-" + m.k, zone: "WRM", x, y, z, on: 0, anim: "pop", stag: 0.3});
  m.spk = build(g, pop);
  g.frame = f; g.pop = pop; m.g = g;
}
function buildPhonograph(g, pop){
  const paper = [236, 220, 184], tan = [210, 172, 118], brown = [150, 104, 66], dark = [62, 40, 28], brass = [222, 172, 78], brassL = [248, 210, 128];
  poly(g, Q(-5, -5, 5, 5, 1.4), paper, {lay: -4, ht: {c: tan, s: 0.3, g: [2.6, 3.6, 1.4, -3.8, -4, 1.4], mode: "rad", r: [0.12, 0.95], a: 0.9, cap: 2200}});
  for (let k = 0; k < 18; k += 2){ const a0 = k / 18 * TAU, a1 = (k + 1) / 18 * TAU; poly(g, [[2.7, 3.7, 1.3], [2.7 + Math.cos(a0) * 14, 3.7 + Math.sin(a0) * 14, 1.3], [2.7 + Math.cos(a1) * 14, 3.7 + Math.sin(a1) * 14, 1.3]], [226, 206, 164], {lay: -3, pl: -1}); }
  poly(g, Q(-5, -5, 5, -2.4, 1.0), tan, {lay: -2, ht: {c: brown, s: 0.2, g: [0, -2.4, 1, 0, -5, 1], r: [0.15, 0.8], a: 0.85, cap: 1400}});
  poly(g, Q(-5, -2.46, 5, -2.3, 0.95), dark, {lay: -1, pl: -1});
  // the cabinet, its lid, the wax cylinder on its carriage, the crank
  poly(g, Q(-3.0, -3.6, 0.9, -1.9, 0.3), [128, 80, 48], {lay: 0, ln: INK, ht: {c: "dark", s: 0.16, sq: true, ang: 0, g: [-3, -1.9, 0.3, -3, -3.6, 0.3], r: [0.1, 0.55], a: 0.55, cap: 700}});
  poly(g, Q(-2.6, -3.3, 0.5, -2.2, 0.25), [112, 68, 40], {lay: 1, ln: {w: 1, c: dark, a: 0.6}});
  poly(g, Q(-3.2, -1.95, 1.1, -1.65, 0.2), [168, 112, 66], {lay: 2, ln: INK});
  poly(g, Q(-2.4, -1.65, 0.1, -0.95, 0.15), brass, {lay: 3, ln: INK, ht: {c: [150, 104, 36], s: 0.1, sq: true, ang: 0, g: [-2.4, -0.95, 0.15, -2.4, -1.65, 0.15], r: [0.25, 0.75], a: 0.8, cap: 500}});
  poly(g, Q(-2.65, -1.7, -2.4, -0.9, 0.1), dark, {lay: 4});
  poly(g, Q(0.1, -1.7, 0.35, -0.9, 0.1), dark, {lay: 4});
  poly(g, Q(0.9, -2.9, 1.6, -2.72, 0.2), dark, {lay: 2});
  poly(g, ell(1.62, -2.81, 0.14, 0.14, 0.15, 10), brass, {lay: 3});
  poly(g, [[-0.25, -1.0, 0.05], [0.05, -1.0, 0.05], [1.35, 0.55, 0.05], [1.05, 0.65, 0.05]], dark, {lay: 5});
  // the horn bursts out of the panel
  const P0 = [1.2, 0.6], C = [2.75, 3.75], ang = Math.atan2(C[1] - P0[1], C[0] - P0[0]), nx = -Math.sin(ang), ny = Math.cos(ang), rot = ang - PI / 2;
  const mouth = ell(C[0], C[1], 2.05, 1.05, -0.5, 28, rot);
  poly(pop, hull([[P0[0] + nx * 0.17, P0[1] + ny * 0.17, -0.5], [P0[0] - nx * 0.17, P0[1] - ny * 0.17, -0.5]].concat(mouth)), brass, {bias: -1.0, ln: INK, ht: {c: "dark", s: 0.16, g: [C[0], C[1], -0.5, P0[0], P0[1], -0.5], r: [0, 0.75], a: 0.6, cap: 900}});
  poly(pop, mouth.map(p => [p[0], p[1], -0.56]), brassL, {bias: -1.1, ln: INK});
  poly(pop, ell(C[0] - Math.cos(ang) * 0.14, C[1] - Math.sin(ang) * 0.14, 1.62, 0.74, -0.6, 26, rot), dark, {bias: -1.2, pl: -1});
  return [C[0], C[1], -0.6];
}
function buildAnswering(g, pop){
  const bg = [42, 14, 72], pink = [255, 76, 170], cy = [64, 220, 240], body = [48, 44, 66], dark = [24, 22, 36], cream = [228, 222, 206];
  poly(g, Q(-5, -5, 5, 5, 1.4), bg, {lay: -5, ht: {c: pink, sq: true, ang: 0.785, s: 0.24, g: [-3.7, 4, 1.4, 3.7, -0.5, 1.4], r: [0.7, 0], a: 0.75, cap: 2000}});
  // a low striped sun over a glowing grid
  poly(g, ell(0, 0.1, 3.0, 3.0, 1.3, 40), [255, 132, 90], {lay: -4, em: 0.2, ht: {c: pink, s: 0.18, g: [0, 3.1, 1.3, 0, 0.1, 1.3], r: [0, 0.95], a: 0.9, cap: 1400}});
  for (let q = 0; q < 4; q++){ const y = 1.55 - q * 0.42; poly(g, Q(-3.2, y - 0.07 - q * 0.04, 3.2, y, 1.25), bg, {lay: -3, pl: -1}); }
  poly(g, Q(-5, -5, 5, 0.1, 1.1), [20, 6, 38], {lay: -2});
  for (let q = 0; q < 7; q++){ const t = q / 6, y = 0.1 - Math.pow(t, 1.7) * 5.2; poly(g, Q(-5, y - 0.03 - t * 0.03, 5, y + 0.03 + t * 0.03, 1.05), cy, {lay: -1, em: 0.55, pl: -1}); }
  for (let q = -6; q <= 6; q++){ const xt = q * 0.42, xb = q * 2.1; poly(g, [[xt - 0.025, 0.1, 1.05], [xt + 0.025, 0.1, 1.05], [xb + 0.07, -5, 1.05], [xb - 0.07, -5, 1.05]], cy, {lay: -1, em: 0.55, pl: -1}); }
  // the machine: a wedge of black plastic, a tape window, buttons, the message light, the handset
  poly(g, [[-2.9, -3.4, 0.3], [2.9, -3.4, 0.3], [2.5, -1.7, 0.3], [-2.5, -1.7, 0.3]], body, {lay: 0, ln: INK});
  poly(g, Q(-2.9, -3.75, 2.9, -3.4, 0.25), dark, {lay: 1, ln: INK});
  poly(g, Q(-2.2, -3.05, -0.3, -2.05, 0.2), cream, {lay: 1, ln: INK});
  [-1.72, -0.78].forEach(x => { poly(g, ell(x, -2.55, 0.3, 0.3, 0.15, 16), dark, {lay: 2}); poly(g, ell(x, -2.55, 0.1, 0.1, 0.1, 8), cream, {lay: 3}); });
  poly(g, Q(-1.72, -2.88, -0.78, -2.8, 0.14), [90, 60, 40], {lay: 2});
  [[0.2, cy], [0.85, pink], [1.5, [255, 214, 64]]].forEach(b => poly(g, Q(b[0], -3.15, b[0] + 0.48, -2.85, 0.2), b[1], {lay: 1, ln: INK1}));
  poly(g, Q(0.2, -2.65, 2.15, -2.05, 0.2), dark, {lay: 1, ht: {c: [130, 126, 160], s: 0.08, g: [0.2, -2.05, 0.2, 2.15, -2.65, 0.2], r: [0.7, 0.7], a: 1, cap: 300}});
  W.led = poly(g, ell(2.2, -1.95, 0.13, 0.13, 0.15, 10), [255, 64, 64], {lay: 2, em: 1, pl: -1});
  poly(g, rrect(-2.4, -1.75, 1.6, -1.25, 0.22, 0.1), [58, 54, 80], {lay: 2, ln: INK});
  [-2.1, 1.3].forEach(x => poly(g, ell(x, -1.4, 0.62, 0.42, 0.05, 18), [58, 54, 80], {lay: 3, ln: INK}));
  // sound arcs leave the speaker and break out of the panel
  W.arcs = [];
  for (let k = 0; k < 3; k++){ const r = 2.2 + k * 1.5; W.arcs.push(poly(pop, arcb(1.2, -2.35, r, r + 0.22, PI * 0.62, PI * 1.08, -0.6, 16), cy, {bias: -1.0, em: 0.8, pl: 0.5})); }
  return [1.2, -2.35, -0.3];
}
function buildAgent(g){
  poly(g, Q(-5, -5, 5, 5, 1.4), [16, 18, 46], {lay: -4, ht: {c: K.blue, s: 0.26, g: [0, -1.4, 1.4, 4.6, -1.4, 1.4], mode: "rad", r: [0.95, 0.05], a: 0.9, cap: 2600}});
  poly(g, Q(-5, -5, 5, -3.3, 0.9), [36, 41, 86], {lay: -2, ht: {c: "dark", s: 0.2, g: [0, -3.3, 0.9, 0, -5, 0.9], r: [0, 0.6], a: 0.5, cap: 800}});
  poly(g, Q(-5, -3.32, 5, -3.12, 0.85), K.gold, {lay: -1, em: 0.45, pl: -1});
  // the headphones: band, sliders, cups, cushions
  poly(g, arcb(0, -0.6, 2.45, 2.9, 0.02, PI - 0.02, 0.35, 24), [54, 61, 122], {lay: 0, ln: INK});
  poly(g, arcb(0, -0.6, 2.56, 2.66, 0.3, PI - 0.3, 0.3, 20), K.lilac, {lay: 1, pl: -1, a: 0.6});
  [-1, 1].forEach(s => {
    poly(g, Q(s * 2.65 - 0.2, -1.2, s * 2.65 + 0.2, -0.55, 0.3), [120, 130, 200], {lay: 1, ln: INK});
    poly(g, rrect(Math.min(s * 3.45, s * 1.95), -3.0, Math.max(s * 3.45, s * 1.95), -1.05, 0.5, 0.25), [44, 50, 104], {lay: 2, ln: INK, ht: {c: K.blue, s: 0.1, g: [s * 2.7, -1.05, 0.25, s * 2.7, -3.0, 0.25], r: [0, 0.6], a: 0.7, cap: 300}});
    poly(g, rrect(s > 0 ? 1.8 : -2.1, -2.8, s > 0 ? 2.1 : -1.8, -1.25, 0.12, 0.2), K.lilac, {lay: 3});
  });
  // the voice itself: a live orb where a head would be
  W.orb = [[1.25, K.cyan, {lay: 4, a: 0.35, em: 0.6, pl: -1}], [0.82, K.blue, {lay: 5, em: 0.8, pl: 0.4}], [0.4, K.paper, {lay: 6, em: 1, pl: -1}]].map((o, k) => { const p = poly(g, ell(0, -2.0, o[0], o[0], 0.15 - k * 0.05, 32), o[1], o[2]); p.r0 = o[0]; p.zz = 0.15 - k * 0.05; return p; });
  // three quick questions; the first one is lit
  [-0.8, 0, 0.8].forEach((x, i) => poly(g, ell(x, -3.75, 0.17, 0.17, 0.6, 12), i ? [74, 82, 150] : K.gold, {lay: 0, em: i ? 0 : 0.8, pl: -1}));
  return [0, -2.0, 0];
}

/* ── six machines that fly past on printed cards ── */
const FLY = {
  telephone(g){ const d = [44, 32, 26], b = [214, 166, 80];
    poly(g, ell(0, -2.25, 1.35, 0.34, 0.3, 20), d, {ln: INK, lay: 0});
    poly(g, Q(-0.17, -2.2, 0.17, 1.0, 0.25), d, {ln: INK, lay: 1});
    poly(g, Q(-0.4, 0.2, 1.35, 0.32, 0.22), b, {lay: 1});
    poly(g, [[-0.8, 1.0, 0.2], [0.8, 1.0, 0.2], [0.5, 1.75, 0.2], [-0.5, 1.75, 0.2]], d, {ln: INK, lay: 2});
    poly(g, ell(0, 1.75, 0.56, 0.17, 0.15, 16), b, {ln: INK, lay: 3});
    poly(g, rrect(1.15, -1.0, 1.55, 0.55, 0.15, 0.2), d, {ln: INK, lay: 2});
    poly(g, ell(1.35, 0.6, 0.34, 0.13, 0.15, 14), b, {ln: INK, lay: 3});
    const cd = []; for (let q = 0; q <= 8; q++) cd.push([1.35 - q * 0.14, -1.0 - q * 0.13 + 0.12 * Math.sin(q * 2.2), 0.24]);
    poly(g, band(cd, 0.07), d, {lay: 1});
  },
  radio(g){ const wd = [128, 64, 40], cr = [236, 216, 172], dk = [60, 30, 22], gd = [246, 196, 64];
    const arch = (w, y0, yc, z) => { const o = [[-w, y0, z], [w, y0, z]]; for (let q = 0; q <= 16; q++){ const a = q / 16 * PI; o.push([Math.cos(a) * w, yc + Math.sin(a) * w, z]); } return o; };
    poly(g, arch(1.95, -2.4, 0.2, 0.3), wd, {ln: INK, lay: 0, ht: {c: "dark", s: 0.14, sq: true, ang: 0, g: [0, 2.2, 0.3, 0, -2.4, 0.3], r: [0.05, 0.5], a: 0.5, cap: 500}});
    poly(g, arch(1.35, -0.9, 0.2, 0.25), cr, {ln: INK, lay: 1});
    for (let q = -2; q <= 2; q++){ const x = q * 0.48; poly(g, Q(x - 0.07, -0.9, x + 0.07, 0.2 + Math.sqrt(Math.max(0, 1.35 * 1.35 - x * x)) - 0.14, 0.2), dk, {lay: 2}); }
    poly(g, Q(-1.3, -1.95, 1.3, -1.25, 0.25), cr, {ln: INK, lay: 1});
    poly(g, Q(0.15, -1.9, 0.22, -1.3, 0.2), K.coral, {lay: 2});
    [-1.0, 1.0].forEach(x => poly(g, ell(x, -2.15, 0.18, 0.18, 0.2, 12), gd, {lay: 2, ln: INK1}));
  },
  transistor(g){ const rd = [214, 70, 56], cr = [238, 226, 198], mt = [206, 208, 220];
    poly(g, [[1.55, 1.3, 0.35], [1.68, 1.3, 0.35], [2.6, 3.5, 0.35], [2.48, 3.55, 0.35]], mt, {lay: 0, ln: INK1});
    poly(g, rrect(-2.2, -1.55, 2.2, 1.55, 0.45, 0.3), rd, {ln: INK, lay: 1});
    poly(g, rrect(-1.95, -1.25, 0.15, 1.25, 0.2, 0.25), cr, {lay: 2, ht: {c: [60, 40, 40], s: 0.11, g: [-1, 1.25, 0.25, -1, -1.25, 0.25], r: [0.8, 0.8], a: 1, cap: 260}});
    poly(g, ell(1.15, 0, 0.72, 0.72, 0.25, 24), cr, {lay: 2, ln: INK});
    poly(g, Q(1.12, -0.6, 1.18, 0.6, 0.2), rd, {lay: 3});
  },
  walkman(g){ const bl = [70, 84, 190], dk = [26, 24, 40], cr = [236, 230, 214], or = [255, 126, 84];
    poly(g, arcb(0, 1.0, 1.85, 2.1, 0.12, PI - 0.12, 0.35, 18), dk, {lay: 0, ln: INK});
    [-1, 1].forEach(s => poly(g, ell(s * 1.95, 1.2, 0.36, 0.55, 0.3, 16), or, {lay: 1, ln: INK}));
    poly(g, rrect(-1.8, -2.6, 1.8, 0.6, 0.25, 0.3), bl, {lay: 1, ln: INK});
    poly(g, Q(-1.45, -1.6, 1.45, -0.1, 0.25), dk, {lay: 2});
    [-0.65, 0.65].forEach(x => { poly(g, ell(x, -0.85, 0.36, 0.36, 0.2, 16), cr, {lay: 3}); poly(g, ell(x, -0.85, 0.12, 0.12, 0.15, 8), dk, {lay: 4}); });
    [-1.3, -0.55, 0.2, 0.95].forEach((x, i) => poly(g, Q(x, -2.35, x + 0.55, -2.0, 0.25), i ? cr : or, {lay: 2, ln: INK1}));
  },
  ipod(g){ const wh = [238, 238, 246], gr = [196, 198, 212];
    poly(g, band([[0.2, -2.6, 0.32], [0.5, -3.3, 0.32], [1.3, -3.6, 0.32]], 0.06), wh, {lay: 0});
    poly(g, rrect(-1.45, -2.65, 1.45, 2.65, 0.4, 0.3), wh, {lay: 1, ln: INK});
    poly(g, rrect(-1.1, 0.35, 1.1, 2.25, 0.12, 0.25), [110, 170, 230], {lay: 2, ln: INK1, ht: {c: "light", s: 0.1, g: [0, 2.25, 0.25, 0, 0.35, 0.25], r: [0.6, 0], a: 0.6, cap: 200}});
    poly(g, ell(0, -1.15, 1.0, 1.0, 0.25, 28), gr, {lay: 2, ln: INK1});
    poly(g, ell(0, -1.15, 0.36, 0.36, 0.2, 16), wh, {lay: 3});
  },
  phone(g){
    poly(g, rrect(-1.35, -2.65, 1.35, 2.65, 0.38, 0.3), [26, 28, 44], {lay: 0, ln: INK});
    poly(g, rrect(-1.15, -2.3, 1.15, 2.3, 0.16, 0.25), [32, 44, 92], {lay: 1});
    for (let q = 0; q < 9; q++){ const h = 0.25 + 1.1 * Math.abs(Math.sin(q * 1.7 + 0.4)), x = -0.9 + q * 0.225; poly(g, Q(x - 0.06, 0.4 - h / 2, x + 0.06, 0.4 + h / 2, 0.2), K.cyan, {lay: 2, em: 0.5, pl: -1}); }
    poly(g, ell(0, -1.5, 0.3, 0.3, 0.2, 16), K.coral, {lay: 2, em: 0.6});
  }
};
function buildFlyby(m){
  const g = group({name: "wfly-" + m.k, zone: "WRM", x: m.side * 6.3, y: m.y, z: ZW + m.s, yaw: -m.side * 0.42, sx: 0.92, sy: 0.92, sz: 0.92, batch: true, bz: 0.3});
  poly(g, rrect(-2.6, -2.9, 2.6, 2.9, 0.3, 0.6), m.card, {lay: -2, pl: 0.6, ln: {w: 2.4, c: K.paper, a: 0.95}, ht: {c: "dark", s: 0.28, g: [-2.6, 2.9, 0.6, 2.6, -2.9, 0.6], r: [0, 0.7], a: 0.55, cap: 900}});
  FLY[m.k](g);
  m.g = g;
}
function buildWormhole(){
  buildTunnel(); buildStrips();
  stopPanel(WSTOP[0], buildPhonograph); stopPanel(WSTOP[1], buildAnswering); stopPanel(WSTOP[2], buildAgent);
  WFLY.forEach(buildFlyby);
}

/* ── every frame in the tunnel ── */
let wPrevZ = null, wWait = 0, wIn = false;
const BAL = {line: null, spans: [], lit: -1, side: 0};
function wormUpdate(T, dt){
  R.shake *= Math.exp(-dt / 0.22);
  const inW = R.zone === "WRM";
  if (inW !== wIn){ wIn = inW; $("#app").classList.toggle("wrm", inW); if (!inW) $("#bal").classList.remove("on"); }
  if (!inW){ wPrevZ = null; return; }
  if (AU.ctx && !AU.vload) loadVoices();
  const tz = R.cam.tz + R.off.z, zr = tz - ZW, ez = CB.ez;
  // each era tints the air
  const m = eraMix(zr), A = ERA_BG[m[0]], B = ERA_BG[m[1]], bg = mixc(A[0], B[0], m[2]), hz = mixc(A[1], B[1], m[2]);
  R.bg.r = bg[0]; R.bg.g = bg[1]; R.bg.b = bg[2]; R.haze.r = hz[0]; R.haze.g = hz[1]; R.haze.b = hz[2];
  // only rings near the camera are drawn; the ones by a speaking machine breathe with the voice
  const b = BEATS[cur], sz = b.stop != null ? ZW + WSTOP[b.stop].s : b.id === "twist" ? ZW + WLEN : ZW;
  for (const p of W.wrings){
    const de = Math.abs(p.rz - ez); p.hide = de > 185; if (p.hide) continue;
    const d = Math.abs(p.rz - sz); p.em = d < 22 ? 0.3 * VX.e * (1 - d / 22) : 0;
    // dots fade out with distance: past the fog they cost time and print nothing you can see
    if (p.ht0){ const k = sstep((115 - de) / 35); p.ht = k > 0.02 ? p.ht0 : null; p.ht0.a = 0.55 * k; }
  }
  for (const p of W.dust) p.hide = Math.abs(p.rz - ez) > 150;
  // the stripes (out of sight, out of the draw list)
  for (const g of W.pstrips.concat(W.xstrips)){
    const st = g.st, de = Math.abs(g.z - ez), hid = de > 200;
    if (st.hid !== hid){ st.hid = hid; st.ps.forEach(p => p.hide = hid); }
    // dots only up close: the portal is seen from about 57 away, the twist from about 41; the exit seen from the last stop stays plain
    const k = g.z > ZW + 100 ? sstep((64 - de) / 14) : sstep((84 - de) / 20), on = k > 0.02;
    st.ht.a = 0.5 * k; if (on !== st.dots){ st.dots = on; st.segs.forEach(p => p.ht = on ? st.ht : null); }
  }
  W.pstrips.forEach((g, i) => { curlStrip(g, W.curl, (i - 2) * 2.4); g.roll = (i - 2) * 0.42 * clamp(W.curl, 0, 1); });
  W.xstrips.forEach((g, i) => { curlStrip(g, 1 - 0.975 * W.uncurl, 4.2 + i * 1.6); g.roll = (i - 2) * 0.42 * (1 - W.uncurl); g.dx = W.exitDx * (1 + i * 0.12); });
  // stop panels swing in like cards; frames and pop-outs follow
  for (const s of WSTOP){
    const g = s.g, e = g.on, sd = s.side;
    g.yaw = lerp(-sd * 1.45, -sd * 0.3, e); g.dy = lerp(-2.5, 0, e); g.dz = lerp(3, 0, e);
    for (const f of [g.frame, g.pop]){ f.x = g.x; f.y = g.y; f.z = g.z; f.dy = g.dy; f.dz = g.dz; f.yaw = g.yaw; f.on = f === g.pop ? clamp(e * 1.5 - 0.5, 0, 1.2) : e; }
  }
  // the answering machine's light blinks; its arcs and the agent's orb follow the voice
  const blink = Math.floor(T * 1.6) % 2; W.led.em = blink ? 1 : 0.1; W.led.c = blink ? [255, 70, 70] : [110, 30, 40];
  const ve = (k) => b.stop === k ? VX.e : 0;
  W.arcs.forEach((p, k) => { p.a = clamp(0.22 + 1.3 * ve(1) - k * 0.1, 0.12, 1); });
  W.orb.forEach((p, k) => setPts(p, ell(0, -2.0, p.r0 * (1 + [0.38, 0.22, 0.14][k] * ve(2)), p.r0 * (1 + [0.38, 0.22, 0.14][k] * ve(2)), p.zz, 32)));
  // machines that fly past: a caption as each approaches, a snatch of its voice as it goes by
  W.tagA = lerp(W.tagA || 0, busy ? 1 : 0, 1 - Math.exp(-dt / 0.25));
  for (const f of WFLY){
    const d = f.g.z - ez, s = sstep((66 - d) / 14) * sstep((d - 3) / 5) * W.tagA;
    if (s > 0.01){ const p = wpt(f.g, 0, 3.3, 0.3); tag(p[0], p[1], p[2], f.era.toUpperCase() + " · " + f.emo.toUpperCase(), {s, rot: -0.03 * f.side, dy: -0.5}); }
  }
  if (wPrevZ !== null && Math.abs(ez - wPrevZ) < 40){
    if (ez > wPrevZ) for (const f of WFLY){ const zc = f.g.z - 18; if (wPrevZ < zc && ez >= zc) wPass(f); }
    for (const zb of [34, 173, 287, 411]) if ((wPrevZ - ZW - zb) * (ez - ZW - zb) < 0){ R.shake = Math.max(R.shake, 3); sfx("glitch", 0.55); }
  }
  wPrevZ = ez;
  // the counters
  if (!busy) wWait += dt;
  const yr = String(Math.round(keyAt(YEARS, zr))), sec = Math.floor(keyAt(CLOCK, zr) + wWait * 3);
  const cl = Math.floor(sec / 3600) + ":" + String(Math.floor(sec / 60) % 60).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  const ly = $("#lyr"), lc = $("#lcl"); if (ly.textContent !== yr) ly.textContent = yr; if (lc.textContent !== cl) lc.textContent = cl;
  balloonUpdate();
}
function wPass(f){
  R.shake = Math.max(R.shake, 2.2);
  sfx("tune", 0.8);
  if (MODES[S.mode] !== "OFF") voiceSnip(f.k);
}

/* ── the speech balloon: the machine's own words, lit as they're spoken ── */
function balloonSet(b){
  const bal = $("#bal"), t = $("#balt");
  bal.classList.remove("on");
  const m = b.stop != null ? WSTOP[b.stop] : null;
  BAL.line = m ? b.lines[0] : null; BAL.spans = []; BAL.lit = -1;
  if (!m) return;
  while (t.firstChild) t.removeChild(t.firstChild);
  TEXT[BAL.line].split(" ").forEach(w => { const s = el("span", "bw", w); t.appendChild(s); t.appendChild(document.createTextNode(" ")); BAL.spans.push(s); });
  bal.classList.toggle("R", m.side < 0); bal.classList.toggle("L", m.side > 0);
}
function balloonShow(){ if (BAL.line && R.zone === "WRM") $("#bal").classList.add("on"); }
function balloonUpdate(){
  if (!BAL.line) return;
  const n = BAL.spans.length, narr = started && MODES[S.mode] !== "OFF";
  let lit;
  if (playing === BAL.line){ const du = aud.duration || secOf(BAL.line); lit = Math.ceil(clamp((aud.currentTime || 0) / du * 1.08, 0, 1) * n); }
  else lit = !narr || doneLines > 0 ? n : 0;
  if (lit === BAL.lit) return;
  BAL.lit = lit; BAL.spans.forEach((s, i) => s.classList.toggle("on", i < lit));
}

/* ── moving through the tunnel: long falls with a roll and a lens that widens at speed ── */
function wMove(c, d, fwd){
  const t = camTarget(c), k = S.calm ? 0.3 : 1, main = Object.assign({}, t);
  delete main.roll; delete main.fov;
  G.killTweensOf(R.cam);
  G.to(R.cam, Object.assign({duration: d, ease: "power3.inOut"}, main));
  G.to(R.cam, {keyframes: [{roll: t.roll + (fwd ? 1 : -1) * 0.7 * k, fov: t.fov + 16 * k, duration: d * 0.5, ease: "power2.in"}, {roll: t.roll, fov: t.fov, duration: d * 0.5, ease: "power2.out"}]});
  if (c.creep) G.to(R.cam, Object.assign({duration: 40, ease: "none", delay: d}, c.creep));
}
function wEnter(i, from){
  const id = BEATS[i].id, fid = BEATS[from].id, fwd = i > from, dz = Math.abs(CAM[id].tz - CAM[fid].tz);
  const d = dur(id === "twist" || fid === "twist" ? 3.4 : clamp(2.4 + dz / 110, 2.6, 4.6));
  applyState(id, d);
  wMove(CAM[id], d, fwd);
  sfx("fall", 0.9, 0.05, fwd ? 1 : 0.85);
  if (fid === "portal" && fwd) sfx("riser", 0.7);
  sfx("land", 0.6, d - 0.3);
  wIntro(id, d);
  return d;
}
// set what belongs to a tunnel beat; the panel ahead stays folded until the camera gets there
function wState(id, d){
  const b = BEATS[BI[id]], si = b.stop != null ? b.stop : id === "portal" ? -1 : 3;
  WSTOP.forEach((m, k) => {
    const g = m.g;
    if (k < si){ G.killTweensOf(g, "on"); g.on = 1; }
    else if (k > si && g.on > 0){ G.killTweensOf(g, "on"); if (d) G.to(g, {on: 0, duration: 0.5, ease: "power2.in"}); else g.on = 0; }
  });
  if (id !== "portal"){ G.killTweensOf(W, "curl"); W.curl = 1; }
  if (id !== "twist"){ G.killTweensOf(W, "uncurl,exitDx"); if (d && W.uncurl > 0.01) G.to(W, {uncurl: 0, exitDx: 0, duration: 1.2, ease: "power2.inOut"}); else { W.uncurl = 0; W.exitDx = 0; } }
  R.off.x = R.off.y = R.off.z = 0;
  wWait = 0;
  balloonSet(b);
}
function wIntro(id, arr){
  const b = BEATS[BI[id]];
  if (id === "portal" && W.curl < 0.99){
    G.killTweensOf(W, "curl"); W.curl = 0;
    G.to(W, {curl: 1, duration: 2.3, delay: arr * 0.5, ease: "back.out(1.2)"});
    G.delayedCall(arr * 0.5 + 1.2, () => { sfx("snap", 0.9); sfx("land", 0.6); });
  }
  if (b.stop != null){
    const g = WSTOP[b.stop].g;
    if (g.on < 0.99){ G.killTweensOf(g, "on"); g.on = 0; G.to(g, {on: 1, duration: 0.95, delay: Math.max(0, arr - 0.5), ease: "back.out(1.5)"}); G.delayedCall(Math.max(0, arr - 0.35), () => sfx("snap")); }
  }
  if (id === "twist"){
    G.killTweensOf(W, "uncurl,exitDx"); W.uncurl = 0; W.exitDx = 0;
    G.to(W, {uncurl: 1, duration: 2.6, delay: arr + 0.2, ease: "power3.inOut"});
    G.to(W, {exitDx: -60, duration: 40, delay: arr + 0.2, ease: "none"});
    G.delayedCall(arr + 0.3, () => sfx("whoosh2", 0.8));
  }
}
function wInstant(id){
  const b = BEATS[BI[id]];
  if (b.stop != null) WSTOP[b.stop].g.on = 1;
  if (id === "portal" || id === "twist") wIntro(id, 0.4);
}
