/* ═════════ the renderer: flat printed shapes, layered in true perspective ═════════ */
// Everything is a flat, crisply filled polygon. Depth comes from overlap, haze and print tricks:
// colour plates that slip out of register away from the focus distance, halftone dots that live on
// the shapes, and speed lines when the camera moves. Only things that give off light (screens, the
// lit glass, the stage pool) feed a soft glow.
const cv = $("#cv"), ctx = cv.getContext("2d", {alpha: false});
const emc = document.createElement("canvas"), ex = emc.getContext("2d");
const b1 = document.createElement("canvas"), b1x = b1.getContext("2d");
const b2 = document.createElement("canvas"), b2x = b2.getContext("2d");
const hasFilter = "filter" in b2x;
const R = { W: 2, H: 2, cssW: 1, cssH: 1, dpr: 1, dprMax: 2, u: 1, es: 0.25,
  cam: { tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0, dist: 10, roll: 0, fov: 45, ox: 0, oy: 0 },
  off: { x: 0, y: 0, z: 0 }, drift: 1, near: 0.25, focus: 40, dof: 1, glow: 0.85, shake: 0,
  bg: { r: 11, g: 13, b: 28 }, haze: { r: 46, g: 52, b: 104 }, fogNear: 80, fogFar: 380, fogMax: 0.7,
  sky: 1, speed: 0, doors: 0, wipe: -1, zone: "EXT", groups: [], tags: [] };
const CB = {}, PLC = [44, 198, 228], PLM = [255, 84, 92];
function resize(){
  R.cssW = window.innerWidth; R.cssH = window.innerHeight;
  R.dpr = Math.min(window.devicePixelRatio || 1, R.dprMax);
  R.W = cv.width = Math.max(2, Math.round(R.cssW * R.dpr));
  R.H = cv.height = Math.max(2, Math.round(R.cssH * R.dpr));
  emc.width = b1.width = Math.max(2, Math.round(R.W / 4)); emc.height = b1.height = Math.max(2, Math.round(R.H / 4));
  b2.width = Math.max(2, Math.round(R.W / 12)); b2.height = Math.max(2, Math.round(R.H / 12));
  R.es = emc.width / R.W;
  b1x.imageSmoothingQuality = b2x.imageSmoothingQuality = "high";
  R.u = R.dpr * clamp(Math.min(R.cssW / 1600, R.cssH / 900), 0.55, 1.7);
}
let pe = null;
function camUpdate(T, dt){
  const c = R.cam, d = R.drift * (S.calm ? 0.25 : 1);
  const yaw = c.yaw + d * 0.035 * Math.sin(T * 0.11), pitch = clamp(c.pitch + d * 0.016 * Math.sin(T * 0.087 + 1), -1.565, 1.565), roll = c.roll + d * 0.01 * Math.sin(T * 0.07 + 2);
  const cp = Math.cos(pitch), fx = Math.sin(yaw) * cp, fy = Math.sin(pitch), fz = Math.cos(yaw) * cp;
  let rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  CB.rx = rx * cr + ux * sr; CB.ry = uy * sr; CB.rz = rz * cr + uz * sr;
  CB.ux = ux * cr - rx * sr; CB.uy = uy * cr; CB.uz = uz * cr - rz * sr;
  CB.fx = fx; CB.fy = fy; CB.fz = fz;
  const tx = c.tx + R.off.x, ty = c.ty + R.off.y, tz = c.tz + R.off.z;
  CB.ex = tx - fx * c.dist; CB.ey = ty - fy * c.dist; CB.ez = tz - fz * c.dist;
  CB.F = Math.min(R.H, R.W * 0.5625) / 2 / Math.tan(c.fov * PI / 360);
  CB.cx = R.W / 2 + c.ox * R.W; CB.cy = R.H / 2 + c.oy * R.H;
  // how fast the camera is moving, in screen terms, for the speed lines
  let s = 0;
  if (pe && dt > 0){
    const dx = CB.ex - pe[0], dy = CB.ey - pe[1], dz = CB.ez - pe[2], dl = Math.hypot(dx, dy, dz);
    if (dl < 60){
      const fw = (dx * CB.fx + dy * CB.fy + dz * CB.fz) / dt, lx = (dx * CB.rx + dy * CB.ry + dz * CB.rz) / dt, ly = (dx * CB.ux + dy * CB.uy + dz * CB.uz) / dt;
      const dfx = CB.fx - pe[3], dfy = CB.fy - pe[4], dfz = CB.fz - pe[5];
      const yr = (dfx * CB.rx + dfy * CB.ry + dfz * CB.rz) / dt, pr = (dfx * CB.ux + dfy * CB.uy + dfz * CB.uz) / dt;
      const sc = 30 / Math.max(8, c.dist);
      const sxv = -lx * sc * 0.03 - yr * 0.9, syv = ly * sc * 0.03 + pr * 0.9, lat = Math.hypot(sxv, syv), fwv = Math.abs(fw) * sc * 0.022;
      s = fwv + lat; CB.flow = fwv > lat ? 1 : 0; CB.ang = Math.atan2(syv, sxv); CB.sv = s;
    }
  }
  pe = [CB.ex, CB.ey, CB.ez, CB.fx, CB.fy, CB.fz];
  R.speed += (clamp(s - 0.35, 0, 1.4) - R.speed) * (1 - Math.exp(-dt / 0.12));
}
// screen position of a world point (or null when behind the camera)
function proj(x, y, z){
  const dx = x - CB.ex, dy = y - CB.ey, dz = z - CB.ez, Z = dx * CB.fx + dy * CB.fy + dz * CB.fz;
  if (Z < R.near) return null;
  return [CB.cx + (dx * CB.rx + dy * CB.ry + dz * CB.rz) * CB.F / Z, CB.cy - (dx * CB.ux + dy * CB.uy + dz * CB.uz) * CB.F / Z, Z];
}
// a direction at infinity (sky things): screen position or null
function projDir(dx, dy, dz){
  const Z = dx * CB.fx + dy * CB.fy + dz * CB.fz; if (Z < 0.05) return null;
  return [CB.cx + (dx * CB.rx + dy * CB.ry + dz * CB.rz) * CB.F / Z, CB.cy - (dx * CB.ux + dy * CB.uy + dz * CB.uz) * CB.F / Z, Z];
}
const rgbs = c => "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
const rgba = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + clamp(a, 0, 1).toFixed(3) + ")";
const bgA = () => [R.bg.r, R.bg.g, R.bg.b];

