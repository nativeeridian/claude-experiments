/* ═════════ the world: one city block, one concert hall, one comic page ═════════ */
// Three zones. EXT: the road, the plaza and David Geffen Hall at dusk. INT: inside the hall
// (stage at the local origin, audience toward −z, shifted to z = 1000). CMP: two comic panels.
const K = {
  ink0: [11, 13, 28], ink1: [17, 20, 44], ink2: [25, 29, 62], ink3: [36, 41, 86], ink4: [54, 61, 122], ink5: [78, 88, 160],
  paper: [244, 240, 230], lilac: [215, 220, 251], blue: [93, 118, 255], cyan: [44, 198, 228], coral: [255, 103, 72], gold: [255, 189, 46],
  stone: [200, 204, 238], stone2: [124, 130, 180], warm: [118, 44, 40],
  wood: [214, 128, 70], wood2: [168, 92, 56], wood3: [96, 52, 40], woodL: [246, 172, 104], plum: [84, 28, 54], plum2: [132, 48, 76]
};
const ZI = 1000, ZC = 3000;
const W = {}; // named groups
const Q = (x0, y0, x1, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const QXZ = (x0, z0, x1, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
const QYZ = (z0, y0, z1, y1, x) => [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];
const circ = (cx, cy, cz, rx, rz, n, plane) => { const o = []; for (let i = 0; i < n; i++){ const a = i / n * TAU; o.push(plane === "xy" ? [cx + Math.cos(a) * rx, cy + Math.sin(a) * rz, cz] : [cx + Math.cos(a) * rx, cy, cz + Math.sin(a) * rz]); } return o; };
// a band hanging under a polyline (balcony fronts, seat rows): top points, then the bottom ones back
const band = (pts, h) => pts.concat(pts.slice().reverse().map(p => [p[0], p[1] - h, p[2]]));

/* ── the brand stripes: five ribbons that float on the title, lie down into the road, return at the end ── */
const RIBC = [K.lilac, K.blue, K.cyan, K.coral, K.gold];
const RIB_TITLE = [
  {x: -3, y: 4.4, z: -164, roll: 0.13, sy: 1.9}, {x: 4, y: 7.3, z: -171, roll: 0.1, sy: 2.3}, {x: -5, y: 9.9, z: -161, roll: 0.15, sy: 1.7},
  {x: 2, y: 12.6, z: -169, roll: 0.09, sy: 2.4}, {x: -1, y: 15.3, z: -163, roll: 0.12, sy: 1.9}];
function ribPose(i, k){
  if (k === "title"){ const t = RIB_TITLE[i]; return {x: t.x, y: t.y, z: t.z, yaw: 0, pitch: 0, roll: t.roll, sx: 1, sy: t.sy}; }
  if (k === "road") return {x: (i - 2) * 3.05, y: 0.03 + i * 0.002, z: -92, yaw: PI / 2, pitch: -PI / 2, roll: 0, sx: 116 / 70, sy: 2.7};
  // end: back to the title arrangement, on the comic page, drifting right
  const t = RIB_TITLE[i]; return {x: t.x + 4, y: t.y - 9.5, z: ZC + 2 + (t.z + 166) * 0.6, yaw: 0, pitch: 0, roll: t.roll * 0.8, sx: 1, sy: t.sy * 0.9};
}
function buildRibbons(){
  W.rib = [];
  for (let i = 0; i < 5; i++){
    const g = group({name: "rib" + i, zone: "ALL", on: 1}), s = 0.9;
    poly(g, [[-35, -0.5, 0], [35, -0.5, 0], [35 + s, 0.5, 0], [-35 + s, 0.5, 0]], RIBC[i], {pl: 0.7, pa: 0.6, fog: 0.4, ht: {c: "dark", s: 0.5, g: [-35, 0, 0, -5, 0, 0], r: [0.95, 0], a: 0.55, cap: 2600, max: 13}});
    Object.assign(g, ribPose(i, "title"));
    W.rib.push(g);
  }
}

/* ── outside: ground, road, plaza, the city, the hall, the fountain, the Met ── */
function buildExterior(){
  const gr = group({name: "ground", zone: "EXT"});
  poly(gr, QXZ(-700, -700, 700, 900, 0), K.ink1, {lay: -4, pl: -1, fog: 0.2});
  poly(gr, QXZ(-9.4, -240, 9.4, -34, 0.005), K.ink0, {lay: -3, pl: -1, fog: 0.3});
  poly(gr, QXZ(-62, -34, 62, 1, 0.006), K.ink2, {lay: -3, pl: -1, fog: 0.3, ht: {c: K.ink4, s: 0.9, g: [-11, 0, -18, -11, 0, 20], mode: "rad", r: [0.75, 0.05], a: 0.8, cap: 2400}});
  for (let k = 0; k < 9; k++) poly(gr, QXZ(-8 + k * 2, -36.4, -7 + k * 2, -34.6, 0.01), K.lilac, {lay: -2, pl: -1, a: 0.75, fog: 0.4}); // a crosswalk at the plaza's edge

  // the street: buildings rise on both sides, sunset on the faces that look right
  const city = group({name: "city", zone: "EXT", anim: "rise", stag: 0.7, on: 0});
  let z = -235;
  for (let side = -1; side <= 1; side += 2){
    z = -235 + (side > 0 ? 7 : 0);
    let k = 0;
    while (z < -44){
      const wz = 11 + rnd(k * 7 + side * 3) * 13, h = 13 + Math.pow(rnd(k * 11 + side * 5), 1.4) * 42, xn = side * (13.5 + rnd(k * 3 + side) * 4), wx = 10 + rnd(k * 5 + side * 9) * 12;
      const x0 = side < 0 ? xn - wx : xn, x1 = side < 0 ? xn : xn + wx, z0 = z, z1 = z + wz, d = (z + 235) / 200 * 0.85 + rnd(k) * 0.1;
      const front = side < 0 ? K.ink2 : K.ink2, roadFace = side < 0 ? [92, 64, 112] : K.ink1;
      poly(city, Q(x0, 0, x1, h, z0), front, {d, ht: k % 2 ? {c: K.gold, sq: true, s: 1.7, g: [0, 0, z0, 0, h, z0], r: [0.42, 0.08], a: 0.85, ang: 0, cap: 700, min: 5, max: 30} : null});
      poly(city, QYZ(z0, 0, z1, h, xn), roadFace, {d});
      poly(city, Q(x0, h, x1, h + 0.5, z0 - 0.02), side < 0 ? K.coral : K.ink4, {d, a: side < 0 ? 0.85 : 1}); // rim light along the roof
      if (rnd(k * 13 + side) > 0.55){ const tw = wx * 0.4, tx = (x0 + x1) / 2 - tw / 2, th = h + 4 + rnd(k + 40) * 9; poly(city, Q(tx, h, tx + tw, th, z0 + 3), K.ink3, {d: d + 0.05}); }
      z += wz + 1.5 + rnd(k * 17 + side) * 4; k++;
    }
  }
  // street lamps: a rhythm of gold points for the dolly
  const lamps = group({name: "lamps", zone: "EXT", anim: "rise", stag: 0.75, on: 0});
  for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 12; k++){
    const zz = -228 + k * 15.5 + (s > 0 ? 7 : 0), x = s * 10.6, d = k / 12 * 0.9;
    poly(lamps, [[x - 0.09, 0, zz], [x + 0.09, 0, zz], [x + 0.06, 6.2, zz], [x - 0.06, 6.2, zz]], K.ink4, {d, pl: -1});
    poly(lamps, [[x, 6.2, zz], [x - s * 1.3, 6.4, zz], [x - s * 1.3, 6.15, zz], [x, 6.0, zz]], K.ink4, {d, pl: -1});
    poly(lamps, circ(x - s * 1.3, 5.95, zz - 0.01, 0.34, 0.2, 10, "xy"), K.gold, {d, em: 1, emk: 1.1, pl: 0.4});
  }
  // the skyline behind the hall: three flat cut-outs, hazier with distance
  const sky = group({name: "skyline", zone: "EXT", anim: "rise", stag: 0.5, on: 0});
  [[190, K.ink3, 1.0, 0.0], [280, mixc(K.ink3, K.ink5, 0.45), 1.5, 0.2], [400, mixc(K.ink4, [96, 70, 130], 0.5), 2.2, 0.4]].forEach((L, li) => {
    const pts = [[-900, 0, L[0]]]; let x = -900, k = 0;
    while (x < 900){ const w = (14 + rnd(li * 91 + k * 3) * 30) * L[2], h = (18 + Math.pow(rnd(li * 37 + k * 7), 1.6) * 70) * L[2] * (Math.abs(x) < 60 ? 0.55 : 1); pts.push([x, h, L[0]], [x + w, h, L[0]]); if (rnd(k * 5 + li) > 0.7){ pts.push([x + w, h * 0.7, L[0]]); } x += w; k++; }
    pts.push([900, 0, L[0]]);
    poly(sky, pts, L[1], {d: li * 0.3, fog: 0.5, pl: 0.2, base: 0});
  });

  buildHall(); buildFountain(); buildMet();
}

// David Geffen Hall from the plaza: glass box, slender tapered columns, a flat roof, gold doors.
// Local frame: x across the front, y up from the hall's floor, z into the building (columns at 0).
function buildHall(){
  const g = group({name: "hall", zone: "EXT", y: 0.9, batch: true, bz: 0, on: 0, anim: "rise", stag: 0.25});
  const Wd = 16.4, cols = 12, cxp = i => -15 + i * 30 / (cols - 1);
  poly(g, QYZ(0, -0.9, 30, 17.2, -Wd), K.ink3, {bias: 30}); poly(g, QYZ(0, -0.9, 30, 17.2, Wd), K.ink2, {bias: 30});
  const back = poly(g, Q(-15.6, 0, 15.6, 15.5, 4), K.warm, {em: 0.35, bias: 8, ht: {c: K.gold, s: 0.55, g: [0, 1.6, 4, 0, 15, 4], mode: "rad", r: [0.95, 0.12], a: 0.95, cap: 3000}});
  W.hallGlow = back;
  [5.4, 10.6].forEach(y => poly(g, Q(-15.6, y - 0.5, 15.6, y, 2.6), K.ink1, {bias: 4}));
  // people inside: small silhouettes against the light
  for (let k = 0; k < 16; k++){
    const fl = k % 3, y = fl === 0 ? 0 : fl === 1 ? 5.4 : 10.6, x = -14 + rnd(k * 9 + 1) * 28; if (Math.abs(x) < 2.4 && fl === 0) continue;
    const hgt = 1.55 + rnd(k + 3) * 0.25, w = 0.28;
    poly(g, [[x - w, y, 3], [x + w, y, 3], [x + w * 0.8, y + hgt * 0.78, 3], [x - w * 0.8, y + hgt * 0.78, 3]], K.ink1, {bias: 3});
    poly(g, circ(x, y + hgt * 0.9, 3, 0.17, 0.17, 8, "xy"), K.ink1, {bias: 3});
  }
  for (let i = 0; i <= 12; i++){ const x = -15 + i * 2.5; poly(g, Q(x - 0.07, 0, x + 0.07, 15.5, 1.6), K.ink2, {bias: 1}); }
  [0.02, 5.4, 10.6, 15.35].forEach(y => poly(g, Q(-15.6, y - 0.12, 15.6, y + 0.12, 1.58), K.ink2, {bias: 1}));
  [[-12, 4], [1, 3], [8, 5]].forEach(s => poly(g, [[s[0], 0.5, 1.5], [s[0] + s[1], 0.5, 1.5], [s[0] + s[1] + 7, 15, 1.5], [s[0] + 7, 15, 1.5]], [210, 222, 255], {a: 0.07, pl: -1, bias: 0.5, noocc: true}));
  W.doors = poly(g, Q(-1.7, 0, 1.7, 3.4, 1.45), K.gold, {em: 0.6, pl: 0.6, bias: 0});
  poly(g, Q(-0.04, 0, 0.04, 3.4, 1.4), K.ink0, {bias: -0.1});
  poly(g, Q(-0.45, 1.2, -0.3, 2.3, 1.4), [214, 140, 30], {bias: -0.1}); poly(g, Q(0.3, 1.2, 0.45, 2.3, 1.4), [214, 140, 30], {bias: -0.1});
  // the roof: a deep slab, its underside in shadow
  poly(g, QXZ(-Wd - 0.4, -0.5, Wd + 0.4, 1.6, 15.55), K.ink3, {bias: -1});
  poly(g, Q(-Wd - 0.4, 15.55, Wd + 0.4, 17.3, -0.5), K.stone, {pl: 0.7, bias: -1.2, ht: {c: "dark", s: 0.3, g: [0, 15.6, -0.5, 0, 17.3, -0.5], r: [0.8, 0.05], a: 0.6, cap: 2600}});
  poly(g, Q(-Wd - 0.4, 15.4, Wd + 0.4, 15.6, -0.52), K.coral, {bias: -1.3, pl: -1});
  for (let i = 0; i < cols; i++){
    const x = cxp(i);
    poly(g, [[x - 0.5, 0, -0.15], [x, 0, -0.15], [x, 15.55, -0.15], [x - 0.3, 15.55, -0.15]], K.stone2, {bias: -2, pl: 0.35});
    poly(g, [[x, 0, -0.15], [x + 0.5, 0, -0.15], [x + 0.3, 15.55, -0.15], [x, 15.55, -0.15]], K.stone, {bias: -2, pl: 0.35});
  }
  for (let s = 0; s < 4; s++){
    const z0 = -0.8 - s * 0.6, y = -s * 0.22;
    poly(g, QXZ(-Wd - 2 - s, z0, Wd + 2 + s, z0 + 0.6, y), mixc(K.stone2, K.ink3, s * 0.2), {bias: -3 - s, pl: -1});
    poly(g, Q(-Wd - 2 - s - 1, y - 0.22, Wd + 2 + s + 1, y, z0), mixc(K.ink4, K.ink2, s * 0.2), {bias: -3.2 - s, pl: -1});
  }
  W.hall = g;
}
// The fountain on the plaza: jets that rise with the voice.
function buildFountain(){
  const g = group({name: "fountain", zone: "EXT", x: -24, z: -13, on: 0, anim: "pop", stag: 0.3});
  poly(g, circ(0, 0.02, 0, 6.2, 6.2, 36), K.stone2, {lay: -1, pl: -1});
  poly(g, circ(0, 0.5, 0, 5.6, 5.6, 36), [24, 86, 120], {lay: -1, em: 0.15, pl: -1, ht: {c: K.cyan, s: 0.5, g: [0, 0.5, 0, 5.6, 0.5, 0], mode: "rad", r: [0.1, 0.7], a: 0.7, cap: 1400}});
  const rim = []; for (let i = 0; i <= 18; i++){ const a = PI + i / 18 * PI; rim.push([Math.cos(a) * 6.2, 0.6, Math.sin(a) * 6.2]); }
  poly(g, band(rim, 0.6), K.stone, {pl: 0.3});
  W.jets = [];
  for (let k = 0; k < 13; k++){
    const a = k / 12 * TAU, r = k === 12 ? 0 : 3.3, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const j = poly(g, Q(-0.1, 0.5, 0.1, 3, z), K.lilac, {pl: 0.5, em: 0.25, emk: 0.6});
    j.jx = x; j.jz = z; j.hb = k === 12 ? 6.5 : 2.6 + rnd(k + 7) * 1.4; j.ph = rnd(k + 70) * TAU; W.jets.push(j);
  }
  g.update = (T, dt) => {
    for (const j of W.jets){
      const pk = VX.packets.length ? VX.packets[VX.packets.length - 1] : null, kick = pk ? Math.exp(-(VX.clock - pk.t0) * 2.5) * pk.a : 0;
      const h = j.hb * (0.55 + 0.55 * VX.e + 0.25 * kick) * (1 + 0.04 * Math.sin(T * 3 + j.ph)), w0 = j.hb > 5 ? 0.2 : 0.13;
      setPts(j, [[j.jx - w0, 0.5, j.jz], [j.jx + w0, 0.5, j.jz], [j.jx + 0.04, 0.5 + h, j.jz], [j.jx - 0.04, 0.5 + h, j.jz]]);
    }
  };
  W.fountain = g;
}
// The Metropolitan Opera across the plaza: five tall arches.
function buildMet(){
  const g = group({name: "met", zone: "EXT", x: -50, z: -20, yaw: -PI / 2, on: 0, anim: "rise", stag: 0.4});
  poly(g, Q(-24, 0, 24, 27, 0.6), K.ink3, {});
  poly(g, Q(-24.5, 24.5, 24.5, 27.4, -0.2), K.stone2, {pl: 0.3});
  for (let i = 0; i < 5; i++){
    const cx = -12 + i * 6, hw = 2.4, top = 20.5, pts = [[cx - hw, 1, 0.3], [cx + hw, 1, 0.3]];
    for (let k = 0; k <= 10; k++){ const a = k / 10 * PI; pts.push([cx + Math.cos(a) * hw, top - hw + Math.sin(a) * hw, 0.3]); }
    poly(g, pts, [232, 150, 64], {em: 0.45, d: i * 0.1, ht: {c: [120, 56, 30], sq: true, s: 0.9, g: [cx, 1, 0.3, cx, top, 0.3], r: [0.5, 0.5], a: 0.8, ang: 0, cap: 600, min: 4}});
    if (i < 4) poly(g, Q(cx + hw + 0.25, 0, cx + 6 - hw - 0.25, 24.5, -0.1), K.stone2, {d: i * 0.1, pl: 0.2});
  }
  W.met = g;
}

/* ── inside: floor, walls, stage, screens, chairs, seats, balconies, reflectors, the wave wall ── */
const HALL = { hw: 17, z0: -30, z1: 13, tiers: [6.8, 11.6], ceil: 19.5 };
function hallOutline(y, inset, n){
  const hw = HALL.hw - inset, z0 = HALL.z0 + inset, z1 = HALL.z1 - inset, r = 7, pts = [], cs = [[-hw + r, z0 + r], [hw - r, z0 + r], [hw - r, z1 - r], [-hw + r, z1 - r]];
  const arc = (c, a0) => { for (let k = 0; k <= 6; k++){ const a = a0 + k / 6 * PI / 2; pts.push([c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r]); } };
  arc(cs[0], PI); arc(cs[1], 1.5 * PI); arc(cs[2], 0); arc(cs[3], PI / 2);
  if (!n) return pts;
  // resample evenly
  const L = [0]; for (let i = 1; i <= pts.length; i++){ const a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2])); }
  const out = [], tot = L[L.length - 1]; let s = 0;
  for (let k = 0; k < n; k++){ const t = tot * k / n; while (L[s + 1] < t) s++; const a = pts[s], b = pts[(s + 1) % pts.length], f = (t - L[s]) / (L[s + 1] - L[s] || 1); out.push([a[0] + (b[0] - a[0]) * f, y, a[2] + (b[2] - a[2]) * f]); }
  return out;
}
function seatRows(){
  const rows = [];
  for (let r = 0; r < 22; r++){ const rad = 9 + r * 0.92, dm = Math.min(PI * (0.36 + r * 0.004), Math.asin(Math.min(1, 15 / rad))); rows.push({ r: rad, a0: 1.5 * PI - dm, a1: 1.5 * PI + dm, y: 0.25 + r * 0.32, cz: 1 }); }
  for (let r = 0; r < 3; r++) rows.push({ r: 8.2 + r * 0.9, a0: PI * 0.18, a1: PI * 0.82, y: 1.8 + r * 0.45, cz: 2 });
  return rows;
}
const rowPt = (row, a, y) => [Math.cos(a) * row.r, y, row.cz + Math.sin(a) * row.r * 0.92];
function seatPoints(){
  const P = [];
  seatRows().forEach(row => { const len = row.r * (row.a1 - row.a0), n = Math.max(2, Math.round(len / 0.58)); for (let i = 0; i < n; i++){ const a = row.a0 + (row.a1 - row.a0) * (i + 0.5) / n; P.push(rowPt(row, a, row.y)); } });
  HALL.tiers.forEach((y, t) => { for (let k = 0; k < 3; k++){ const o = hallOutline(y + 0.4 + k * 0.42, 2.6 - k * 0.8, 300); o.forEach(q => { if (q[2] > 9 && t === 0) return; P.push(q); }); } });
  P.sort((a, b) => Math.hypot(a[0], a[2] - 2) - Math.hypot(b[0], b[2] - 2));
  return P.slice(0, 2200);
}
function buildInterior(){
  const shell = group({name: "shell", zone: "INT", z: ZI});
  poly(shell, hallOutline(0, 0, 0), K.ink1, {lay: -3, pl: -1, ht: {c: K.ink3, s: 0.8, g: [0, 0, 2, 0, 0, -30], mode: "rad", r: [0.2, 0.75], a: 0.9, cap: 2600}});
  W.ceil = poly(shell, hallOutline(HALL.ceil, 0, 0), K.ink0, {lay: -3, pl: -1});
  const walls = group({name: "walls", zone: "INT", z: ZI, anim: "rise", stag: 0.5});
  poly(walls, QYZ(-30, 0, 13, HALL.ceil, -17), K.wood3, {lay: -1, bias: 20, pl: -1});
  poly(walls, Q(-17, 0, 17, HALL.ceil, 13), K.wood3, {lay: -1, bias: 20, pl: -1});
  poly(walls, QYZ(-30, 0, 13, HALL.ceil, 17), K.wood3, {lay: -1, bias: 20, pl: -1});
  // sculpted wood on the back wall: slats whose edges ripple like sound
  for (let k = 0; k < 22; k++){
    const x = -16 + k * 32 / 21, L = [], Rr = [];
    for (let s = 0; s <= 14; s++){ const y = s / 14 * HALL.ceil, w = 0.32 + 0.22 * Math.sin(y * 0.5 + k * 0.8); L.push([x - w, y, 12.8]); Rr.push([x + w, y, 12.8]); }
    poly(walls, L.concat(Rr.reverse()), k % 2 ? K.wood : K.wood2, {lay: -1, d: k / 22, pl: -1});
  }
  for (let k = 0; k < 26; k++){ const z = -29 + k * 41 / 25; poly(walls, QYZ(z - 0.3, 0.5, z + 0.3, HALL.ceil - 0.5, -16.75), k % 2 ? K.wood2 : K.wood, {lay: -1, d: k / 26, pl: -1}); }
  W.walls = walls;
  // stage, screens, chairs
  const stage = group({name: "stage", zone: "INT", z: ZI});
  const top = [[-9, 1.2, -3.4], [-7.9, 1.2, -4.5], [7.9, 1.2, -4.5], [9, 1.2, -3.4], [9, 1.2, 6.5], [-9, 1.2, 6.5]];
  poly(stage, top, K.woodL, {pl: 0.2, ht: {c: "dark", s: 0.35, g: [0, 1.2, -4.5, 0, 1.2, 6.5], r: [0, 0.7], a: 0.5, cap: 2000}});
  poly(stage, [[-7.9, 0, -4.5], [7.9, 0, -4.5], [7.9, 1.2, -4.5], [-7.9, 1.2, -4.5]], K.wood2, {pl: 0.2});
  poly(stage, [[-9, 0, -3.4], [-7.9, 0, -4.5], [-7.9, 1.2, -4.5], [-9, 1.2, -3.4]], K.wood3, {});
  poly(stage, [[7.9, 0, -4.5], [9, 0, -3.4], [9, 1.2, -3.4], [7.9, 1.2, -4.5]], K.wood3, {});
  W.lip = poly(stage, Q(-7.9, 1.1, 7.9, 1.22, -4.52), K.gold, {em: 0.4, pl: -1});
  W.screens = [];
  [[-3.6, 3.2, 3.6, 7.4], [-6.5, 3.4, -4.6, 7.2], [4.6, 3.4, 6.5, 7.2]].forEach((s, k) => {
    poly(stage, Q(s[0] - 0.15, s[1] - 0.15, s[2] + 0.15, s[3] + 0.15, 6.25), K.ink0, {pl: 0.3});
    const sc = poly(stage, Q(s[0], s[1], s[2], s[3], 6.2), [22, 118, 160], {em: 0.85, nodim: true, ht: {c: K.cyan, s: 0.22, g: [(s[0] + s[2]) / 2, s[1], 6.2, (s[0] + s[2]) / 2, s[3], 6.2], r: [0.7, 0.15], a: 0.8, cap: 1600}});
    sc.box = s; W.screens.push(sc);
  });
  W.bars = [];
  for (let k = 0; k < 15; k++) W.bars.push(poly(stage, Q(0, 0, 0.1, 0.1, 6.1), [236, 250, 255], {em: 0.8, pl: -1, nodim: true}));
  [-1.7, 1.7].forEach(x => {
    poly(stage, [[x - 0.62, 1.2, 1.9], [x + 0.62, 1.2, 1.9], [x + 0.62, 2.55, 1.9], [x + 0.4, 2.75, 1.9], [x - 0.4, 2.75, 1.9], [x - 0.62, 2.55, 1.9]], [196, 74, 52], {pl: 0.4});
    poly(stage, Q(x - 0.62, 1.2, x + 0.62, 1.72, 1.3), K.coral, {pl: 0.4});
    poly(stage, Q(x - 0.78, 1.2, x - 0.58, 2.05, 1.35), [196, 74, 52], {}); poly(stage, Q(x + 0.58, 1.2, x + 0.78, 2.05, 1.35), [196, 74, 52], {});
  });
  W.stage = stage;
  // seat rows: curved bands, plum, a lighter lip on top
  const rows = group({name: "rows", zone: "INT", z: ZI});
  seatRows().forEach((row, k) => {
    const top = []; for (let i = 0; i <= 24; i++){ const a = row.a0 + (row.a1 - row.a0) * i / 24; top.push(rowPt(row, a, row.y + 0.62)); }
    for (let s = 0; s < 24; s += 4){
      const seg = top.slice(s, s + 5);
      poly(rows, band(seg, 0.62), k % 2 ? K.plum : [70, 24, 48], {pl: -1});
      poly(rows, band(seg.map(p => [p[0], p[1] + 0.1, p[2]]), 0.14), [196, 74, 98], {pl: -1, bias: -0.05});
    }
  });
  W.rows = rows;
  // two balconies that wrap the room, wood fronts with a gold lip
  const balc = group({name: "balc", zone: "INT", z: ZI, anim: "rise", stag: 0.4});
  HALL.tiers.forEach((y, t) => {
    const o = hallOutline(y, 3.2, 120);
    for (let s = 0; s < 120; s += 6){
      const seg = []; for (let i = s; i <= s + 6; i++) seg.push(o[i % 120]);
      if (seg.some(q => q[0] > 11.5)) continue;
      poly(balc, band(seg, 1.1), t ? K.wood2 : K.wood, {d: t * 0.4 + s / 120 * 0.5, pl: -1});
      poly(balc, band(seg.map(p => [p[0], p[1] + 0.12, p[2]]), 0.14), [246, 196, 120], {d: t * 0.4 + s / 120 * 0.5, pl: -1, bias: -0.05, em: 0.15});
    }
  });
  W.balc = balc;
  // reflectors: floating discs over the stage
  const refl = group({name: "refl", zone: "INT", z: ZI, anim: "lift", rise: 14, stag: 0.5});
  for (let k = 0; k < 5; k++){
    const y = HALL.ceil - 2.4 - k * 0.3, cz = -12 + k * 5, rx = 6.6 - k * 0.5, rz = 2.3;
    poly(refl, circ(0, y, cz, rx, rz, 28), K.lilac, {d: k / 5, pl: 0.5, ht: {c: "dark", s: 0.3, g: [-rx, y, cz, rx, y, cz], r: [0.75, 0], a: 0.5, cap: 1500}});
    const fr = []; for (let i = 0; i <= 14; i++){ const a = PI + i / 14 * PI; fr.push([Math.cos(a) * rx, y, cz + Math.sin(a) * rz]); }
    poly(refl, band(fr, 0.25), K.stone2, {d: k / 5, bias: -0.1});
  }
  W.refl = refl;
  buildWaveWall(); buildSpot(); buildSeatDots(); buildRings();
}
// The right wall: slats cut from the narrator's own waveform for this line. Lit as the line is spoken.
const NS = 72, WZ0 = -27.5, WZ1 = 10.5, WMID = 11.6;
function waveData(){
  const out = new Float32Array(NS);
  const d = ENV && ENV[vk()] && ENV[vk()]["room-4"];
  for (let i = 0; i < NS; i++){
    let m = 0, k = 0;
    if (d){ const t0 = i / NS * d.sec, t1 = (i + 1) / NS * d.sec; for (let t = t0; t <= t1; t += 0.02){ m += envAt(d.e, t); k++; } m /= k || 1; }
    else m = 0.4 + 0.4 * Math.sin(i * 0.4) * Math.sin(i * 0.11);
    out[i] = m;
  }
  // average loudness per slat, stretched so the pauses between phrases read as gaps
  let mx = 0; for (let i = 0; i < NS; i++) mx = Math.max(mx, out[i]);
  for (let i = 0; i < NS; i++) out[i] = Math.pow(out[i] / (mx || 1), 1.35);
  return out;
}
function buildWaveWall(){
  const g = group({name: "wave", zone: "INT", z: ZI, anim: "rise", stag: 0.6});
  W.slats = [];
  for (let i = 0; i < NS; i++){
    const f = poly(g, Q(0, 0, 0.1, 0.1, 0), K.wood2, {pl: -1, d: i / NS});
    const s = poly(g, Q(0, 0, 0.1, 0.1, 0), K.wood3, {pl: -1, d: i / NS, bias: 0.02});
    W.slats.push({f, s, lit: 0});
  }
  g.waveFor = null;
  g.update = (T, dt) => {
    if (g.waveFor !== vk()){ g.waveFor = vk(); g.data = waveData(); }
    const lp = W.wallLit, mid = WMID, dz = (WZ1 - WZ0) / NS;
    for (let i = 0; i < NS; i++){
      const v = g.data[i], A = 0.45 + 7.1 * v, dep = 0.3 + 1.6 * v, zc = WZ0 + (i + 0.5) * dz, hw = dz * 0.36, x = 16.9 - dep, sl = W.slats[i];
      const tgt = lp >= 0 && i / NS <= lp ? 1 : 0; sl.lit += (tgt - sl.lit) * (1 - Math.exp(-dt / 0.12));
      sl.f.base = mid - A; sl.s.base = mid - A;
      setPts(sl.f, [[x, mid - A, zc - hw], [x, mid - A, zc + hw], [x, mid + A, zc + hw], [x, mid + A, zc - hw]]);
      setPts(sl.s, [[16.9, mid - A, zc - hw], [x, mid - A, zc - hw], [x, mid + A, zc - hw], [16.9, mid + A, zc - hw]]);
      sl.f.c = mixc(K.wood2, K.woodL, sl.lit); sl.f.em = sl.lit * 0.28; sl.s.c = mixc(K.wood3, K.wood, sl.lit);
    }
  };
  W.wave = g;
}
W.wallLit = -1;
const wallZ = f => ZI + WZ0 + clamp(f, 0, 1) * (WZ1 - WZ0);
// Spotlight and a microphone for the line that matters.
function buildSpot(){
  const g = group({name: "spot", zone: "INT", z: ZI - 3.2, on: 0, anim: "none"});
  W.cone = poly(g, [[-0.35, HALL.ceil - 0.6, 1.2], [0.35, HALL.ceil - 0.6, 1.2], [3.0, 1.25, 1.2], [-3.0, 1.25, 1.2]], [255, 226, 160], {a: 0.1, pl: -1, noocc: true, em: 0.12, bias: 3, lay: 1,
    ht: {c: [255, 214, 120], s: 0.3, g: [0, HALL.ceil - 0.6, 1.2, 0, 1.25, 1.2], r: [0.85, 0.06], a: 0.75, cap: 2600}});
  poly(g, circ(0, 1.23, 1.2, 2.5, 1.15, 30), [255, 204, 120], {em: 0.8, pl: 0.4, bias: 1, lay: 1, ht: {c: [255, 244, 210], s: 0.18, g: [0, 1.23, 1.2, 2.5, 1.23, 1.2], mode: "rad", r: [0.9, 0.05], a: 0.8, cap: 1500}});
  // the microphone: base, pole, a small capsule tilted to the room; a thin gold rim of light down one side
  poly(g, circ(0, 1.24, 0.9, 0.42, 0.22, 16), K.ink0, {bias: -1, lay: 1});
  poly(g, Q(-0.04, 1.24, 0.04, 3.15, 0.9), K.ink0, {bias: -1.1, lay: 1});
  poly(g, Q(0.04, 1.3, 0.075, 3.1, 0.89), K.gold, {em: 0.6, pl: -1, bias: -1.15, lay: 1});
  const cap = []; for (let k = 0; k <= 16; k++){ const a = k / 16 * TAU; cap.push([Math.cos(a) * 0.13, 3.42 + Math.sin(a) * 0.3, 0.88]); }
  poly(g, cap.map(p => [p[0] * Math.cos(-0.35) - (p[1] - 3.3) * Math.sin(-0.35), 3.3 + p[0] * Math.sin(-0.35) + (p[1] - 3.3) * Math.cos(-0.35), p[2]]), K.ink0, {bias: -1.2, pl: 0.6, lay: 1});
  poly(g, [[0.06, 3.2, 0.87], [0.17, 3.62, 0.87], [0.12, 3.64, 0.87], [0.02, 3.24, 0.87]], K.gold, {em: 0.7, pl: -1, bias: -1.3, lay: 1});
  W.spot = g;
}
// 2,200 seats seen from above: 2,000 fill with people from the stage outward.
function buildSeatDots(){
  const g = group({name: "seatdots", zone: "INT", z: ZI, on: 0, anim: "none"});
  const P = seatPoints(), N = P.length, XY = new Float32Array(N * 3);
  P.forEach((q, i) => { XY[i * 3] = q[0]; XY[i * 3 + 1] = 0.6; XY[i * 3 + 2] = q[2] + ZI; });
  const SX = new Float32Array(N * 3);
  W.fill = 0;
  g.extra = list => {
    const k = g.on; if (k <= 0.01) return;
    custom(list, 1, 1, () => {
      let rr = 0;
      for (let i = 0; i < N; i++){ const p = proj(XY[i * 3], XY[i * 3 + 1], XY[i * 3 + 2]); if (!p){ SX[i * 3 + 2] = 0; continue; } SX[i * 3] = p[0]; SX[i * 3 + 1] = p[1]; SX[i * 3 + 2] = 0.27 * CB.F / p[2]; rr = SX[i * 3 + 2]; }
      const nf = W.fill * 2000, off = 2.2 * R.u;
      // empty seats: thin rings
      ctx.beginPath();
      for (let i = Math.floor(nf); i < N; i++){ const r = SX[i * 3 + 2] * k; if (r < 0.5) continue; ctx.moveTo(SX[i * 3] + r, SX[i * 3 + 1]); ctx.arc(SX[i * 3], SX[i * 3 + 1], r, 0, TAU); }
      ctx.lineWidth = Math.max(1, 1.2 * R.u); ctx.strokeStyle = "rgba(215,220,251,.55)"; ctx.stroke();
      // filled seats: coral, with a cyan plate just out of register; the newest ones pop
      const pass = (dx, dy, col, a) => {
        ctx.beginPath();
        for (let i = 0; i < nf && i < N; i++){ const age = nf - i, pop = age < 60 ? 1 + 0.7 * Math.sin(clamp(age / 60, 0, 1) * PI) : 1, r = SX[i * 3 + 2] * k * pop; if (r < 0.5) continue; ctx.moveTo(SX[i * 3] + dx + r, SX[i * 3 + 1] + dy); ctx.arc(SX[i * 3] + dx, SX[i * 3 + 1] + dy, r, 0, TAU); }
        ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
      };
      pass(-off, -off * 0.35, "rgb(44,198,228)", 0.55); pass(0, 0, "rgb(255,103,72)", 1);
    });
  };
  W.seatdots = g;
}
// Sound rings: on each syllable the voice sends out a ring from the stage, printed as a dashed line.
function buildRings(){
  const g = group({name: "rings", zone: "INT", z: ZI, on: 0, anim: "none"});
  const tmp = [];
  g.extra = list => {
    if (g.on <= 0.01) return;
    custom(list, 1, 1, () => {
      const c = W.ringC || [0, 1.4, 1.5];
      ctx.lineCap = "round";
      for (let pi = 0; pi < VX.packets.length; pi++){
        const pk = VX.packets[pi], age = VX.clock - pk.t0, r = 1.2 + age * 8.5; if (r > 34) continue;
        const fade = (1 - r / 34) * g.on * Math.min(1, pk.a + 0.2);
        tmp.length = 0;
        const full = W.ringFull, a0 = full ? 0 : PI * 1.02, a1 = full ? TAU : PI * 1.98;
        for (let k = 0; k <= 64; k++){ const a = a0 + (a1 - a0) * k / 64, p = proj(c[0] + Math.cos(a) * r, c[1], ZI + c[2] + Math.sin(a) * r); if (p) tmp.push(p); }
        if (tmp.length < 2) continue;
        ctx.beginPath(); tmp.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.setLineDash([10 * R.u, 9 * R.u]); ctx.lineDashOffset = -age * 40 * R.u;
        ctx.lineWidth = (1.2 + 2.2 * (1 - r / 34)) * R.u; ctx.strokeStyle = pi % 2 ? "rgba(44,198,228," + fade.toFixed(3) + ")" : "rgba(215,220,251," + fade.toFixed(3) + ")";
        ctx.stroke();
      }
      ctx.setLineDash([]); ctx.lineCap = "butt";
    });
  };
  W.rings = g;
}

