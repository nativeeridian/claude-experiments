/* ═════════ SIDE C · SO WHAT, SIDE D · HIDDEN TRACK, LINER NOTES ═════════ */
const bz3 = (a, b, c, d, t) => { const u = 1 - t; return [0, 1, 2].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };
// a printed block with a front, a top and a side
function box3(g, x, y, z, w, h, d, col, o){
  poly(g, QYZ(z, y, z + d, y + h, x + w / 2), mixc(col, [0, 0, 0], 0.4), Object.assign({pl: 0.4}, o));
  poly(g, QXZ(x - w / 2, z, x + w / 2, z + d, y + h), mixc(col, [255, 255, 255], 0.3), Object.assign({pl: 0.4}, o));
  return poly(g, Q(x - w / 2, y, x + w / 2, y + h, z), col, Object.assign({pl: 0.5, ln: INKL, ht: {c: "dark", s: 0.45, g: [x, y + h, z, x, y, z], r: [0, 0.55], a: 0.4, cap: 500, max: 12}}, o));
}
// a sheet that can be clicked: links and buttons inside it work, and clicks don't advance the show
function hitSheet(s){ s.e.classList.add("hit"); s.e.addEventListener("click", e => e.stopPropagation()); return s; }

/* ── 09 · Which model answered? One call, an engine that routes each turn, a receipt for every turn ── */
const LMOD = [{c: K.cyan, x: 11, y: 2.4, w: 3.0, h: 2.4}, {c: K.lilac, x: 12.2, y: 6.0, w: 3.6, h: 3.0}, {c: K.coral, x: 13.8, y: 9.9, w: 4.8, h: 4.0}];
const ROUTE = [0, 0, 2, 1, 0, 2, 0, 1], PHONE = [-20.5, 7.2, 0], ENG = [-6, 7.2, -0.3], ENGR = [-2.6, 7.2, 0];
const LN9 = {t: 0, flash: [0, 0, 0], drw: [0, 0, 0], cards: [0, 0, 0]};
const trackPt = (k, t) => { const m = LMOD[k], L = [m.x - m.w / 2, m.y + m.h / 2, 0]; return bz3(ENGR, [3, 7.2, 0], [L[0] - 5, L[1], 0], L, t); };
function drawLineage(){
  const P = SCN.LINE.P; if (P.board.on < 0.01) return;
  ctx.save(); ctx.globalAlpha = clamp(P.board.on * 1.5, 0, 1);
  // the cable in, and the three routes out
  rod(PHONE, ENG, 0.34, [90, 96, 150], 0.9);
  for (let k = 0; k < 3; k++){ let a = trackPt(k, 0); for (let i = 1; i <= 24; i++){ const b = trackPt(k, i / 24); rod(a, b, 0.26 + k * 0.08, mixc(LMOD[k].c, [20, 22, 40], 0.55), 1); a = b; } }
  // each turn: in along the cable, behind the engine, out along its route
  const per = 1.25, n = ROUTE.length;
  for (let j = 0; j < n; j++){
    const t = (LN9.t - j * per) % (n * per); if (t < 0) continue;
    const k = ROUTE[j]; let p, col = LMOD[k].c;
    if (t < 1.3){ const u = ease3(t / 1.3); p = [lerp(PHONE[0], ENG[0], u), lerp(PHONE[1], ENG[1], u), 0]; col = K.paper; }
    else if (t < 3.0) p = trackPt(k, ease3((t - 1.3) / 1.7));
    else continue;
    const q = proj(p[0], p[1], p[2] - 0.2); if (!q) continue;
    const r = Math.max(2, 0.42 * CB.F / q[2]);
    ctx.fillStyle = rgbs(col); ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgb(11,13,28)"; ctx.lineWidth = 1.5 * R.u; ctx.stroke();
    if (t > 2.9) LN9.flash[k] = 1;
  }
  ctx.restore();
}
scene("LINE", {
  look: {bg: [10, 14, 26], haze: [26, 44, 70], fogNear: 40, fogFar: 170, fogMax: 0.55, glow: 1},
  build(P){
    const sw = sg("wall", {anim: "none", keep: true, on: 1});
    poly(sw, QXZ(-80, -50, 90, 40, 0), [22, 30, 50], {lay: -4, pl: -1, fog: 0.4, ht: {c: [40, 56, 90], s: 0.9, g: [0, 0, 0, 0, 0, 30], mode: "rad", r: [0.8, 0.1], a: 0.7, cap: 2400, max: 18}});
    poly(sw, Q(-80, 0, 90, 40, 20), [16, 22, 40], {lay: -3, pl: -1, fog: 0.5});
    for (let r = 0; r < 7; r++) for (let c = 0; c < 26; c++){ const x = -40 + c * 3.2, y = 3 + r * 3; poly(sw, circ(x, y, 19.9, 0.36, 0.36, 8, "xy"), [8, 10, 22], {lay: -2, pl: -1, fog: 0.5}); if ((r * 7 + c * 3) % 11 === 0) poly(sw, circ(x, y, 19.85, 0.2, 0.2, 6, "xy"), [255, 189, 46], {lay: -2, pl: -1, fog: 0.5, em: 0.6}); }
    // the board: the phone that starts the call, the routes, the models at the far end
    const bd = sg("board", {anim: "none", keep: true, on: 1});
    bd.extra = list => { const p = proj(0, 7, 0.4); if (p) custom(list, p[2] + 6, 1, drawLineage); };
    poly(bd, bar(PHONE[0] - 2.2, PHONE[1] + 1.6, PHONE[0] + 1.4, PHONE[1] - 1.8, 1.2, 0.1), K.ink3, {pl: 0.5, ln: INKL});
    poly(bd, rrect(PHONE[0] - 3.4, PHONE[1] + 1.0, PHONE[0] - 1.2, PHONE[1] + 2.9, 0.6, 0.05), K.ink4, {pl: 0.5, ln: INKL});
    poly(bd, rrect(PHONE[0] + 0.6, PHONE[1] - 2.6, PHONE[0] + 2.8, PHONE[1] - 0.7, 0.6, 0.05), K.ink4, {pl: 0.5, ln: INKL});
    W.lmod = LMOD.map((m, k) => box3(bd, m.x, m.y, 0, m.w, m.h, 2.2, m.c, {d: k * 0.1}));
    LMOD.forEach(m => { for (let j = 0; j < 3; j++) poly(bd, Q(m.x - m.w * 0.3, m.y + m.h * (0.3 + j * 0.18), m.x + m.w * 0.3, m.y + m.h * (0.36 + j * 0.18), -0.03), K.ink1, {pl: -1, bias: -0.5}); });
    ssh("engine", {cls: "cover", w: 6.4, h: 6.4, pw: 360, x: ENG[0], y: ENG[1], z: ENG[2], roll: -0.03, keep: true, on: 1, html: coverSVG(COVERS[3], 3)});
    // the receipt: what the lineage for each turn has to answer
    let rows = ""; [0, 0, 2, 1, 0].forEach((k, j) => { rows += '<tr><td class="n">' + p2(j + 1) + '</td><td><i style="background:' + rgbs(LMOD[k].c) + '"></i></td><td><s></s></td><td><s class="l"></s></td><td><s class="m"></s></td></tr>'; });
    ssh("receipt", {cls: "card receipt" + (PORT() ? " port" : ""), w: 13.4, h: PORT() ? 10.4 : 8.0, pw: PORT() ? 600 : 820, x: 1.6, y: 8.4, z: -4, yaw: -0.04, roll: 0.01, inYaw: 0.7,
      html: '<span class="kk">Per call · per turn</span><h5>Which model answered?</h5><table><thead><tr><th>Turn</th><th>Which model spoke</th><th>Which version</th><th>What it was given</th><th>Why the router picked it</th></tr></thead><tbody>' + rows + "</tbody></table>"});
    ssh("memory", {cls: "cover", w: 6.0, h: 6.0, pw: 360, x: 9.6, y: 8.0, z: -2, yaw: -0.14, roll: 0.03, inYaw: -0.6, html: coverSVG(COVERS[5], 5)});
    // the model inventory: a cabinet, a drawer for each model
    const cab = sg("cabinet", {anim: "rise", stag: 0.5});
    box3(cab, 36, 0, 0, 9, 12.6, 4, [60, 70, 110], {d: 0});
    W.drw = LMOD.map((m, k) => {
      const y = 9.0 - k * 4.0, o = {d: 0.2 + k * 0.1};
      const fr = poly(cab, Q(0, 0, 1, 1, 0), [150, 160, 206], Object.assign({pl: 0.5, ln: INKL, bias: -0.6}, o));
      const lb = poly(cab, Q(0, 0, 1, 1, 0), m.c, Object.assign({pl: -1, bias: -0.8}, o));
      const hd = poly(cab, Q(0, 0, 1, 1, 0), K.ink1, Object.assign({pl: -1, bias: -0.8}, o));
      const sd = poly(cab, Q(0, 0, 1, 1, 0), [100, 108, 150], Object.assign({pl: 0.4, bias: -0.4}, o));
      const cd = poly(cab, Q(0, 0, 1, 1, 0), m.c, Object.assign({pl: 0.5, ln: INK1, bias: -0.7}, o));
      return {y, fr, lb, hd, sd, cd};
    });
  },
  beats: {
    "lin-in": {cam: look(-2, 8, 0, 0.0, -0.08, 38, {oy: -0.18, pd: 0.49, ptx: 2.5, poy: -0.1, creep: {dist: "-=3"}}), show: [], focus: 40},
    "lin-engine": {cam: look(3.6, 8.2, 0, -0.12, -0.05, 34, {oy: -0.15, pd: 0.53, ptx: 3.5, poy: -0.12, creep: {dist: "-=2"}}), show: [], focus: 34},
    "lin-said": {cam: look(1.6, 7.6, -4, 0.0, -0.02, 19, {oy: -0.17, pd: 0.53, poy: -0.09}), show: ["receipt"], at: {receipt: 0.5}, focus: 19},
    "lin-inventory": {cam: look(36, 6.6, 0, -0.22, -0.06, 32, {oy: -0.12, pd: 0.38, poy: -0.08, creep: {dist: "-=1.5"}}), show: ["cabinet"], at: {cabinet: 0.4}, focus: 30},
    "lin-export": {cam: look(3.4, 7.8, -4, 0.0, -0.02, 22, {oy: -0.17, pd: 0.6, ptx: 0, poy: -0.07, creep: {dist: "-=1"}}), show: ["receipt", "memory"], at: {receipt: 0.3, memory: 0.9}, focus: 22}
  },
  state(id, d){
    const P = SCN.LINE.P, rc = P.receipt, mem = P.memory;
    rc.e.classList.toggle("print", id === "lin-said" || id === "lin-export");
    const rq = id === "lin-export" ? (PORT() ? {x: 0, y: 13.0, z: -4.4, yaw: 0} : {x: -2.4, y: 8.6, z: -5.2, yaw: 0.1}) : {x: 1.6, y: 8.4, z: -4, yaw: -0.04};
    if (PORT() && id === "lin-export") Object.assign(mem, {x: 0, y: 2.2, z: -2, yaw: 0}); else Object.assign(mem, {x: 9.6, y: 8.0, z: -2, yaw: -0.14});
    G.killTweensOf(rc, "x,y,z,yaw"); if (d) G.to(rc, Object.assign({duration: 1.4, ease: "power3.inOut"}, rq)); else Object.assign(rc, rq);
    G.killTweensOf(LN9.drw); G.killTweensOf(LN9.cards);
    if (id === "lin-inventory"){
      for (let k = 0; k < 3; k++){ LN9.drw[k] = 0; LN9.cards[k] = 0; }
      if (d) for (let k = 0; k < 3; k++){ const t0 = 1.6 + k * 1.5; G.to(LN9.drw, {[k]: 1, duration: 0.6, delay: t0, ease: "power2.out"}); G.to(LN9.cards, {[k]: 1, duration: 0.5, delay: t0 + 0.5, ease: "power2.in", onComplete: () => sfx("tick", 0.6)}); G.to(LN9.drw, {[k]: 0.32, duration: 0.5, delay: t0 + 1.15, ease: "power2.in"}); }
      else for (let k = 0; k < 3; k++){ LN9.cards[k] = 1; LN9.drw[k] = 0.32; }
    }
  },
  update(T, dt, id){
    LN9.t += dt;
    for (let k = 0; k < 3; k++){ LN9.flash[k] = Math.max(0, LN9.flash[k] - dt * 2.2); W.lmod[k].em = 0.15 + 0.7 * LN9.flash[k]; }
    // the drawers slide out toward the camera, and a card drops into each
    W.drw.forEach((q, k) => {
      const dz = -2.6 * ease3(LN9.drw[k]), x0 = 32.2, x1 = 39.8, y = q.y;
      setPts(q.fr, Q(x0, y, x1, y + 3.4, -0.05 + dz)); setPts(q.lb, Q(35.0, y + 2.1, 37.0, y + 2.9, -0.08 + dz)); setPts(q.hd, Q(35.4, y + 1.0, 36.6, y + 1.4, -0.08 + dz));
      setPts(q.sd, QXZ(x0, -0.05 + dz, x1, -0.05, y + 3.4));
      const c = LN9.cards[k], cy = lerp(y + 9, y + 2.2, ease3(c)); setPts(q.cd, Q(35.0, cy, 37.0, cy + 2.4, dz * 0.5 - 0.06)); q.cd.hide = c < 0.02;
    });
    const P = SCN.LINE.P;
    if (busy) return;
    if (id === "lin-engine"){ tag(LMOD[0].x, LMOD[0].y, -0.2, "SOMETHING CHEAP TO TRIAGE", {s: 1, dy: 1.0, dx: PORT() ? -3.5 : 0, bg: K.cyan}); tag(LMOD[2].x, LMOD[2].y + LMOD[2].h, -0.2, "FRONTIER-GRADE FOR THE HARD PART", {s: 1, dy: -0.8, dx: PORT() ? -5.5 : 0}); tag(ENG[0], ENG[1] - 3.4, 0, "TURN-TAKING AND INTERRUPTIONS", {s: 1, dy: 1.0, dx: PORT() ? 2.4 : 0, bg: K.lilac}); }
    if (id === "lin-inventory" && P.cabinet.on > 0.9) tag(36, 12.8, -0.2, "THE MODEL INVENTORY", {s: 1, dy: -0.8, big: true});
    if (id === "lin-export" && P.memory.on > 0.9) tag(PORT() ? 0 : 9.6, PORT() ? 5.3 : 11.1, -2.2, "SHIP THAT BEFORE MEMORY", {s: 1, dy: PORT() ? -0.35 : -0.7, big: true});
  },
  puck(id){ return id === "lin-in" || id === "lin-engine" ? [PHONE[0], PHONE[1] + 3.6, -0.3] : null; }
});