/* ── scene graph: groups hold flat polygons in local space ── */
// group: {name, zone, x,y,z, yaw,pitch,roll, sx,sy,sz, on, anim, stag, rise, dim, a, batch, clip, update(T,dt), extra(list)}
// poly:  {p: Float32Array of x,y,z, c:[r,g,b], a, em, pl, ht, ln, lay, fog, d, bias, nodim}
function group(o){
  const g = Object.assign({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1, on: 1, anim: "none", stag: 0.55, rise: 8, dim: 1, a: 1, zone: "EXT", polys: [], A: new Float64Array(12) }, o);
  R.groups.push(g); return g;
}
function poly(g, pts, c, o){
  const p = Object.assign({ c, a: 1, em: 0, pl: 0, ht: null, ln: null, lay: 0, fog: 1, d: 0, bias: 0 }, o || {});
  setPts(p, pts); g.polys.push(p); return p;
}
function setPts(p, pts){
  const n = pts.length; if (!p.p || p.p.length !== n * 3) p.p = new Float32Array(n * 3);
  let y0 = 1e9, cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < n; i++){ const q = pts[i]; p.p[i * 3] = q[0]; p.p[i * 3 + 1] = q[1]; p.p[i * 3 + 2] = q[2]; if (q[1] < y0) y0 = q[1]; cx += q[0]; cy += q[1]; cz += q[2]; }
  p.n = n; p.y0 = p.base != null ? p.base : y0; p.cx = cx / n; p.cy = cy / n; p.cz = cz / n;
}
// fast in-place update for shapes that move every frame
function setPtsFlat(p, arr, n){ if (!p.p || p.p.length < n * 3) p.p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p.p[i] = arr[i]; p.n = n; }
function gmat(g){
  const cy = Math.cos(g.yaw), sy = Math.sin(g.yaw), cp = Math.cos(g.pitch), sp = Math.sin(g.pitch), cr = Math.cos(g.roll), sr = Math.sin(g.roll);
  const m00 = (cy * cr + sy * sp * sr) * g.sx, m01 = (-cy * sr + sy * sp * cr) * g.sy, m02 = sy * cp * g.sz;
  const m10 = (cp * sr) * g.sx, m11 = (cp * cr) * g.sy, m12 = -sp * g.sz;
  const m20 = (-sy * cr + cy * sp * sr) * g.sx, m21 = (sy * sr + cy * sp * cr) * g.sy, m22 = cy * cp * g.sz;
  const A = g.A, R0 = [CB.rx, CB.ry, CB.rz], R1 = [CB.ux, CB.uy, CB.uz], R2 = [CB.fx, CB.fy, CB.fz], rows = [R0, R1, R2];
  const px = g.x + (g.dx || 0) - CB.ex, py = g.y + (g.dy || 0) - CB.ey, pz = g.z + (g.dz || 0) - CB.ez;
  for (let r = 0; r < 3; r++){
    const q = rows[r];
    A[r * 4] = q[0] * m00 + q[1] * m10 + q[2] * m20;
    A[r * 4 + 1] = q[0] * m01 + q[1] * m11 + q[2] * m21;
    A[r * 4 + 2] = q[0] * m02 + q[1] * m12 + q[2] * m22;
    A[r * 4 + 3] = q[0] * px + q[1] * py + q[2] * pz;
  }
}
const easeBack = t => { const c = 1.6; t = t - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
const ease3 = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ── per frame: transform, clip at the near plane, project, sort back to front ── */
const BUF = new Float32Array(600000); let bn = 0;
const CXa = new Float32Array(512), CYa = new Float32Array(512), CZa = new Float32Array(512), TXa = new Float32Array(512), TYa = new Float32Array(512), TZa = new Float32Array(512);
const ITEMS = []; let itn = 0;
function item(){ let it = ITEMS[itn]; if (!it){ it = {}; ITEMS[itn] = it; } itn++; it.sub = null; it.fn = null; it.p = null; return it; }
function buildPoly(g, p, list){
  const n = p.n; if (n < 3 || n > 500) return;
  let e = 1;
  if (g.anim !== "none" || g.on < 1){
    const st = g.stag, t = clamp((g.on - p.d * st) / (1 - st), 0, 1);
    if (t <= 0) return;
    e = g.anim === "pop" || g.anim === "rise" ? easeBack(t) : ease3(t);
    if (g.anim === "none") e = 1;
  }
  const A = g.A, P = p.p, an = e < 1 ? g.anim : "none";
  let zmin = 1e9, zsum = 0;
  for (let i = 0; i < n; i++){
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (an === "rise") y = p.y0 + (y - p.y0) * e;
    else if (an === "pop"){ x = p.cx + (x - p.cx) * e; y = p.cy + (y - p.cy) * e; z = p.cz + (z - p.cz) * e; }
    else if (an === "drop") y += (1 - e) * g.rise;
    else if (an === "lift") y += (1 - e) * g.rise;
    else if (an === "slide") x += (1 - e) * g.rise;
    const X = A[0] * x + A[1] * y + A[2] * z + A[3], Y = A[4] * x + A[5] * y + A[6] * z + A[7], Z = A[8] * x + A[9] * y + A[10] * z + A[11];
    CXa[i] = X; CYa[i] = Y; CZa[i] = Z; if (Z < zmin) zmin = Z; zsum += Z;
  }
  let m = n, X = CXa, Y = CYa, Z = CZa;
  const near = R.near;
  if (zmin < near){ // Sutherland–Hodgman against the near plane
    let k = 0;
    for (let i = 0; i < n; i++){
      const j = (i + 1) % n, zi = CZa[i], zj = CZa[j], ii = zi >= near, jj = zj >= near;
      if (ii){ TXa[k] = CXa[i]; TYa[k] = CYa[i]; TZa[k] = zi; k++; }
      if (ii !== jj){ const t = (near - zi) / (zj - zi); TXa[k] = CXa[i] + (CXa[j] - CXa[i]) * t; TYa[k] = CYa[i] + (CYa[j] - CYa[i]) * t; TZa[k] = near; k++; }
    }
    if (k < 3) return;
    m = k; X = TXa; Y = TYa; Z = TZa; zsum = 0; for (let i = 0; i < m; i++) zsum += Z[i];
  }
  if (bn + m * 2 > BUF.length) return;
  const o = bn, F = CB.F, cx = CB.cx, cy = CB.cy;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < m; i++){ const sx = cx + X[i] * F / Z[i], sy = cy - Y[i] * F / Z[i]; BUF[bn++] = sx; BUF[bn++] = sy; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; }
  if (x1 < -40 || x0 > R.W + 40 || y1 < -40 || y0 > R.H + 40){ bn = o; return; }
  const it = item(); it.k = 0; it.o = o; it.n = m; it.p = p; it.g = g; it.z = zsum / m + p.bias; it.lay = p.lay; it.bb = [x0, y0, x1, y1];
  if (p.ht && p.ht.g){ // halftone gradient end points, in the same space as the polygon
    const q = p.ht.g;
    it.h0 = projLocal(A, q[0], q[1], q[2]); it.h1 = projLocal(A, q[3], q[4], q[5]);
  } else it.h0 = it.h1 = null;
  list.push(it);
}
function projLocal(A, x, y, z){
  const X = A[0] * x + A[1] * y + A[2] * z + A[3], Y = A[4] * x + A[5] * y + A[6] * z + A[7], Z = Math.max(R.near, A[8] * x + A[9] * y + A[10] * z + A[11]);
  return [CB.cx + X * CB.F / Z, CB.cy - Y * CB.F / Z, Z];
}
const sortItems = (a, b) => (a.lay - b.lay) || (b.z - a.z);