/* ── the comic page: hotel ballroom vs concert hall ── */
function panel(name, x, w, h, build){
  const g = group({name, zone: "CMP", x, y: 2.2, z: ZC, batch: true, bz: 1.5, on: 0, stag: 0});
  g.clip = Q(-w / 2, -4, w / 2, -4 + h, 0);
  build(g, w, h);
  const f = group({name: name + "F", zone: "CMP", x, y: 2.2, z: ZC, on: 0, stag: 0});
  const b = 0.42, y0 = -4, y1 = -4 + h, x0 = -w / 2, x1 = w / 2;
  [Q(x0 - b, y0 - b, x1 + b, y0, -0.02), Q(x0 - b, y1, x1 + b, y1 + b, -0.02), Q(x0 - b, y0, x0, y1, -0.02), Q(x1, y0, x1 + b, y1, -0.02)].forEach(q => poly(f, q, K.paper, {pl: 0.8, pa: 0.7}));
  g.frame = f; return g;
}
function buildComic(){
  const bgp = group({name: "cmpbg", zone: "CMP", z: ZC});
  poly(bgp, Q(-120, -70, 120, 80, 40), [15, 18, 40], {lay: -3, pl: -1, ht: {c: K.blue, s: 1.6, g: [-60, 40, 40, 0, 0, 40], r: [0.8, 0], a: 0.35, cap: 2600}});
  // the ballroom: low, wide, grey and lilac
  W.pL = panel("panelL", -10.4, 15.2, 9.6, (g, w, h) => {
    const y0 = -4, y1 = y0 + h;
    poly(g, Q(-9, y0 - 1, 9, y1 + 1, 3.6), [112, 110, 146], {ht: {c: [136, 134, 172], s: 0.32, g: [0, y0, 3.6, 0, y1, 3.6], r: [0.6, 0.6], a: 0.9, cap: 2400}});
    poly(g, Q(-9, y1 - 2.2, 9, y1 + 1, 3.5), [84, 82, 114], {});
    for (let k = -2; k <= 2; k++) poly(g, Q(k * 3.4 - 0.05, y1 - 2.2, k * 3.4 + 0.05, y1 + 1, 3.45), [70, 68, 100], {});
    poly(g, Q(-2.6, -0.4, 2.6, 2.6, 3.3), [214, 216, 232], {em: 0.2});
    [[-1.9, 1.9, 1.7], [-1.9, 0.9, 1.25], [-1.9, 0.4, 0.75]].forEach(r => poly(g, Q(r[0], r[2], r[0] + (r[1] - r[0]) * 1, r[2] + 0.18, 3.25), [150, 150, 176], {}));
    poly(g, QXZ(-9, -1, 9, 3.6, y0), [86, 70, 116], {lay: -1, ht: {c: [110, 90, 140], s: 0.4, g: [0, y0, 0, 0, y0, 3.6], r: [0.7, 0.3], a: 0.9, cap: 1600}});
    [-4.6, 0, 4.6].forEach(x => {
      poly(g, Q(x - 0.03, y1 - 2.2, x + 0.03, y1 - 1.3, 2.6), [190, 176, 140], {});
      poly(g, [[x - 1.1, y1 - 1.3, 2.6], [x + 1.1, y1 - 1.3, 2.6], [x + 0.7, y1 - 1.9, 2.6], [x - 0.7, y1 - 1.9, 2.6]], [236, 214, 160], {em: 0.35, pl: 0.4});
      poly(g, [[x - 0.6, y1 - 1.9, 2.6], [x + 0.6, y1 - 1.9, 2.6], [x, y1 - 2.5, 2.6]], [236, 214, 160], {em: 0.35});
    });
    [[2.2, [-5.4, -1.8, 1.8, 5.4], 0.85], [0.8, [-3.6, 0, 3.6], 1]].forEach(row => row[1].forEach(x => {
      const z = row[0], s = row[2];
      [-1.3, 1.3].forEach(cx => poly(g, Q(x + cx * s - 0.28 * s, y0, x + cx * s + 0.28 * s, y0 + 1.9 * s, z + 0.3), [64, 62, 94], {}));
      poly(g, circ(x, y0 + 1.15 * s, z, 1.15 * s, 0.42 * s, 20), [246, 244, 252], {pl: 0.3});
      poly(g, Q(x - 1.15 * s, y0, x + 1.15 * s, y0 + 1.15 * s, z - 0.01), [214, 212, 230], {pl: 0.3, bias: 0.6, ht: {c: "dark", s: 0.2, g: [x, y0 + 1.15 * s, z, x, y0, z], r: [0, 0.6], a: 0.4, cap: 400}});
    }));
  });
  // the concert hall: tall, warm, tiered
  W.pR = panel("panelR", 10.2, 13.2, 18.4, (g, w, h) => {
    const y0 = -4, y1 = y0 + h;
    poly(g, Q(-8, y0 - 1, 8, y1 + 1, 4), [64, 20, 34], {em: 0.1, ht: {c: K.gold, s: 0.42, g: [0, y0 + 1, 4, 0, y1 + 2, 4], mode: "rad", r: [0.95, 0], a: 0.9, cap: 3000}});
    [-1, 1].forEach(sd => {
      for (let k = 0; k < 2; k++){
        const L = [], Rr = [], xo = sd * (6.6 - k * 1.1);
        for (let s = 0; s <= 18; s++){ const y = y0 - 1 + s / 18 * (h + 2), wv = 0.45 * Math.sin(y * 0.7 + k * 1.3); L.push([xo - 0.6 + (sd > 0 ? wv : 0), y, 3 - k * 0.5]); Rr.push([xo + 0.6 + (sd < 0 ? wv : 0), y, 3 - k * 0.5]); }
        poly(g, L.concat(Rr.reverse()), k ? K.wood : K.wood2, {});
      }
    });
    for (let k = 0; k < 3; k++) poly(g, circ(0, y1 - 1.2 - k * 0.4, 2.6 - k * 0.3, 3.2 - k * 0.5, 0.6, 22), K.lilac, {pl: 0.4});
    [[3.4, 2.0], [7.0, 1.4], [10.6, 0.8]].forEach((t, k) => {
      const top = []; for (let i = 0; i <= 20; i++){ const x = -6 + i * 0.6; top.push([x, y0 + t[0] + 0.55 * (x / 6) * (x / 6), t[1]]); }
      poly(g, band(top.map(p => [p[0], p[1] + 0.75, p[2]]), 0.75), [40, 14, 26], {ht: {c: [214, 128, 70], s: 0.2, g: [0, y0 + t[0] + 0.4, t[1], 0, y0 + t[0] + 0.8, t[1]], r: [0.75, 0.75], a: 1, cap: 900}});
      poly(g, band(top, 0.9), k === 1 ? K.coral : [236, 92, 64], {pl: 0.4});
      poly(g, band(top.map(p => [p[0], p[1] + 0.02, p[2] - 0.01]), 0.16), K.gold, {em: 0.3, pl: -1});
    });
    poly(g, QXZ(-5.4, 0.6, 5.4, 3.4, y0 + 1.2), K.woodL, {em: 0.12});
    poly(g, Q(-5.4, y0, 5.4, y0 + 1.2, 0.6), K.wood2, {});
    poly(g, circ(0, y0 + 1.22, 2.1, 3.6, 1.1, 24), [255, 210, 120], {em: 0.9, pl: -1});
  });
  // a printed burst behind the concert hall when it lands
  const burst = group({name: "burst", zone: "CMP", x: 10.2, y: 7.4, z: ZC + 6, on: 0, anim: "pop", stag: 0});
  const bp = []; for (let k = 0; k < 28; k++){ const a = k / 28 * TAU, r = k % 2 ? 9.5 : 13.5 + rnd(k) * 2.5; bp.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  poly(burst, bp, K.gold, {pl: 1, ht: {c: K.coral, s: 0.6, g: [0, 0, 0, 14, 0, 0], mode: "rad", r: [0, 0.9], a: 1, cap: 2400}});
  W.burst = burst;
}
function buildWorld(){ buildRibbons(); buildExterior(); buildInterior(); buildComic(); }