/* ── 10 · What I'm taking away: six cards laid in front of a risk committee, raised one at a time ── */
const TICON = [
  '<path d="M12 50L40 32L68 50Z"/><path d="M18 54v30M31 54v30M49 54v30M62 54v30M12 88h56"/><text x="86" y="74" class="eq">=</text><rect x="112" y="30" width="30" height="58" rx="6"/><path d="M122 80h10"/><text x="152" y="74" class="eq">=</text><path class="ac" d="M176 46v28M186 38v44M196 50v20"/>',
  '<path class="ac" d="M20 50v24M32 38v48M44 46v32M56 30v64M68 44v36"/><text x="84" y="76" class="eq">≠</text><circle cx="138" cy="62" r="16"/><path d="M154 62h36M178 62v14M188 62v10"/>',
  '<rect x="16" y="52" width="168" height="18" rx="9"/><rect class="fl" x="16" y="52" width="104" height="18" rx="9"/><path class="ac" d="M136 34v54"/><circle cx="120" cy="61" r="12"/>',
  '<rect x="24" y="24" width="152" height="80" rx="6"/><path d="M24 46h152M24 66h152M24 86h152"/><circle class="c1" cx="40" cy="56" r="6"/><circle class="c2" cx="40" cy="76" r="6"/><circle class="c3" cx="40" cy="96" r="6"/><path d="M56 56h60M56 76h80M56 96h44"/>',
  '<path d="M30 48h140v54H30z"/><path d="M24 36h152v12H24z"/><path class="ac" d="M84 66h32"/><path d="M58 36v-10h30v10M112 36v-12h30v12"/>',
  '<circle cx="100" cy="62" r="38"/><path class="ac" d="M138 62a38 38 0 0 1-6 21"/><path d="M128 78l6 8 8-8"/><text x="100" y="70" class="eq sm" text-anchor="middle">360</text>'
];
const TKC = ["#5d76ff", "#2cc6e4", "#ff6748", "#ffbd2e", "#d7dcfb", "#ff6fae"];
const TKX = k => (k - 2.5) * 7.6;
function takePose(mode, k){
  const j = rnd(k * 9 + 2) - 0.5;
  if (mode === "up") return PORT() ? {x: TKX(k), y: 9.6, z: -2.6, pitch: 0, roll: j * 0.03} : {x: TKX(k), y: 9.0, z: -2.6, pitch: 0, roll: j * 0.03};
  if (mode === "half") return PORT() ? {x: (k % 3 - 1) * 6.9, y: k < 3 ? 13.4 : 5.0, z: -4.4, pitch: 0, roll: j * 0.05} : {x: TKX(k), y: 4.9, z: -0.6, pitch: 0.75, roll: j * 0.05};
  return {x: TKX(k), y: 3.5, z: -0.2, pitch: 1.42, roll: j * 0.08};
}
scene("TAKE", {
  look: {bg: [14, 12, 22], haze: [40, 32, 48], fogNear: 40, fogFar: 150, fogMax: 0.55, glow: 0.95},
  build(P){
    const rm = sg("room", {anim: "none", keep: true, on: 1});
    poly(rm, QXZ(-80, -50, 80, 40, 0), [30, 24, 40], {lay: -4, pl: -1, fog: 0.4, ht: {c: [54, 44, 70], s: 0.9, g: [0, 0, 0, 0, 0, 30], mode: "rad", r: [0.8, 0.1], a: 0.7, cap: 2400, max: 18}});
    poly(rm, Q(-80, 0, 80, 40, 22), [20, 16, 30], {lay: -3, pl: -1, fog: 0.5});
    // the table
    poly(rm, QXZ(-25, -3.8, 25, 4.2, 3.2), [92, 52, 40], {pl: 0.4, ht: {c: [130, 76, 54], s: 0.6, g: [0, 3.2, 0, 25, 3.2, 0], mode: "rad", r: [0.6, 0.1], a: 0.6, cap: 1600, max: 14}});
    poly(rm, Q(-25, 2.6, 25, 3.2, -3.8), K.wood3, {pl: 0.4, ln: INKL});
    [-23, 23].forEach(x => poly(rm, Q(x - 0.5, 0, x + 0.5, 2.6, -3.2), K.ink1, {pl: 0.3}));
    // the committee: empty chairs on the far side, lamps hung over the table
    for (let k = 0; k < 7; k++){ const x = (k - 3) * 7.2; poly(rm, rrect(x - 1.8, 2.2, x + 1.8, 8.6, 0.8, 6.4), [36, 30, 52], {pl: 0.3, ln: INK1}); poly(rm, Q(x - 1.6, 4.2, x + 1.6, 4.6, 6.38), [60, 50, 84], {pl: -1, bias: -0.3}); }
    W.tspot = [];
    for (let k = 0; k < 6; k++){ const x = TKX(k); poly(rm, Q(x - 0.05, 14, x + 0.05, 30, 0), K.ink2, {pl: -1}); poly(rm, [[x - 1.2, 14, 0], [x + 1.2, 14, 0], [x + 0.6, 15, 0], [x - 0.6, 15, 0]], K.gold, {pl: 0.4, em: 0.4}); W.tspot.push(poly(rm, ell(x, 0, 3.4, 2.6, 0, 22).map(p => [p[0], 3.22, p[1] - 0.4]), [255, 224, 160], {pl: -1, a: 0, em: 0.6, noocc: true})); }
    W.tk = TAKE.map((t, k) => sheet(Object.assign({zone: "TAKE", cls: "card take", w: 6.4, h: 8.0, pw: 400, keep: true, on: 1, inYaw: 0, inY: 0, inRoll: 0, yaw: 0,
      html: '<div class="no" style="--tc:' + TKC[k] + '">' + p2(k + 1) + '</div><svg viewBox="0 0 200 120" aria-hidden="true">' + TICON[k] + '</svg><h5>' + t[0] + "</h5>"}, takePose("flat", k))));
  },
  beats: Object.assign({
    "take-in": {cam: look(0, 3.4, 0, 0.0, -0.5, 46, {oy: -0.14, pd: 0.45, poy: -0.12, creep: {dist: "-=3"}}), show: [], focus: 46},
    "take-six": {cam: look(0, 5.4, -1, 0.0, -0.28, 38, {oy: -0.16, pd: 0.6, poy: -0.05, creep: {dist: "-=2"}}), show: [], focus: 38}},
    ...TAKE.map((t, k) => ({["take-" + (k + 1)]: {cam: look(TKX(k), 8.2, -2.6, 0.0, -0.04, 22, {oy: -0.145, pd: 0.34, poy: -0.02, creep: {dist: "-=0.8"}}), show: [], focus: 22}}))),
  state(id, d){
    const b = BEATS[BI[id]], act = b.take != null ? b.take : -1;
    W.tk.forEach((s, k) => {
      const q = takePose(act === k ? "up" : id === "take-six" ? "half" : "flat", k);
      G.killTweensOf(s, "x,y,z,pitch,roll");
      if (d) G.to(s, Object.assign({duration: act === k ? 1.3 : 1.0, delay: act === k ? 0.5 : (id === "take-six" ? k * 0.12 : 0), ease: act === k ? "back.out(1.2)" : "power3.inOut"}, q)); else Object.assign(s, q);
      G.killTweensOf(W.tspot[k]); const a = act === k ? 0.3 : 0; if (d) G.to(W.tspot[k], {a, duration: 0.8, delay: act === k ? 0.8 : 0}); else W.tspot[k].a = a;
    });
    if (d && act >= 0) sfx("snap", 0.55, 0.5);
  },
  update(T){ W.tk.forEach((s, k) => { s.dy = s.pitch < 0.1 ? 0.08 * Math.sin(T * 1.1 + k) : 0; }); },
  puck(id){ return id === "take-in" ? [0, 3.4, 1.2] : null; }
});