/* ── drawing ── */
function pathOf(c, it, dx, dy){
  const o = it.o; c.beginPath(); c.moveTo(BUF[o] + dx, BUF[o + 1] + dy);
  for (let i = 1; i < it.n; i++) c.lineTo(BUF[o + i * 2] + dx, BUF[o + i * 2 + 1] + dy);
  c.closePath();
}
const TMPC = [0, 0, 0];
function shade(it, c){
  const p = it.p, g = it.g, z = it.z;
  let r = c[0], gg = c[1], b = c[2];
  const dm = p.nodim || p.em > 0 ? 1 : g.dim;
  if (dm < 1){ r = R.bg.r + (r - R.bg.r) * dm; gg = R.bg.g + (gg - R.bg.g) * dm; b = R.bg.b + (b - R.bg.b) * dm; }
  const f = R.fogMax * sstep((z - R.fogNear) / (R.fogFar - R.fogNear)) * p.fog;
  if (f > 0){ r += (R.haze.r - r) * f; gg += (R.haze.g - gg) * f; b += (R.haze.b - b) * f; }
  TMPC[0] = r; TMPC[1] = gg; TMPC[2] = b; return TMPC;
}
function drawPoly(it){
  const p = it.p, g = it.g, a = p.a * g.a; if (a < 0.004) return;
  const col = shade(it, p.c).slice();
  // print plates: slightly out of register, more so away from the focus distance and while moving
  let off = p.pl < 0 ? 0 : R.u * (Math.min(4.5, R.dof * 2.0 * Math.abs(it.z - R.focus) / Math.max(it.z, 2)) + p.pl * 1.3 + R.speed * 2.2 + R.shake);
  if (off > 0.8 && a > 0.2){
    const pa = (p.pa != null ? p.pa : 0.55) * a, ox = off * 0.94, oy = off * 0.34;
    ctx.globalAlpha = pa;
    ctx.fillStyle = rgbs(mixc(col, PLC, 0.6)); pathOf(ctx, it, -ox, -oy); ctx.fill();
    ctx.fillStyle = rgbs(mixc(col, PLM, 0.6)); pathOf(ctx, it, ox, oy); ctx.fill();
  }
  ctx.globalAlpha = a; ctx.fillStyle = rgbs(col); pathOf(ctx, it, 0, 0); ctx.fill();
  if (p.ht) halftone(it, p.ht, col, a);
  if (p.ln){ ctx.globalAlpha = a * (p.ln.a || 1); ctx.lineWidth = p.ln.w * R.u; ctx.strokeStyle = rgbs(p.ln.c); ctx.lineJoin = "round"; pathOf(ctx, it, 0, 0); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (R.glow > 0){
    if (p.em > 0){ const k = p.em * (p.emk != null ? p.emk : 1); ex.fillStyle = rgbs([Math.min(255, col[0] * k), Math.min(255, col[1] * k), Math.min(255, col[2] * k)]); ex.globalAlpha = 1; pathOf(ex, it, 0, 0); ex.fill(); }
    else if (a > 0.6 && !p.noocc){ ex.fillStyle = "#000"; ex.globalAlpha = a; pathOf(ex, it, 0, 0); ex.fill(); ex.globalAlpha = 1; }
  }
}
// halftone: dots printed on the shape, graded between two points that move with it
function halftone(it, ht, col, a){
  const bb = it.bb, w = bb[2] - bb[0], h = bb[3] - bb[1]; if (w < 2 || h < 2) return;
  const z = it.h0 ? it.h0[2] : it.z;
  let sp = clamp((ht.s || 0.5) * CB.F / Math.max(z, 0.5), (ht.min || 4.5) * R.u, (ht.max || 26) * R.u);
  const area = Math.min(w, R.W + 80) * Math.min(h, R.H + 80);
  sp = Math.max(sp, Math.sqrt(area / (ht.cap || 3200)));
  const ang = ht.ang != null ? ht.ang : 0.785, ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = it.h0 ? it.h0[0] : (bb[0] + bb[2]) / 2, oy = it.h0 ? it.h0[1] : (bb[1] + bb[3]) / 2;
  const gx = it.h1 ? it.h1[0] - ox : 0, gy = it.h1 ? it.h1[1] - oy : 1, gl = Math.max(1, gx * gx + gy * gy), glen = Math.sqrt(gl);
  const rad = ht.mode === "rad", r0 = ht.r[0], r1 = ht.r[1], rk = sp * (ht.sq ? 0.5 : 0.56);
  const X0 = Math.max(bb[0], -20), X1 = Math.min(bb[2], R.W + 20), Y0 = Math.max(bb[1], -20), Y1 = Math.min(bb[3], R.H + 20);
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]].forEach(q => { const dx = q[0] - ox, dy = q[1] - oy, uu = dx * ca + dy * sa, vv = -dx * sa + dy * ca; if (uu < u0) u0 = uu; if (uu > u1) u1 = uu; if (vv < v0) v0 = vv; if (vv > v1) v1 = vv; });
  const i0 = Math.floor(u0 / sp), i1 = Math.ceil(u1 / sp), j0 = Math.floor(v0 / sp), j1 = Math.ceil(v1 / sp);
  if ((i1 - i0) * (j1 - j0) > 20000) return;
  const minr = 0.35 * R.u, wob = ht.wob || 0, T = VX.clock;
  ctx.save(); pathOf(ctx, it, 0, 0); ctx.clip();
  ctx.beginPath();
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++){
    const x = ox + (i * ca - j * sa) * sp, y = oy + (i * sa + j * ca) * sp;
    if (x < X0 - sp || x > X1 + sp || y < Y0 - sp || y > Y1 + sp) continue;
    let t = rad ? Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy)) / glen : ((x - ox) * gx + (y - oy) * gy) / gl;
    t = clamp(t, 0, 1);
    let v = r0 + (r1 - r0) * t;
    if (wob) v *= 1 + wob * Math.sin(T * 2.1 + i * 0.7 + j * 1.3);
    const r = v * rk; if (r < minr) continue;
    if (ht.sq) ctx.rect(x - r, y - r, r * 2, r * 2); else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  }
  ctx.globalAlpha = a * (ht.a != null ? ht.a : 1);
  ctx.fillStyle = rgbs(ht.c === "dark" ? mixc(col, [0, 0, 0], 0.45) : ht.c === "light" ? mixc(col, [255, 255, 255], 0.35) : shade(it, ht.c));
  ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
}

