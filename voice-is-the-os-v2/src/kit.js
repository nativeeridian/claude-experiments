/* ═════════ the kit: printed paper in the 3D world, and one registry for every track's world ═════════ */
// Sheets are real HTML (photos, cards, covers, liner notes) pinned to a plane in the scene. Each frame
// the plane's four corners are projected and the element is mapped onto them with a CSS matrix3d,
// so type stays crisp and the paper moves exactly with the camera.
const SHL = $("#sheets"), SH = [];
function sheet(o){
  const e = el("div", "sh " + (o.cls || ""));
  if (o.html) e.innerHTML = o.html; // our own static markup only
  if (o.build) o.build(e);
  const pw = o.pw || 460, ph = Math.round(pw * o.h / o.w);
  e.style.width = pw + "px"; e.style.height = ph + "px"; e.style.display = "none";
  SHL.appendChild(e);
  const s = Object.assign({e, on: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, pw, ph, vis: false, dx: 0, dy: 0, dz: 0, inYaw: 0.75, inY: -2.2, inRoll: 0.12, op: 1}, o);
  SH.push(s); return s;
}
// a photo print: duotone halftone on paper, a strip of tape, the caption v1 gave it
const PAR = {"auntie-chan": 0.75, bancolombia: 0.893, "crew-backdrop": 1.233, "crew-selfie": 1.233, "finance-panel": 0.703, "geffen-exterior": 0.828, "hall-interior": 1.172, impact: 1.172, irene: 0.678, "mati-welcome": 1.25, neighborhoods: 0.75, nvidia: 1.293, "ramp-fireside": 0.938, "scale-panel": 1.627, "summit-sign": 2.005};
function photo(o){
  const pw = o.pw || 480; o.pw = pw; o.h = o.w * (pw * 0.936 / PAR[o.src] + 46 + pw * 0.032) / pw;
  const im = '<img src="photos/' + o.src + '.jpg" alt="' + o.alt.replace(/"/g, "&quot;") + '" decoding="async">';
  if (LIVE) return sheet(Object.assign({cls: "photo real", real: true, html: '<div class="pin"></div><div class="pic"><img src="photos/' + o.src + '.jpg" alt="" decoding="async"><img class="col" src="photos/real/' + o.src + '.jpg" alt="' + o.alt.replace(/"/g, "&quot;") + '" decoding="async"></div>' + (o.cap ? '<p><span>11 11 ’26</span>' + o.cap + '</p>' : '') + '<span class="stamp">FROM THE ROOM</span>'}, o));
  return sheet(Object.assign({cls: "photo", html: '<div class="tape"></div>' + im + (o.cap ? '<p><span>11 11 ’26</span>' + o.cap + '</p>' : '')}, o));
}
function adj3(m){ return [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]]; }
function mul3(a, b){ const c = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++){ let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; }
function basis(p){ const m = [p[0], p[2], p[4], p[1], p[3], p[5], 1, 1, 1], v = adj3(m), w = [v[0] * p[6] + v[1] * p[7] + v[2], v[3] * p[6] + v[4] * p[7] + v[5], v[6] * p[6] + v[7] * p[7] + v[8]]; return mul3(m, [w[0], 0, 0, 0, w[1], 0, 0, 0, w[2]]); }
const SHC = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]];
let shPl = -1;
function sheetsUpdate(){
  const pl = Math.round((2.6 + R.speed * 5) * 4) / 4;
  if (pl !== shPl){ shPl = pl; SHL.style.setProperty("--pl", pl + "px"); }
  const live = [];
  for (const s of SH){
    const on = s.zone === R.zone || s.zone === "ALL" ? s.on : 0;
    if (on < 0.004 || s.a === 0){ if (s.vis){ s.e.style.display = "none"; s.vis = false; } if (s.devd){ s.devd = false; s.e.classList.remove("dev"); } continue; }
    if (s.real && on > 0.92 && !s.devd){ s.devd = true; s.e.classList.add("dev"); }
    const k = 1 - clamp(on, 0, 1.2);
    const yaw = s.yaw + k * s.inYaw, pitch = s.pitch, roll = s.roll + k * s.inRoll;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    const m00 = cy * cr + sy * sp * sr, m01 = -cy * sr + sy * sp * cr, m10 = cp * sr, m11 = cp * cr, m20 = -sy * cr + cy * sp * sr, m21 = sy * sr + cy * sp * cr;
    const ox = s.x + s.dx, oy = s.y + s.dy + k * s.inY, oz = s.z + s.dz, sc = 0.86 + 0.14 * clamp(on, 0, 1);
    const P = []; let ok = true, zs = 0;
    for (const c of SHC){
      const lx = c[0] * s.w * sc, ly = c[1] * s.h * sc, p = proj(ox + m00 * lx + m01 * ly, oy + m10 * lx + m11 * ly, oz + m20 * lx + m21 * ly);
      if (!p){ ok = false; break; }
      P.push(p[0] / R.dpr, p[1] / R.dpr); zs += p[2];
    }
    const area = ok ? (P[2] - P[0]) * (P[7] - P[1]) - (P[3] - P[1]) * (P[6] - P[0]) : 0;
    if (!ok || area <= 0){ if (s.vis){ s.e.style.display = "none"; s.vis = false; } continue; }
    const H = mul3(basis(P), adj3(basis([0, 0, s.pw, 0, s.pw, s.ph, 0, s.ph]))), h8 = H[8] || 1e-9;
    for (let i = 0; i < 9; i++) H[i] /= h8;
    s.e.style.transform = "matrix3d(" + [H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, 1].map(v => +v.toFixed(7)).join(",") + ")";
    s.e.style.opacity = (clamp(on * 1.8, 0, 1) * s.op).toFixed(3);
    if (!s.vis){ s.e.style.display = ""; s.vis = true; }
    s.depth = zs / 4 + (s.zb || 0); live.push(s);
  }
  live.sort((a, b) => b.depth - a.depth).forEach((s, i) => { if (s.zi !== i){ s.zi = i; s.e.style.zIndex = i + 1; } });
}

/* ── the registry: every track's world registers its pieces, its camera for each beat, and what each beat shows ── */
// scene(zone, {look, build(P), beats: {id: {cam, show: [piece names], at: {piece: delay}, focus}}, update, intro, instant, puck})
const SCN = {};
function scene(zone, o){ o.zone = zone; o.P = {}; SCN[zone] = o; return o; }
// a group that belongs to the scene being built
let SZ = null;
function sg(name, o){ const g = group(Object.assign({name, zone: SZ.zone, on: 0, anim: "pop", stag: 0.5}, o || {})); SZ.P[name] = g; return g; }
function ssh(name, o){ const s = (o.src ? photo : sheet)(Object.assign({zone: SZ.zone}, o)); SZ.P[name] = s; return s; }
function buildScenes(){ for (const z in SCN){ SZ = SCN[z]; SZ.build(SZ.P); } SZ = null; }
function registerScenes(){
  for (const z in SCN){
    const s = SCN[z]; LOOK[z] = Object.assign({bg: [11, 13, 28], haze: [30, 34, 70], fogNear: 60, fogFar: 260, fogMax: 0.5, sky: 0, glow: 0.9}, s.look);
    for (const id in s.beats){ const b = s.beats[id]; ZONE[id] = z; CAM[id] = b.cam; ST[id] = {focus: b.focus || b.cam.dist}; }
  }
}
// show what this beat shows, put away the rest
function showPieces(P, show, at, d){
  for (const k in P){
    const p = P[k]; if (p.keep) continue;
    const want = show.indexOf(k) >= 0 ? (p.full || 1) : 0;
    G.killTweensOf(p, "on");
    if (!d){ p.on = want; continue; }
    if (Math.abs(p.on - want) < 0.001) continue;
    if (want) G.to(p, {on: want, duration: p.e ? 1.05 : 1.2, delay: (at[k] != null ? at[k] : 0.35), ease: p.e ? "back.out(1.25)" : "power2.out"});
    else G.to(p, {on: 0, duration: 0.55, ease: "power2.in"});
  }
}
function sState(id, d){
  const s = SCN[ZONE[id]], b = s.beats[id];
  showPieces(s.P, b.show || [], b.at || {}, d);
  if (s.state) s.state(id, d);
}
function sInstant(id){ const s = SCN[ZONE[id]]; sState(id, 0); if (s.instant) s.instant(id); }

/* ── small printed props shared by the worlds ── */
const INKL = {w: 1.5, c: [11, 13, 28], a: 0.9};
// a die as a custom item: faces that turn away are skipped, pips printed on the rest
const PIPS = [[[0, 0]], [[-0.5, -0.5], [0.5, 0.5]], [[-0.5, -0.5], [0, 0], [0.5, 0.5]], [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]], [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]], [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0], [0.5, 0], [-0.5, 0.5], [0.5, 0.5]]];
const CUBEF = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1]]; // face normals for 1..6 (opposites sum to 7)
function rotv(v, a, b, c){ // yaw a, pitch b, roll c
  let x = v[0], y = v[1], z = v[2];
  let t = y * Math.cos(c) - x * Math.sin(c); x = x * Math.cos(c) + y * Math.sin(c); y = t;
  t = y * Math.cos(b) - z * Math.sin(b); z = z * Math.cos(b) + y * Math.sin(b); y = t;
  t = x * Math.cos(a) + z * Math.sin(a); z = z * Math.cos(a) - x * Math.sin(a); x = t;
  return [x, y, z];
}
function drawDie(d, col){
  const cpt = proj(d.x, d.y, d.z); if (!cpt || d.on < 0.01) return;
  const h = d.s / 2 * d.on, faces = [];
  CUBEF.forEach((n, fi) => {
    const N = rotv(n, d.a, d.b, d.c), C = [d.x + N[0] * h, d.y + N[1] * h, d.z + N[2] * h];
    const vx = C[0] - CB.ex, vy = C[1] - CB.ey, vz = C[2] - CB.ez; if (N[0] * vx + N[1] * vy + N[2] * vz >= 0) return;
    const u0 = Math.abs(n[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], v0 = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]];
    const U = rotv(u0, d.a, d.b, d.c), V = rotv(v0, d.a, d.b, d.c);
    const pt = (s, t) => proj(C[0] + (U[0] * s + V[0] * t) * h, C[1] + (U[1] * s + V[1] * t) * h, C[2] + (U[2] * s + V[2] * t) * h);
    const q = [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)]; if (q.some(x => !x)) return;
    const lit = clamp(0.55 + 0.45 * (N[1] * 0.7 + N[0] * 0.3 - N[2] * 0.2), 0.35, 1);
    faces.push({q, pips: PIPS[fi].map(p => pt(p[0] * 1.05, p[1] * 1.05)), lit, r: h * 0.17 * CB.F / Math.max(1, cpt[2])});
  });
  ctx.save(); ctx.globalAlpha = clamp(d.on * 2, 0, 1);
  for (const f of faces){
    ctx.fillStyle = rgbs(mixc(R.bg ? bgA() : [0, 0, 0], col, f.lit));
    ctx.beginPath(); f.q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgb(11,13,28)"; ctx.lineWidth = 1.6 * R.u; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = "rgb(11,13,28)"; ctx.beginPath(); for (const p of f.pips) if (p){ ctx.moveTo(p[0] + f.r, p[1]); ctx.arc(p[0], p[1], f.r, 0, TAU); } ctx.fill();
  }
  ctx.restore();
}
// a flat walker cut-out: generic, no face, built from simple planes; t is the step phase
function walkerPts(t, s){
  const sw = Math.sin(t) * 0.45, o = [];
  const leg = (a, k) => { const hx = 0, hy = 1.0 * s, fx = Math.sin(a) * 0.55 * s, fy = 0; return [[hx - 0.09 * s, hy, 0], [hx + 0.09 * s, hy, 0], [fx + 0.08 * s, fy, 0], [fx - 0.1 * s, fy, 0]]; };
  o.push(leg(sw, 0), leg(-sw, 1));
  o.push([[-0.2 * s, 0.95 * s, 0], [0.2 * s, 0.95 * s, 0], [0.17 * s, 1.75 * s, 0], [-0.17 * s, 1.75 * s, 0]]); // body
  o.push(circ(0, 2.0 * s, 0, 0.19 * s, 0.21 * s, 12, "xy")); // head
  return o;
}