/* ── ∞ · Two voices, found: two mics on a dark stage, two ribbons of voice ── */
const RB = {l: [0.12, 0.12], m: 0, aud: 0, mir: 0, ring: 0, t: 0};
const MICX = [-6.2, 6.2], RBC = [K.gold, K.cyan];
// a ribbon of voice rising from a mic: s runs 0..1 along it. The forged copy is the same ribbon, printed off-register beside it
const RBH = 11, FORGE = 4.2;
const ribPt = (j, s, fg) => { const dir = j ? 1 : -1, m = RB.m; let x = MICX[j] + dir * Math.sin(s * 2.0) * 4.5 * s, y = 6.4 + s * RBH, z = 0.5 + s * 4; x = lerp(x, lerp(MICX[j], 0, s), m * s); if (fg){ x += dir * FORGE * s * 1.15; y -= 0.9 * s; z += 1.2; } return [x, y, z]; };
function drawRibbons(){
  const P = SCN.ENC.P; if (P.mics.on < 0.01) return;
  ctx.save();
  // millions of other people: the back wall fills with lights, outward from where the two voices meet
  const lit = RB.aud;
  if (lit > 0.001) for (let r = 0; r < 13; r++) for (let c = 0; c < 41; c++){
    const x = (c - 20) * 2.0 + (r % 2) * 1.0, y = 1.4 + r * 2.0, d = Math.hypot(x, y - 15) / 40, k = rnd(r * 53 + c * 7);
    const on = clamp((lit * 1.25 - d - k * 0.18) * 5, 0, 1); if (on <= 0) continue;
    const q = proj(x, y, 15.2); if (!q) continue;
    ctx.globalAlpha = on * (0.55 + 0.45 * Math.sin(RB.t * 1.7 + k * 9) ** 2); ctx.fillStyle = k > 0.55 ? "rgb(255,214,120)" : k > 0.2 ? "rgb(170,236,250)" : "rgb(255,150,190)";
    ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(1.1, 0.2 * CB.F / q[2]), 0, TAU); ctx.fill();
  }
  const pass = (fg, a) => {
    for (let j = 0; j < 2; j++){
      const L = RB.l[j]; if (L < 0.01) continue;
      const n = 40, left = [], right = [], col = fg ? [255, 111, 120] : RBC[j];
      for (let i = 0; i <= n; i++){
        const s = i / n * L, p = ribPt(j, s, fg), q = proj(p[0], p[1], p[2]); if (!q) continue;
        const w = (0.18 + 0.9 * s) * (0.8 + 0.5 * VX.e) * CB.F / q[2], wob = Math.sin(RB.t * 3 + s * 12 + j * 2 + (fg ? 1.3 : 0)) * w * 0.35;
        left.push([q[0] - w + wob, q[1]]); right.push([q[0] + w + wob, q[1]]);
      }
      if (left.length < 2) continue;
      const path = () => { ctx.beginPath(); left.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]); ctx.closePath(); };
      ctx.globalAlpha = a * P.mics.on;
      if (fg){
        // the copy: no fill of its own, just hatching and a dashed edge, like a counterfeit plate
        path(); ctx.save(); ctx.clip(); ctx.strokeStyle = rgbs(col); ctx.lineWidth = 2.2 * R.u;
        const bx = Math.min(...left.map(p => p[0])) - 60, ex = Math.max(...right.map(p => p[0])) + 60, by = Math.min(...left.map(p => p[1])) - 10, ey = Math.max(...left.map(p => p[1])) + 10;
        ctx.beginPath(); for (let x = bx - (ey - by); x < ex; x += 7 * R.u){ ctx.moveTo(x, ey); ctx.lineTo(x + (ey - by), by); } ctx.stroke(); ctx.restore();
        path(); ctx.setLineDash([7 * R.u, 5 * R.u]); ctx.strokeStyle = rgbs(col); ctx.lineWidth = 2 * R.u; ctx.stroke(); ctx.setLineDash([]);
        continue;
      }
      ctx.fillStyle = rgbs(col); path(); ctx.fill();
      ctx.strokeStyle = "rgba(11,13,28,.7)"; ctx.lineWidth = 1.4 * R.u; ctx.stroke();
      ctx.globalAlpha = a * P.mics.on * 0.8; ctx.strokeStyle = rgbs(mixc(col, [255, 255, 255], 0.55)); ctx.lineWidth = 1.2 * R.u; ctx.beginPath(); left.forEach((p, i) => { const m = [(p[0] + right[i][0]) / 2, (p[1] + right[i][1]) / 2]; i ? ctx.lineTo(m[0], m[1]) : ctx.moveTo(m[0], m[1]); }); ctx.stroke();
    }
  };
  if (RB.mir > 0.01) pass(true, 0.9 * RB.mir);
  pass(false, 1);
  ctx.restore();
}
// the program's four tickets: a 2 x 2 board on a wide screen, a column on a phone
const ticketPose = k => PORT() ? {x: 0, y: 16.2 - k * 4.1} : {x: k % 2 ? 4.6 : -4.6, y: k < 2 ? 13.8 : 9.4};
scene("ENC", {
  look: {bg: [18, 8, 20], haze: [56, 22, 44], fogNear: 40, fogFar: 160, fogMax: 0.5, glow: 1},
  build(P){
    const st = sg("stage", {anim: "none", keep: true, on: 1});
    poly(st, QXZ(-60, -40, 60, 30, -2.4), [26, 12, 26], {lay: -4, pl: -1, fog: 0.4});
    poly(st, QXZ(-24, -3, 24, 14, 0), [70, 30, 46], {lay: -3, pl: -1, ht: {c: [110, 50, 70], s: 0.8, g: [0, 0, 4, 20, 0, 4], mode: "rad", r: [0.8, 0.1], a: 0.7, cap: 1800, max: 16}});
    poly(st, Q(-24, -2.4, 24, 0, -3), [44, 18, 34], {pl: 0.4, ln: INKL});
    poly(st, Q(-60, -3, 60, 40, 16), [22, 10, 26], {lay: -3, pl: -1, fog: 0.5});
    for (let k = 0; k < 9; k++){ const x = -32 + k * 8; poly(st, Q(x - 2.6, 0, x + 2.6, 34, 15.8), [36, 14, 34], {lay: -2, pl: -1, fog: 0.5, ht: {c: [70, 26, 56], s: 0.6, g: [x - 2.6, 0, 15.8, x + 2.6, 0, 15.8], r: [0.9, 0.2], a: 0.7, ang: 0, cap: 600, max: 12}}); }
    const mics = sg("mics", {anim: "none", keep: true, on: 1});
    mics.extra = list => { const p = proj(0, 10, 2); if (p) custom(list, p[2] - 4, 1, drawRibbons); };
    MICX.forEach((x, j) => {
      poly(mics, [[x - 2.6, 0.02, -1.6], [x + 2.6, 0.02, -1.6], [x + 4.6, 0.02, 4], [x - 4.6, 0.02, 4]], [255, 226, 170], {pl: -1, a: 0.12, em: 0.5, noocc: true});
      poly(mics, ell(x, 0, 1.3, 0.5, 0.4, 16).map(p => [p[0], 0.05, p[1] + 0.4]), K.ink0, {pl: 0.3});
      poly(mics, Q(x - 0.12, 0, x + 0.12, 5.4, 0.4), [180, 176, 196], {pl: 0.4});
      poly(mics, bar(x, 5.4, x + (j ? -0.5 : 0.5), 6.2, 0.2, 0.4), [180, 176, 196], {pl: 0.4});
      poly(mics, rrect(x - 0.42 + (j ? -0.5 : 0.5), 6.0, x + 0.42 + (j ? -0.5 : 0.5), 7.4, 0.4, 0.3), K.ink1, {pl: 0.5, ln: INK1});
    });
    // where each voice came from: old recordings, and an AAC device
    const og = sg("origins", {anim: "rise", stag: 0.6});
    poly(og, Q(-16.6, 0, -11.4, 2.2, -0.5), K.wood2, {pl: 0.4, ln: INKL});
    poly(og, circ(-14.6, 5.0, -0.6, 2.8, 2.8, 32, "xy"), K.ink0, {pl: 0.5, d: 0.1}); poly(og, circ(-14.6, 5.0, -0.65, 1.0, 1.0, 18, "xy"), K.coral, {pl: -1, bias: -0.3, d: 0.1});
    for (let r = 1.4; r < 2.7; r += 0.4) poly(og, arcb(-14.6, 5.0, r, r + 0.06, 0, TAU, -0.66, 32), [70, 60, 90], {pl: -1, bias: -0.4, d: 0.1});
    poly(og, rrect(-14.2, 2.2, -10.6, 4.6, 0.25, -0.9), [214, 208, 190], {pl: 0.5, ln: INKL, d: 0.3}); poly(og, Q(-13.8, 3.0, -11.0, 4.2, -0.95), K.ink2, {pl: -1, bias: -0.4, d: 0.3});
    [-13.1, -11.7].forEach(x => poly(og, circ(x, 3.6, -0.98, 0.38, 0.38, 12, "xy"), [214, 208, 190], {pl: -1, bias: -0.6, d: 0.3}));
    poly(og, Q(13.6, 0, 14.2, 3.6, 0), K.ink3, {pl: 0.4, d: 0.4});
    poly(og, rrect(11.0, 3.4, 16.8, 8.0, 0.4, -0.1), K.ink1, {pl: 0.5, ln: INKL, d: 0.5});
    const sym = [K.coral, K.gold, K.cyan, K.lilac, [255, 111, 174], K.blue];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) poly(og, rrect(11.5 + c * 1.32, 3.9 + r * 1.32, 12.6 + c * 1.32, 5.0 + r * 1.32, 0.18, -0.15), sym[(r * 4 + c) % 6], {pl: -1, bias: -0.5, d: 0.6 + (r * 4 + c) * 0.03, em: 0.2});
    ssh("impact", {src: "impact", alt: "Gabi Leibowitz, Greg Kellner and Abdi Omar on stage for the ElevenLabs Impact Program, with music stands and instruments set up behind them", cap: "The Impact Program session, 4:00 PM", w: 9.6, pw: 480, x: 0, y: 13.6, z: 6, roll: -0.02});
    hitSheet(ssh("video", {cls: "card vlink", w: 7.6, h: 5.0, pw: 460, x: 16.2, y: 14.4, z: 2, yaw: -0.2, roll: 0.02, inYaw: -0.8,
      html: '<span class="kk">Video · not from the summit</span><h5>Abdi Omar’s story</h5><p>Not from the summit, but it fills in the story the stage didn’t have time for.</p><a href="https://www.youtube.com/watch?v=GglOMy4tuEc" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>'}));
    [["Free, lifetime voice restoration", "for people with permanent voice loss"], ["Free ElevenMusic for songwriters", "through Songwriters of North America"], ["The Wounded Warrior Project", "a partnership"], ["NYU Langone’s Rusk Rehabilitation", "a path for patients"]].forEach((t, k) => {
      ssh("tk" + k, Object.assign({cls: "ticket t" + k, w: 7.6, h: 3.6, pw: 480, z: -1 - k * 0.1, roll: (k % 2 ? 1 : -1) * 0.03, inYaw: k % 2 ? -0.8 : 0.8,
        html: '<span>' + p2(k + 1) + '</span><b>' + t[0] + '</b><i>' + t[1] + "</i>"}, ticketPose(k)));
    });
    const rg = sg("ring", {anim: "pop"});
    W.encRing = poly(rg, arcb(0, 11.6, 9.6, 10.2, 0, TAU, 1, 72), K.gold, {pl: 0.4, em: 0.7});
    for (let k = 0; k < 12; k++){ const a = k / 12 * TAU; poly(rg, circ(Math.cos(a) * 9.9, 11.6 + Math.sin(a) * 9.9, 0.95, 0.5, 0.5, 10, "xy"), K.gold, {pl: 0.4, em: 0.9, d: k * 0.04}); }
  },
  beats: {
    "enc-in": {cam: look(0, 5, 0, 0.0, -0.06, 26, {oy: -0.2, pd: 0.72, poy: -0.14, creep: {dist: "-=3"}}), show: [], focus: 34},
    "enc-stage": {cam: look(0, 10.4, 2, 0.0, -0.02, 30, {oy: -0.16, pd: 0.7, poy: -0.1, creep: {dist: "-=2"}}), show: ["impact"], at: {impact: 0.6}, focus: 30},
    "enc-voices": {cam: look(0, 9.4, 0, 0.0, -0.06, 34, {oy: -0.14, pd: 0.82, poy: -0.08, creep: {dist: "-=2"}}), show: ["origins", "video"], at: {origins: 0.4, video: 2.4}, focus: 34},
    "enc-quote": {cam: look(0, 10, 2, 0.0, -0.04, 42, {oy: -0.16, pd: 0.72, poy: -0.1, creep: {dist: "-=2"}}), show: ["video"], focus: 42},
    "enc-program": {cam: look(0, 11.4, -1, 0.0, -0.02, 24, {oy: -0.16, pd: 0.66, poy: -0.13, creep: {dist: "-=1"}}), show: ["tk0", "tk1", "tk2", "tk3"], at: {tk0: 0.5, tk1: 0.8, tk2: 1.1, tk3: 1.4}, focus: 24},
    "enc-forge": {cam: look(0, 10, 0, 0.0, -0.03, 38, {oy: -0.16, pd: 0.72, poy: -0.1, creep: {dist: "-=2"}}), show: [], focus: 40},
    "enc-good": {cam: look(0, 12, 0, 0.0, -0.02, 44, {oy: -0.16, pd: 0.66, poy: -0.1, creep: {dist: "-=2"}}), show: ["ring"], at: {ring: 0.8}, focus: 42}
  },
  state(id, d){
    const L = {"enc-in": [0.12, 0.12], "enc-stage": [0.45, 0.45], "enc-voices": [1, 1], "enc-quote": [1, 1], "enc-program": [0.6, 0.6], "enc-forge": [1, 1], "enc-good": [1, 1]}[id];
    for (let k = 0; k < 4; k++) Object.assign(SCN.ENC.P["tk" + k], ticketPose(k));
    const v = {m: id === "enc-quote" || id === "enc-good" ? 1 : 0, aud: id === "enc-quote" ? 1 : id === "enc-good" ? 0.5 : 0, mir: id === "enc-forge" ? 1 : 0};
    G.killTweensOf(RB); G.killTweensOf(RB.l);
    if (!d){ RB.l[0] = L[0]; RB.l[1] = L[1]; Object.assign(RB, v); return; }
    if (id === "enc-voices"){ RB.l[1] = Math.min(RB.l[1], 0.02); G.to(RB.l, {0: 1, duration: 2.6, delay: 0.8, ease: "power2.inOut"}); G.to(RB.l, {1: 1, duration: 3.4, delay: 4.2, ease: "power2.out"}); }
    else G.to(RB.l, {0: L[0], 1: L[1], duration: 2.2, delay: 0.4, ease: "power2.inOut"});
    G.to(RB, Object.assign({duration: id === "enc-quote" ? 5 : 2, delay: 0.6, ease: "power1.inOut"}, v));
  },
  update(T, dt, id){
    RB.t += dt;
    const P = SCN.ENC.P;
    if (busy) return;
    if (id === "enc-voices" && P.origins.on > 0.9){ if (PORT()) tag(-13.8, 0.4, -0.6, "REBUILT FROM OLD RECORDINGS", {s: 1, dy: 1.0, dx: 3.2}); else tag(-14.6, 8.0, -0.6, "REBUILT FROM OLD RECORDINGS", {s: 1, dy: -0.8}); tag(13.9, 8.0, -0.1, "AAC, FOR MORE THAN 18 YEARS", {s: 1, dy: -0.8, dx: PORT() ? -3.0 : 0, bg: K.cyan}); }
    if (id === "enc-forge" && RB.mir > 0.9){ const f = ribPt(1, 1, false), g = ribPt(0, 1, true); tag(f[0], f[1] + 0.6, f[2], "FOUND", {s: 1, dy: -0.6, big: true}); tag(g[0], g[1] + 0.6, g[2], "FORGEABLE", {s: 1, dy: -0.6, bg: [255, 111, 120], big: true}); }
    if (id === "enc-good" && P.ring.on > 0.9) tag(7.0, 18.6, 1, "GET THE CONTROLS RIGHT", {s: 1, dy: -0.6, big: true});
  },
  puck(id){ return id === "enc-in" ? [MICX[0] + 0.5, 6.7, 0.1] : null; }
});