/* ── the sky: a dusk gradient, a halftone horizon, a printed sun, a few stars ── */
const STARS = []; for (let i = 0; i < 90; i++){ const az = (rnd(i + 1) - 0.5) * 2.6, el = 0.06 + Math.pow(rnd(i + 50), 1.6) * 0.7; STARS.push([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el), 0.6 + rnd(i + 90) * 1.1, rnd(i + 130)]); }
const SUN = (() => { const az = 0.2, el = 0.075; return [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]; })();
function drawSky(T){
  ctx.globalAlpha = 1; ctx.fillStyle = rgbs(bgA()); ctx.fillRect(0, 0, R.W, R.H);
  if (R.sky <= 0.01) return;
  const k = R.sky;
  const fl = Math.hypot(CB.fx, CB.fz) || 1, hp = projDir(CB.fx / fl, 0, CB.fz / fl);
  const hy = hp ? hp[1] : (CB.fy > 0 ? R.H * 2 : -R.H);
  const g = ctx.createLinearGradient(0, hy - R.H * 0.9, 0, hy);
  g.addColorStop(0, rgbs(bgA())); g.addColorStop(0.55, rgbs(mixc(bgA(), [40, 34, 92], k))); g.addColorStop(1, rgbs(mixc(bgA(), [96, 52, 110], k)));
  ctx.fillStyle = g; ctx.fillRect(0, Math.min(R.H, Math.max(0, hy - R.H * 0.9)), R.W, R.H);
  // halftone dusk: dots that swell toward the horizon; the grid is pinned to the horizon so it pans with the camera
  const yawPx = Math.atan2(CB.fx, CB.fz) * CB.F;
  const sp = 13 * R.u, band = R.H * 0.34, top = hy - band;
  if (hy > -20 && top < R.H){
    ctx.beginPath();
    const j0 = Math.max(0, Math.floor((top < 0 ? -top : 0) / sp) - 1);
    for (let j = j0; j * sp < band + sp && top + j * sp < R.H + sp; j++){
      const y = top + j * sp, t = j * sp / band, r = Math.pow(clamp(t, 0, 1), 1.7) * sp * 0.5;
      if (r < 0.4 * R.u) continue;
      const sh = (j % 2) * sp * 0.5, x0 = ((-yawPx + sh) % sp + sp) % sp - sp;
      for (let x = x0; x < R.W + sp; x += sp){ ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    }
    ctx.globalAlpha = 0.55 * k; ctx.fillStyle = "rgb(255,103,72)"; ctx.fill(); ctx.globalAlpha = 1;
  }
  // stars, twinkling on twos
  const tw = Math.floor(T * 12);
  ctx.fillStyle = "#e9ecff"; ctx.beginPath();
  for (let i = 0; i < STARS.length; i++){ const s = STARS[i], p = projDir(s[0], s[1], s[2]); if (!p || p[1] > hy - 40 * R.u) continue; const r = s[3] * R.u * (0.75 + 0.25 * Math.sin(tw * 0.9 + s[4] * 40)); ctx.moveTo(p[0] + r, p[1]); ctx.arc(p[0], p[1], r, 0, TAU); }
  ctx.globalAlpha = 0.75 * k; ctx.fill(); ctx.globalAlpha = 1;
  // the sun: a printed disc, gold at the top, coral halftone underneath, plates slightly out of register
  const sp2 = projDir(SUN[0], SUN[1], SUN[2]);
  if (sp2){
    const r = 0.1 * CB.F * R.sunS, x = sp2[0], y = sp2[1];
    if (r > 2){
      const off = 3 * R.u;
      ctx.globalAlpha = 0.5 * k; ctx.fillStyle = rgbs(PLC); ctx.beginPath(); ctx.arc(x - off, y - off * 0.35, r, 0, TAU); ctx.fill();
      ctx.fillStyle = rgbs(PLM); ctx.beginPath(); ctx.arc(x + off, y + off * 0.35, r, 0, TAU); ctx.fill();
      ctx.globalAlpha = k; ctx.fillStyle = "rgb(255,189,46)"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      const s3 = Math.max(6 * R.u, r / 9); ctx.beginPath();
      for (let yy = y - r; yy < y + r + s3; yy += s3) { const t = clamp((yy - (y - r * 0.15)) / (r * 1.15), 0, 1), rr = t * s3 * 0.62; if (rr < 0.4) continue; const sh = (Math.round((yy - y) / s3) & 1) * s3 * 0.5; for (let xx = x - r - sh; xx < x + r + s3; xx += s3){ ctx.moveTo(xx + rr, yy); ctx.arc(xx, yy, rr, 0, TAU); } }
      ctx.fillStyle = "rgb(255,103,72)"; ctx.fill();
      // horizontal cuts across the lower half, like a printed sunset
      ctx.fillStyle = rgbs(mixc(bgA(), [96, 52, 110], k * 0.9));
      for (let q = 0; q < 4; q++){ const yy = y + r * (0.28 + q * 0.2), hh = r * (0.035 + q * 0.025); ctx.fillRect(x - r, yy, r * 2, hh); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }
}
R.sunS = 1;

/* ── speed lines, drawn on twos like hand-inked motion marks ── */
const SPL = []; let splT = -1;
function drawSpeed(T){
  const s = R.speed * (S.calm ? 0.35 : 1); if (s < 0.04) return;
  const tick = Math.floor(T * 12);
  if (tick !== splT){ splT = tick; SPL.length = 0; for (let i = 0; i < 46; i++) SPL.push([Math.random(), Math.random(), Math.random(), Math.random()]); }
  const W = R.W, H = R.H, cx = W / 2, cy = H / 2, D = Math.hypot(W, H) / 2;
  ctx.save();
  if (CB.flow){ // radial: rushing toward or away from the middle
    for (const q of SPL){
      const a = q[0] * TAU, r0 = D * (0.5 + q[1] * 0.55), len = D * (0.12 + q[2] * 0.3) * s, w = (1 + q[3] * 2.2) * R.u;
      const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0, x1 = cx + Math.cos(a) * (r0 + len), y1 = cy + Math.sin(a) * (r0 + len), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      ctx.fillStyle = q[3] > 0.82 ? "rgba(255,189,46," + (0.55 * Math.min(1, s)).toFixed(3) + ")" : "rgba(226,230,255," + (0.42 * Math.min(1, s)).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + nx, y1 + ny); ctx.lineTo(x1 - nx, y1 - ny); ctx.closePath(); ctx.fill();
    }
  } else { // parallel: streaks along the direction of travel
    const a = CB.ang || 0, ca = Math.cos(a), sa = Math.sin(a);
    for (const q of SPL){
      const px = q[0] * W, py = q[1] * H, edge = Math.abs(py - cy) / (H / 2);
      if (edge < 0.35 && q[3] < 0.7) continue;
      const len = D * (0.15 + q[2] * 0.35) * s, w = (0.8 + q[3] * 1.8) * R.u, nx = -sa * w, ny = ca * w;
      ctx.fillStyle = "rgba(226,230,255," + (0.38 * Math.min(1, s)).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - ca * len + nx, py - sa * len + ny); ctx.lineTo(px - ca * len - nx, py - sa * len - ny); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

/* ── tags: printed caption boxes pinned to places ── */
function tag(x, y, z, text, o){ R.tags.push(Object.assign({x, y, z, text, bg: [255, 189, 46], fg: [12, 14, 30], rot: -0.03, s: 1, a: 1, dx: 0, dy: -1}, o)); }
function drawTags(){
  for (const t of R.tags){
    if (t.s <= 0.01 || t.a <= 0.01) continue;
    const p = proj(t.x, t.y, t.z); if (!p) continue;
    const fs = Math.round(15 * R.u * (t.big ? 1.25 : 1));
    ctx.font = "600 " + fs + "px 'Instrument Sans', system-ui, sans-serif";
    try { ctx.letterSpacing = (0.14 * fs).toFixed(1) + "px"; } catch (e) {}
    const tw = ctx.measureText(t.text).width, pw = tw + fs * 1.3, ph = fs * 2.0;
    const lx = p[0] + t.dx * 28 * R.u, ly = p[1] + t.dy * 28 * R.u;
    ctx.save(); ctx.globalAlpha = t.a;
    if (t.dx || t.dy){ ctx.strokeStyle = rgbs(t.bg); ctx.lineWidth = 1.6 * R.u; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(lx, ly); ctx.stroke(); ctx.fillStyle = rgbs(t.bg); ctx.beginPath(); ctx.arc(p[0], p[1], 3.2 * R.u, 0, TAU); ctx.fill(); }
    ctx.translate(lx, ly + (t.dy < 0 ? -ph / 2 : t.dy > 0 ? ph / 2 : 0)); ctx.rotate(t.rot); ctx.scale(t.s, t.s);
    ctx.fillStyle = rgbs(PLM); ctx.globalAlpha = t.a * 0.85; ctx.fillRect(-pw / 2 + 3 * R.u, -ph / 2 + 3 * R.u, pw, ph);
    ctx.globalAlpha = t.a; ctx.fillStyle = rgbs(t.bg); ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.strokeStyle = rgbs(t.fg); ctx.lineWidth = 1.5 * R.u; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = rgbs(t.fg); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t.text, 0, fs * 0.06);
    ctx.restore();
  }
  try { ctx.letterSpacing = "0px"; } catch (e) {}
}

/* ── wipes: doors that close and open, or an ink panel that sweeps across ── */
function drawWipes(){
  const W = R.W, H = R.H;
  if (R.doors > 0.001){ // two gold doors meet in the middle
    const d = ease3(clamp(R.doors, 0, 1)), hw = W / 2 * d, off = 4 * R.u;
    [[0, 1], [W, -1]].forEach(s => {
      const x0 = s[0], x1 = s[0] + s[1] * hw;
      ctx.fillStyle = rgbs(PLM); ctx.globalAlpha = 0.8; ctx.fillRect(Math.min(x0, x1) + s[1] * off, 0, Math.abs(x1 - x0), H);
      ctx.globalAlpha = 1; ctx.fillStyle = "rgb(255,189,46)"; ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H);
      ctx.fillStyle = "rgb(224,150,30)"; const hx = x1 - s[1] * 46 * R.u; ctx.fillRect(hx - 5 * R.u, H * 0.42, 10 * R.u, H * 0.16);
      ctx.fillStyle = "rgb(12,14,30)"; ctx.fillRect(x1 - (s[1] > 0 ? 3 * R.u : 0), 0, 3 * R.u, H);
    });
  }
  if (R.wipe > -1 && R.wipe < 1){ // a slanted ink panel sweeping left to right, with print plates on its edge
    const t = R.wipe, sl = H * 0.35, x = lerp(-sl - 40 * R.u, W + sl + 40 * R.u, t < 0 ? t + 1 : t);
    const L = t < 0 ? -W : x - W * 2, Rr = t < 0 ? x : W * 2;
    const poly4 = (a, b, dx, col, al) => { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a + dx, 0); ctx.lineTo(b + dx + sl, 0); ctx.lineTo(b + dx, H); ctx.lineTo(a + dx - sl, H); ctx.closePath(); ctx.fill(); };
    if (t < 0){ poly4(-W, x, 8 * R.u, rgbs(PLM), 0.9); poly4(-W, x, 4 * R.u, "rgb(255,189,46)", 1); poly4(-W, x, 0, "rgb(11,13,28)", 1); }
    else { poly4(x, W * 2, -8 * R.u, rgbs(PLC), 0.9); poly4(x, W * 2, -4 * R.u, "rgb(255,189,46)", 1); poly4(x, W * 2, 0, "rgb(11,13,28)", 1); }
    ctx.globalAlpha = 1;
  }
}

/* ── one frame ── */
const LIST = [];
function render(T, dt, post){
  bn = 0; itn = 0; LIST.length = 0;
  if (R.glow > 0){ ex.setTransform(1, 0, 0, 1, 0, 0); ex.globalAlpha = 1; ex.fillStyle = "#000"; ex.fillRect(0, 0, emc.width, emc.height); ex.setTransform(R.es, 0, 0, R.es, 0, 0); }
  drawSky(T);
  for (const g of R.groups){
    if (g.zone !== R.zone && g.zone !== "ALL") continue;
    if (g.update) g.update(T, dt);
    if (g.on <= 0.001 || g.a <= 0.004) continue;
    gmat(g);
    if (g.batch){
      const sub = []; for (const p of g.polys) if (!p.hide) buildPoly(g, p, sub);
      if (g.extra) g.extra(sub);
      if (!sub.length) continue;
      sub.sort(sortItems);
      const it = item(); it.k = 2; it.sub = sub; it.g = g; it.lay = g.lay || 0;
      const c = projLocal(g.A, g.bx || 0, g.by || 0, g.bz || 0); it.z = c[2] + (g.bias || 0);
      if (g.clip){ const q = g.clip; it.clip = q.map(v => projLocal(g.A, v[0], v[1], v[2])); } else it.clip = null;
      LIST.push(it);
    } else {
      for (const p of g.polys) if (!p.hide) buildPoly(g, p, LIST);
      if (g.extra) g.extra(LIST);
    }
  }
  LIST.sort(sortItems);
  for (const it of LIST) drawItem(it);
  if (post) post(T, dt);
  drawSpeed(T);
  compose();
  drawTags(); R.tags.length = 0;
  drawWipes();
}
function drawItem(it){
  if (it.k === 0) drawPoly(it);
  else if (it.k === 1) it.fn(it);
  else {
    if (it.clip){ ctx.save(); ctx.beginPath(); it.clip.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip(); }
    for (const s of it.sub) drawItem(s);
    if (it.clip) ctx.restore();
  }
}
// a custom drawing at a given depth (seat dots, sound rings)
function custom(list, z, lay, fn){ const it = item(); it.k = 1; it.z = z; it.lay = lay; it.fn = fn; list.push(it); return it; }
function compose(){
  if (R.glow <= 0) return;
  ex.setTransform(1, 0, 0, 1, 0, 0);
  b1x.globalCompositeOperation = "copy"; if (hasFilter) b1x.filter = "blur(2px)"; b1x.drawImage(emc, 0, 0); if (hasFilter) b1x.filter = "none";
  b2x.globalCompositeOperation = "copy"; if (hasFilter) b2x.filter = "blur(2px)"; b2x.drawImage(b1, 0, 0, b2.width, b2.height); if (hasFilter) b2x.filter = "none";
  ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = R.glow * 0.55; ctx.drawImage(b1, 0, 0, R.W, R.H);
  ctx.globalAlpha = R.glow * 0.9; ctx.drawImage(b2, 0, 0, R.W, R.H);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
}