/* ── liner notes: the back of the sleeve, pinned on the comic page as the ribbons come home ── */
const LINER = {
  notes: [
    ["From the room.", "The venue, the live keynote demos, the partner booths (Bancolombia's included) and the scaling panel come from my own notes, and the photos come from me and the people I was with. ElevenLabs' public recaps don't describe those moments. Facts about the hall come from coverage of its 2022 reopening."],
    ["Billed, then absent.", "NVIDIA's Jensen Huang withdrew from the program days before the summit. NVIDIA still announced an expanded partnership that day and sent Kari Briski to talk sovereignty at scale."],
    ["On the numbers.", "Figures are as ElevenLabs and the press reported them. Scribe v3's error reduction is 27% in ElevenLabs' own evaluation and about 25% in The Decoder. Status stickers reflect what was public on November 16, 2026."],
    ["On the quotes.", "Quotes are from ElevenLabs' summit announcement and keynote coverage, and from Customers Bank's public statements about its rollout. Everything in the first person is my own read."],
    ["On the narration.", "Press play to hear the whole album read aloud, recorded with ElevenLabs' Eleven v4 model. Pick your narrator in the player. Fitting, for a recap of a company betting that voice is the interface."]
  ],
  src: [
    ["ElevenLabs", [["Summit NYC: The Interaction Layer for AI", "https://elevenlabs.io/blog/nyc-summit"], ["How Yahoo, Westgate and KPN use ElevenLabs voice agents", "https://elevenlabs.io/blog/enterprise-nyc-summit"], ["Free voice restoration for veterans and artists", "https://elevenlabs.io/blog/impact-nyc-summit"], ["ElevenLabs and NVIDIA expand voice agents for enterprise", "https://elevenlabs.io/blog/nvidia"], ["AI agents for banking: Customers Bank", "https://elevenlabs.io/blog/customers-bank-partnership"], ["Summit agenda", "https://elevenlabs.io/summit/new-york"]]],
    ["Press", [["TechCrunch on ElevenAI", "https://techcrunch.com/2026/11/13/elevenlabs-new-app-combines-meeting-note-taking-and-dictation-for-teams/"], ["Digital Trends", "https://www.digitaltrends.com/computing/elevenlabs-is-coming-for-your-meeting-notes-dictation-app-and-maybe-your-productivity-routine/"], ["The Next Web", "https://thenextweb.com/news/elevenlabs-summit-nyc-elevenai-custom-models-partner-program"], ["Unite.AI", "https://www.unite.ai/elevenlabs-unveils-model-customization-elevenai-and-partner-program/"], ["Mumbrella", "https://mumbrella.com.au/elevenlabs-launches-13-new-products-and-upgrades-944467"], ["CXO Digitalpulse (keynote quotes)", "https://www.cxodigitalpulse.com/elevenlabs-builds-out-the-interaction-layer-for-ai-with-major-new-model-and-agent-upgrades/"], ["The Decoder on Scribe v3 Live", "https://the-decoder.com/elevenlabs-scribe-v3-live-uses-conversational-context-to-stop-voice-agents-from-cutting-off-callers-mid-sentence/"], ["Techzine: ElevenLabs wants to claim the interaction layer", "https://www.techzine.eu/blogs/applications/144778/elevenlabs-wants-to-claim-the-interaction-layer/"], ["Sifted on Jensen Huang's withdrawal", "https://sifted.eu/articles/jensen-huang-pulls-out-of-elevenlabs-summit-amid-controversy/"], ["OpenAI on disproving the unit distance conjecture", "https://openai.com/index/model-disproves-discrete-geometry-conjecture/"], ["Scientific American", "https://www.scientificamerican.com/article/ai-just-solved-an-80-year-old-erdos-problem-and-mathematicians-are-amazed/"], ["DEV Community: ElevenLabs is now infrastructure", "https://dev.to/paullovelace/elevenlabs-is-now-infrastructure-custom-models-elevenai-partners-3c04"]]],
    ["The hall", [["CBS News on the $550 million reopening", "https://www.cbsnews.com/newyork/news/david-geffen-hall-lincoln-center-reopens-550-million-renovation-new-york-philharmonic/"], ["Dezeen on the renovation and its sound-wave panels", "https://www.dezeen.com/2022/11/01/new-york-philharmonics-david-geffen-hall-renovation/"]]],
    ["Hidden track", [["Abdi Omar's story (YouTube)", "https://www.youtube.com/watch?v=GglOMy4tuEc"]]],
    ["From the room", [["Borys Musielak on the opening keynote", "https://x.com/michuk/status/2120539838998814793"], ["ElevenLabs on the finance panel lineup", "https://x.com/ElevenLabs/status/2113616436170240103"]]]
  ]
};
// the full notes and sources live in the player drawer, where they scroll and every link works
function fillLiner(){
  const box = $("#dliner"); if (!box) return;
  box.appendChild(el("p", "lt", "Recorded live at David Geffen Hall"));
  box.appendChild(el("p", "ls", "Written by Carson Boykin after the ElevenLabs Summit at Lincoln Center on November 11, 2026."));
  LINER.notes.forEach(n => { const p = el("p"); p.appendChild(el("b", "", n[0])); p.appendChild(document.createTextNode(" " + n[1])); box.appendChild(p); });
  LINER.src.forEach(g => {
    box.appendChild(el("h5", "", g[0]));
    const ul = el("ul"); g[1].forEach(s => { const li = el("li"), a = el("a", "", s[0]); a.href = s[1]; a.target = "_blank"; a.rel = "noopener noreferrer"; li.appendChild(a); ul.appendChild(li); }); box.appendChild(ul);
  });
}
const LN = {};
// desktop: sleeve on the left, the two prints pinned to the right. Phone: prints on top, sleeve below
function linerPose(){
  if (!LN.sleeve) return;
  const ph = PORT(), sc = ph ? 6.4 / LN.crew1.w0 : 1;
  [LN.crew1, LN.crew2].forEach(p => { p.w = p.w0 * sc; p.h = p.h0 * sc; });
  Object.assign(LN.sleeve, ph ? {x: 0, y: 6.0} : {x: -9.6, y: 8.4});
  Object.assign(LN.crew1, ph ? {x: -3.5, y: 15.4, roll: -0.04} : {x: 4.6, y: 12.6, roll: 0.035});
  Object.assign(LN.crew2, ph ? {x: 3.6, y: 14.8, roll: 0.035} : {x: 12.4, y: 9.4, roll: -0.03});
}
function buildLiner(){
  let tl = ""; TL.forEach(t => { tl += "<li><span>" + t.no + "</span>" + t.name + "</li>"; });
  LN.sleeve = hitSheet(sheet({zone: "CMP", cls: "sleeve", w: 13.6, h: 13.6, pw: 760, x: -9.6, y: 8.4, z: ZC - 2, roll: -0.015, inYaw: 0.7,
    html: '<div class="top"><b>Voice Is the OS</b><span>EL · 11.11 · NYC</span></div><ol>' + tl + '</ol><div class="foot"><span>Recorded live at David Geffen Hall</span><button type="button" class="open">Read the liner notes</button></div>'}));
  LN.sleeve.e.querySelector(".open").addEventListener("click", e => { e.stopPropagation(); const d = $("#drawer"); d.classList.add("open"); const t = $("#dliner"); if (t) d.scrollTop = t.offsetTop - 60; });
  LN.crew1 = photo({zone: "CMP", src: "crew-backdrop", alt: "Carson Boykin and a colleague in front of the ElevenLabs Summit NYC backdrop", cap: "At the summit", w: 7.2, pw: 440, x: 4.6, y: 12.6, z: ZC - 2.4, roll: 0.035, inYaw: -0.7});
  LN.crew2 = photo({zone: "CMP", src: "crew-selfie", alt: "A group selfie of six attendees in the Geffen Hall lobby, with the ElevenLabs screen behind them", cap: "Between sessions", w: 7.2, pw: 440, x: 12.4, y: 9.4, z: ZC - 1.8, roll: -0.03, inYaw: -0.9});
  LN.crew1.w0 = LN.crew1.w; LN.crew1.h0 = LN.crew1.h; LN.crew2.w0 = LN.crew2.w; LN.crew2.h0 = LN.crew2.h;
  linerPose();
  fillLiner();
}
