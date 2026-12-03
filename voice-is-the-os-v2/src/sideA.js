/* ═════════ SIDE A · THE SHOW ═════════ */
// a thick line in the xy plane
const bar = (x0, y0, x1, y1, w, z) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[x0 + nx, y0 + ny, z], [x1 + nx, y1 + ny, z], [x1 - nx, y1 - ny, z], [x0 - nx, y0 - ny, z]]; };
// a printed rod between two world points, thick at the near end like a brush stroke
function rod(a, b, w, col, alpha){
  const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]); if (!p || !q) return;
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.strokeStyle = rgbs(col); ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1, w * CB.F * 2 / (p[2] + q[2])); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
}
// a camera that frames a point from a direction: target, yaw, pitch, distance
const look = (x, y, z, yaw, pitch, dist, o) => Object.assign({tx: x, ty: y, tz: z, yaw, pitch, dist, fov: 46, oy: -0.1}, o || {});

/* ── 02 · No safety net: a high wire over a full house, the net gone, and the walk goes clean ── */
const WK = {x: -26.3, ph: 0, pose: 0, load: 0, prev: -26.3};
const WX = 24.5, WY = 20.4;
const wireY = x => { const u = clamp(x / WX, -1, 1), dip = WK.load * 0.6 * Math.exp(-Math.pow((x - WK.x) / 5, 2)) * (1 - Math.pow(clamp(WK.x / WX, -1, 1), 2)); return WY - 0.5 * (1 - u * u) - dip; };
const WKX = {"live-in": -26.3, "live-fear": -19.5, "live-live": -9, "live-proof": 0, "live-words": 8, "live-quote": 4, "live-stage": 26.4};
// the audience: raked rows, front rows nearest the wire
const AUD = []; (function(){ for (let r = 0; r < 8; r++){ const z = -15 - r * 3.4, y = -9 + r * 1.7, span = 30 + r * 3.2; for (let x = -span; x <= span; x += 1.35) AUD.push({x: x + (r % 2) * 0.6 + (rnd(r * 99 + x) - 0.5) * 0.4, y: y + rnd(x * 3 + r) * 0.35, z, r, k: rnd(x * 7 + r * 13)}); } })();
const AUDR = {src: [21, -8, -9], t0: -99, on: 0};
function walkerPolys(g){
  g.legA = poly(g, Q(0, 0, 1, 1, 0), K.ink0, {pl: 0.5}); g.legB = poly(g, Q(0, 0, 1, 1, 0), K.ink0, {pl: 0.5});
  g.torso = poly(g, Q(0, 0, 1, 1, 0), K.ink0, {pl: 0.5}); g.armA = poly(g, Q(0, 0, 1, 1, 0), K.ink0, {pl: 0.5}); g.armB = poly(g, Q(0, 0, 1, 1, 0), K.ink0, {pl: 0.5});
  g.head = poly(g, circ(0.07, 2.02, 0, 0.21, 0.23, 14, "xy"), K.ink0, {pl: 0.5});
  g.rim = poly(g, Q(0, 0, 1, 1, 0.01), K.gold, {pl: -1, a: 0.9});
}
function walkerPose(g, ph, pose){
  if (pose < 0.5){ // walking, in profile
    const a = Math.sin(ph) * 0.34, b = -a, leg = (q, ang) => setPts(q, bar(0, 1.04, Math.sin(ang) * 1.04, 1.04 - Math.cos(ang) * 1.04, 0.2, 0));
    leg(g.legA, a); leg(g.legB, b);
    setPts(g.torso, [[-0.19, 1.0, 0], [0.19, 1.0, 0], [0.24, 1.78, 0], [-0.13, 1.78, 0]]);
    setPts(g.armA, bar(0.06, 1.72, 0.32, 1.38, 0.14, 0)); setPts(g.armB, bar(0.0, 1.72, 0.28, 1.4, 0.14, 0));
    setPts(g.rim, bar(0.22, 1.02, 0.27, 1.76, 0.05, -0.01));
  } else { // arrived: facing the house, arms up
    setPts(g.legA, bar(-0.12, 1.04, -0.42, 0, 0.21, 0)); setPts(g.legB, bar(0.12, 1.04, 0.42, 0, 0.21, 0));
    setPts(g.torso, [[-0.24, 1.0, 0], [0.24, 1.0, 0], [0.3, 1.8, 0], [-0.3, 1.8, 0]]);
    setPts(g.armA, bar(-0.26, 1.74, -0.72, 2.55, 0.15, 0)); setPts(g.armB, bar(0.26, 1.74, 0.72, 2.55, 0.15, 0));
    setPts(g.rim, bar(0.28, 1.02, 0.31, 1.78, 0.05, -0.01));
  }
}
scene("LIVE", {
  look: {bg: [16, 9, 24], haze: [44, 22, 46], fogNear: 40, fogFar: 170, fogMax: 0.55, glow: 1},
  build(P){
    // the back curtain, folds printed as vertical halftone, and the follow spot on it
    const crt = sg("curtain", {anim: "none", keep: true, on: 1});
    for (let k = 0; k < 14; k++){ const x0 = -84 + k * 12; poly(crt, Q(x0, -40, x0 + 12.4, 70, 34), k % 2 ? [40, 16, 40] : [52, 20, 50], {lay: -3, pl: -1, fog: 0.6, ht: {c: "dark", s: 0.8, g: [x0, 0, 34, x0 + 12, 0, 34], r: [0.9, 0.1], a: 0.6, ang: 0, cap: 900, max: 22}}); }
    const spot = sg("spot", {anim: "none", keep: true, on: 1});
    W.lspot = poly(spot, circ(0, 0, 0, 6.4, 6.4, 40, "xy"), [255, 176, 64], {lay: -2, pl: 0.6, em: 0.4, emk: 0.8, fog: 0.3, ht: {c: [255, 103, 72], s: 0.7, g: [0, 0, 0, 6.4, 0, 0], mode: "rad", r: [0, 1.1], a: 0.95, cap: 2400, max: 16}});
    // the follow spot sits on the curtain exactly behind the walker, wherever the camera is
    spot.update = () => {
      const wy = (Math.abs(WK.x) > WX ? WY : wireY(WK.x)) + 1.3, dz = 0 - CB.ez;
      if (dz > 2){ const t = (33.6 - CB.ez) / dz; spot.x = CB.ex + (WK.x - CB.ex) * t; spot.y = CB.ey + (wy - CB.ey) * t; }
      else { spot.x = WK.x; spot.y = wy; }
      spot.z = 33.6;
    };
    // the lighting truss
    const tr = sg("truss", {anim: "none", keep: true, on: 1});
    poly(tr, Q(-46, 37.6, 46, 38.4, 6), K.ink3, {pl: 0.3}); poly(tr, Q(-46, 36.2, 46, 36.6, 6), K.ink3, {pl: 0.3});
    for (let k = 0; k < 23; k++){ const x = -44 + k * 4; poly(tr, bar(x, 36.4, x + 2, 38, 0.18, 6.02), K.ink3, {pl: -1}); }
    W.lamps = [];
    for (let k = 0; k < 9; k++){ const x = -36 + k * 9; poly(tr, Q(x - 0.9, 34.6, x + 0.9, 36.4, 5.9), K.ink2, {pl: 0.3}); W.lamps.push(poly(tr, circ(x, 34.6, 5.85, 0.75, 0.42, 12, "xy"), K.gold, {em: 0.9, pl: 0.3})); }
    // two towers, two platforms, a ladder each
    const tw = sg("towers", {anim: "none", keep: true, on: 1});
    [-1, 1].forEach(s => {
      const x = s * 25.4;
      poly(tw, Q(x - 0.5, -40, x + 0.5, WY + 0.2, 0), K.ink3, {pl: 0.3, ht: {c: K.ink5, s: 0.5, g: [x, WY, 0, x, -20, 0], r: [0.7, 0], a: 0.7, cap: 400}});
      poly(tw, Q(s > 0 ? x - 1.2 : x - 4.2, WY - 0.6, s > 0 ? x + 4.2 : x + 1.2, WY, -0.05), K.ink4, {pl: 0.4});
      poly(tw, Q(s > 0 ? x - 1.2 : x - 4.2, WY - 0.05, s > 0 ? x + 4.2 : x + 1.2, WY + 0.12, -0.06), K.gold, {pl: -1, em: 0.3});
      for (let k = 0; k < 9; k++){ const y = WY - 3 - k * 4.2; poly(tw, bar(x - 1.6 * s, y, x + 0.2 * s, y - 4, 0.16, 0.02), K.ink4, {pl: -1}); }
    });
    // the wire itself: redrawn every frame so it dips under the walker
    const wire = sg("wire", {anim: "none", keep: true, on: 1});
    W.wire = poly(wire, Q(0, 0, 1, 1, 0), [236, 220, 200], {pl: 0.3, em: 0.25, emk: 0.6, lay: 0});
    wire.update = () => { const top = [], bot = []; for (let k = 0; k <= 40; k++){ const x = -WX + k / 40 * WX * 2, y = wireY(x); top.push([x, y + 0.045, 0]); bot.push([x, y - 0.045, 0]); } setPts(W.wire, top.concat(bot.reverse())); };
    // the walker: a flat cut-out, no face; the pole is a rod drawn through the hands
    const wk = sg("walker", {anim: "none", keep: true, on: 1, batch: true, bias: -4});
    walkerPolys(wk); walkerPose(wk, 0, 0); W.walker = wk;
    wk.update = (T, dt) => {
      const mv = WK.x - WK.prev; WK.prev = WK.x; WK.ph += Math.abs(mv) * 2.6;
      WK.load = clamp(1 - (Math.abs(WK.x) - WX + 0.5) / 1, 0, 1);
      wk.x = WK.x; wk.y = Math.abs(WK.x) > WX ? WY + 0.12 : wireY(WK.x) + 0.05; wk.z = -0.02;
      wk.roll = WK.pose > 0.5 ? 0 : 0.035 * Math.sin(T * 1.3) * (1 - Math.min(1, Math.abs(mv) * 30));
      walkerPose(wk, WK.ph, WK.pose);
    };
    wk.extra = list => { // the pole, across the body: bowed a little at the tips
      const r = wk.roll, cx = wk.x + (WK.pose > 0.5 ? 0 : 0.3), cy = wk.y + (WK.pose > 0.5 ? 2.6 : 1.4);
      const pz = proj(cx, cy, 0); if (!pz) return;
      custom(list, pz[2] - 0.2, 0, () => {
        if (WK.pose > 0.5){ rod([cx - 3.6, cy + 0.15, 0], [cx + 3.6, cy + 0.15, 0], 0.11, K.ink0); return; }
        const dy = Math.sin(r) * 4;
        rod([cx, cy - dy - 0.35, -4.2], [cx, cy, 0], 0.1, K.ink0); rod([cx, cy, 0], [cx, cy + dy - 0.35, 4.2], 0.1, K.ink0);
      });
    };
    // the net that isn't there: a dashed outline that falls away
    const net = sg("net", {anim: "drop", rise: -16, stag: 0.85, pitch: -0.55, y: 9});
    let n = 0;
    for (let zz = -3; zz <= 3; zz += 2) for (let x = -22; x < 22; x += 2.2){ poly(net, QXZ(x, zz - 0.09, x + 1.3, zz + 0.09, 0), K.coral, {pl: 0.4, d: rnd(n++ * 3.1), em: 0.2}); }
    for (let x = -22; x <= 22; x += 4.4) for (let zz = -3; zz < 3; zz += 2){ poly(net, QXZ(x - 0.09, zz + 0.3, x + 0.09, zz + 1.5, 0), K.coral, {pl: 0.4, d: rnd(n++ * 3.1), em: 0.2}); }
    // three dice, tumbling in the drop below the wire
    const dice = sg("dice", {anim: "none"});
    W.dice = [0, 1, 2].map(k => ({x: -15 + k * 4.2, y: 9 + k * 1.6, z: -9 - k * 1.5, s: 2.1, a: k, b: k * 2, c: k * 0.7, on: 0, k}));
    dice.update = (T, dt) => W.dice.forEach(d => { d.a += dt * (0.7 + d.k * 0.25); d.b += dt * (0.5 + d.k * 0.2); d.c += dt * 0.3; d.y = 9 + d.k * 1.6 + Math.sin(T * 0.8 + d.k * 2) * 1.2; d.on = clamp(dice.on * 1.4 - d.k * 0.2, 0, 1); });
    dice.extra = list => W.dice.forEach(d => { const p = proj(d.x, d.y, d.z); if (p) custom(list, p[2], 0, () => drawDie(d, [244, 240, 230])); });
    // a full house below, lit by rings that carry the voice to the back rows
    const aud = sg("aud", {anim: "none", keep: true, on: 1});
    aud.extra = list => {
      for (let r = 7; r >= 0; r--){
        const p = proj(0, -9 + r * 1.7, -15 - r * 3.4); if (!p) continue;
        custom(list, p[2] + 30, 0, () => drawRow(r));
      }
      if (BEATS[cur].id === "live-stage") custom(list, 0.5, 1, drawAudRings);
    };
    // a hanging sign, a photo
    ssh("sign", {cls: "onair", w: 7.2, h: 2.6, pw: 360, x: 0, y: 27.2, z: -1, inY: 7, inYaw: 0.2, inRoll: 0.05, html: "<b>LIVE</b>"});
    const sw = sg("signw", {anim: "drop", rise: 8, stag: 0.2});
    [-2.6, 2.6].forEach((x, k) => poly(sw, Q(x - 0.05, 28.5, x + 0.05, 36.3, -1.02), K.ink4, {pl: -1, d: k * 0.2}));
    ssh("mati", {src: "mati-welcome", alt: "Mati Staniszewski on stage in front of a pink screen reading Welcome to ElevenLabs Summit NYC", cap: "Mati opens the summit", w: 10.5, pw: 480, x: -15.5, y: 27.6, z: -5, yaw: -0.08, roll: 0.035});
    const film = sg("film", {anim: "slide", rise: -30, stag: 0.3});
    [[-1, -0.04], [1, 0.05]].forEach((q, k) => {
      const s = q[0], x0 = s < 0 ? -40 : 1.4, x1 = s < 0 ? -1.4 : 40, y = 23.4, z = 14;
      poly(film, [[x0, y - 2.2 + s * 0.4, z], [x1, y - 2.2 - s * 0.4, z], [x1, y + 2.2 - s * 0.4, z], [x0, y + 2.2 + s * 0.4, z]], [30, 18, 36], {pl: 0.5, d: k * 0.3, ln: {w: 1.5, c: [214, 120, 150], a: 0.8}});
      for (let x = x0 + 0.8; x < x1 - 0.8; x += 1.6){ const sl = -s * 0.4 * (x - (x0 + x1) / 2) / ((x1 - x0) / 2); [-1.75, 1.45].forEach(yy => poly(film, Q(x, y + yy + sl, x + 0.7, y + yy + 0.3 + sl, z - 0.02), [214, 120, 150], {pl: -1, d: k * 0.3, a: 0.7, bias: -2})); }
      for (let x = x0 + 2; x < x1 - 4; x += 6){ const sl = -s * 0.4 * (x + 2 - (x0 + x1) / 2) / ((x1 - x0) / 2); poly(film, Q(x, y - 1.1 + sl, x + 4.6, y + 1.1 + sl, z - 0.03), [120, 62, 96], {pl: -1, d: k * 0.3, bias: -2, ht: {c: [244, 200, 210], s: 0.4, g: [x, y, z, x + 4.6, y, z], r: [0.7, 0.15], a: 0.6, cap: 200, max: 10}}); }
    });
  },
  beats: {
    "live-in": {cam: look(-3, 16, 0, 0.04, -0.03, 66, {fov: 44, creep: {dist: "-=6"}}), show: ["net"], at: {net: 0.2}, focus: 64},
    "live-fear": {cam: look(-12.5, 13, -2, 0.36, 0.2, 29, {fov: 50, oy: -0.02, creep: {yaw: "+=0.05"}}), show: ["dice"], focus: 20},
    "live-live": {cam: look(-8, 21.5, -1, -0.2, 0.04, 28, {oy: -0.05, creep: {dist: "-=2"}}), show: ["sign", "signw", "mati"], at: {sign: 0.6, signw: 0.4, mati: 1.4}, focus: 26},
    "live-proof": {cam: look(0, 21, 0, 0.04, 0.03, 14, {fov: 46, oy: -0.24, creep: {dist: "-=1.2"}}), show: ["sign", "signw", "film"], at: {film: 0.2}, focus: 14},
    "live-words": {cam: look(8, 21, 0, 0.42, 0.1, 19, {oy: -0.16, creep: {yaw: "+=0.06"}}), show: ["sign", "signw"], focus: 19},
    "live-quote": {cam: look(-5, 25, -3, -0.1, 0.03, 34, {oy: -0.27, creep: {dist: "-=2"}}), show: ["sign", "signw", "mati"], at: {mati: 0.8}, focus: 30},
    "live-stage": {cam: look(-6, -3, -28, -2.31, -0.45, 69, {fov: 46, oy: -0.08, creep: {dist: "-=4"}}), show: [], focus: 50}
  },
  state(id, d){
    G.killTweensOf(WK, "x");
    const x = WKX[id], far = Math.abs(x - WK.x);
    if (!d){ WK.x = WK.prev = x; WK.pose = id === "live-stage" ? 1 : 0; }
    else { WK.pose = 0; G.to(WK, {x, duration: Math.max(1.2, far * 0.32), delay: 0.25, ease: "power1.inOut", onComplete(){ if (id === "live-stage") WK.pose = 1; }}); }
    $("#sheets").classList.toggle("lit", ["live-live", "live-proof", "live-words", "live-quote"].indexOf(id) >= 0);
    if (id === "live-stage"){ AUDR.t0 = VX.clock + (d ? d + 0.8 : 0); }
  },
  intro(id, d0){
    if (id === "live-in"){ const n = SCN.LIVE.P.net; W.netT = VX.clock + d0 + 4.2; G.to(n, {on: 0, duration: 2.6, delay: d0 + 2.6, ease: "power2.in"}); G.delayedCall(d0 + 2.8, () => sfx("fall", 0.8)); }
    if (id === "live-live") G.delayedCall(d0 + 0.9, () => sfx("lights", 0.9));
  },
  update(T, dt, id){
    W.lamps.forEach((l, k) => { l.em = 0.55 + 0.4 * VX.e * (0.6 + 0.4 * Math.sin(T * 3 + k)); });
    W.lspot.em = 0.45 + 0.35 * VX.e;
    if (id === "live-in" && VX.clock > W.netT) tag(0, 8.4, 0, "NO SAFETY NET", {s: clamp((VX.clock - W.netT) * 3, 0, 1), dy: -1.3, big: true});
    if (id === "live-stage"){
      const t = (VX.clock - AUDR.t0);
      if (t > 3.4) tag(-6, 3.2, -40, "EXECUTIVES", {s: clamp((t - 3.4) * 3, 0, 1), dy: -1.2, big: true});
      if (t > 0.6) tag(22, -7.4, -18.5, "DEVELOPERS", {s: clamp((t - 0.6) * 3, 0, 1), bg: K.lilac, dy: -1.1});
    }
  },
  instant(id){ SCN.LIVE.intro(id, -1.6); },
  puck(id){ return [WK.x + (WK.pose > 0.5 ? 0 : 0.07), (Math.abs(WK.x) > WX ? WY : wireY(WK.x)) + 2.05, -0.3]; }
});
// one row of the house: heads and shoulders as printed bumps; on the last beat, the voice rolls back to the last row
function drawRow(r){
  const live = BEATS[cur].id === "live-stage", t = VX.clock - AUDR.t0, front = [93, 160, 255], back = [255, 189, 46];
  const rad = live && t > 0 ? t * 9 : -1;
  ctx.save();
  const paths = [[], []];
  for (const a of AUD){
    if (a.r !== r) continue;
    const p = proj(a.x, a.y, a.z); if (!p) continue;
    const s = CB.F / p[2];
    let lit = 0;
    if (rad > 0){ const dd = Math.hypot(a.x - AUDR.src[0], a.z - AUDR.src[2]); lit = dd < rad ? 1 : 0; }
    paths[lit].push([p[0], p[1], s]);
  }
  const base = mixc(bgA(), [70, 40, 80], 0.9 - r * 0.05), col = mixc(front, back, r / 7);
  [0, 1].forEach(k => {
    if (!paths[k].length) return;
    ctx.fillStyle = rgbs(k ? col : base); ctx.beginPath();
    for (const q of paths[k]){ const s = q[2]; ctx.moveTo(q[0] - 0.62 * s, q[1] + 0.9 * s); ctx.ellipse(q[0], q[1] + 0.9 * s, 0.62 * s, 0.5 * s, 0, PI, TAU); ctx.moveTo(q[0] + 0.3 * s, q[1]); ctx.arc(q[0], q[1], 0.3 * s, 0, TAU); }
    ctx.fill();
  });
  ctx.restore();
}
// the voice going out over the house: rings on the raked floor, centred on the stage corner
function drawAudRings(){
  const t = VX.clock - AUDR.t0; if (t <= 0) return;
  ctx.save(); ctx.lineWidth = 2.2 * R.u; ctx.lineJoin = "round";
  for (let k = 0; k < 4; k++){
    const rr = t * 9 - k * 6; if (rr < 2 || rr > 74) continue;
    ctx.strokeStyle = k ? "rgba(244,240,230,.5)" : "rgba(255,189,46,.9)"; ctx.globalAlpha = 1 - rr / 74;
    ctx.beginPath(); let on = false;
    for (let i = 0; i <= 64; i++){
      const a = PI + i / 64 * PI, x = AUDR.src[0] + Math.cos(a) * rr, z = AUDR.src[2] + Math.sin(a) * rr * 0.9;
      const r = clamp((-z - 15) / 3.4, -0.5, 7.5), p = proj(x, -9 + r * 1.7 + 1.1, z);
      if (!p){ on = false; continue; }
      if (on) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); on = true; }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/* ── 03 · Try it yourself: an exhibit floor of live agents, then a room that only listens ── */
const KX = [-26, -13, 0, 13, 26], KHEAD = [K.cyan, K.coral, [255, 214, 64], K.lilac, K.blue];
const KIO = {act: -1, lit: [0, 0, 0, 0, 0]};
function kiosk(g, x, z, k){
  const d = k * 0.12, o = (c, e) => Object.assign({d, pl: 0.4}, e || {});
  poly(g, QYZ(z, 0, z + 1.4, 9.4, x + 2.3), [120, 124, 156], o(0, {bias: 1}));
  poly(g, Q(x - 2.3, 0, x + 2.3, 9.4, z), [214, 218, 234], o(0, {ln: INKL, ht: {c: "dark", s: 0.45, g: [x, 9.4, z, x, 0, z], r: [0, 0.55], a: 0.4, cap: 700, max: 13}}));
  g.heads[k] = poly(g, Q(x - 2.3, 8.3, x + 2.3, 9.4, z - 0.02), mixc(KHEAD[k], [60, 64, 90], 0.6), o(0, {bias: -0.5}));
  g.scr[k] = poly(g, Q(x - 1.35, 4.5, x + 1.35, 6.5, z - 0.03), [14, 20, 40], o(0, {em: 0.25, bias: -0.6, ln: INKL}));
  g.bars[k] = []; for (let j = 0; j < 9; j++) g.bars[k].push(poly(g, Q(0, 0, 1, 1, z - 0.05), KHEAD[k], o(0, {em: 0.8, bias: -1, pl: -1})));
  g.btn[k] = poly(g, circ(x, 3.65, z - 0.04, 0.46, 0.46, 18, "xy"), K.gold, o(0, {em: 0.4, bias: -0.8, ln: INKL}));
  poly(g, arcb(x, 2.35, 0.52, 0.66, 0.1, PI - 0.1, z - 0.05, 10), K.ink1, o(0, {bias: -0.8}));
  [-1, 1].forEach(s => poly(g, rrect(x + s * 0.59 - 0.2, 1.8, x + s * 0.59 + 0.2, 2.45, 0.12, z - 0.06), K.ink1, o(0, {bias: -0.9})));
  for (let j = 0; j < 4; j++) poly(g, Q(x - 1.4, 1.0 - j * 0.22, x + (j === 3 ? 0.2 : 1.4), 1.08 - j * 0.22, z - 0.03), [150, 156, 186], o(0, {bias: -0.6, pl: -1}));
}
scene("BOOTH", {
  look: {bg: [20, 12, 22], haze: [58, 30, 34], fogNear: 30, fogFar: 150, fogMax: 0.5, glow: 0.95},
  build(P){
    const fl = sg("floor", {anim: "none", keep: true, on: 1});
    poly(fl, QXZ(-90, -70, 110, 40, 0), [74, 30, 28], {lay: -4, pl: -1, fog: 0.4, ht: {c: [120, 46, 36], s: 0.9, g: [0, 0, 0, 0, 0, 40], mode: "rad", r: [0.75, 0.1], a: 0.8, cap: 2600, max: 20}});
    poly(fl, Q(-90, 0, 110, 30, 16), [30, 18, 34], {lay: -3, pl: -1, fog: 0.5, ht: {c: "dark", s: 1, g: [0, 30, 16, 0, 0, 16], r: [0.9, 0.2], a: 0.7, ang: 0, cap: 1200}});
    for (let k = 0; k < 16; k++){ const x = -70 + k * 10; poly(fl, circ(x, 16.5, 15.9, 1.1, 0.5, 12, "xy"), K.gold, {em: 0.9, pl: 0.3, lay: -2}); }
    const ki = sg("kiosks", {anim: "rise", stag: 0.6, keep: true, on: 1}); ki.heads = []; ki.scr = []; ki.bars = []; ki.btn = []; W.kio = ki;
    KX.forEach((x, k) => kiosk(ki, x, 0, k));
    // Bancolombia's scope, its question, the fine print, all on the middle kiosk
    ssh("banco", {src: "bancolombia", alt: "Bancolombia's Customer Support FAQ booth: a tablet running the Bancolombia Assistant with ElevenLabs, a hold-to-talk button and suggested questions, headphones hanging below", cap: "Bancolombia's booth: hold to talk", w: 6.6, pw: 440, x: -6.4, y: 6.2, z: -1.6, yaw: 0.28, roll: -0.02});
    ssh("scope", {cls: "card scope", w: 7.2, h: 6.7, pw: 440, x: 6.6, y: 6.1, z: -1.6, yaw: -0.28, roll: 0.015, inYaw: -0.8,
      html: '<span class="kk">The booth spelled out its scope</span><ol><li>Products and services</li><li>Cards and loans</li><li>Requirements and documentation</li><li>Fees and benefits</li><li>Self-service help</li></ol>'});
    ssh("ask", {cls: "chip", w: 6.8, h: 1.25, pw: 520, x: 0, y: 8.0, z: -1.9, roll: -0.02, inY: -1.5, inYaw: 0.3, html: "<b>“How can I send money?”</b>"});
    // two roads out of the question: a lit one to the how-to, a dashed one that stops at a gate
    const rd = sg("roads", {anim: "pop", stag: 0.6});
    poly(rd, bar(1.6, 7.4, 5.6, 5.6, 0.22, -1.9), K.gold, {pl: 0.3, em: 0.5, d: 0});
    poly(rd, [[5.4, 6.3, -1.9], [6.4, 5.2, -1.9], [5.0, 5.0, -1.9]], K.gold, {pl: 0.3, em: 0.5, d: 0.1});
    poly(rd, rrect(5.8, 1.6, 9.2, 5.0, 0.2, -1.88), K.paper, {pl: 0.5, ln: INKL, d: 0.2});
    for (let j = 0; j < 3; j++){ poly(rd, circ(6.35, 4.4 - j * 1.05, -1.9, 0.22, 0.22, 10, "xy"), K.ink1, {d: 0.25, bias: -0.5}); poly(rd, Q(6.8, 4.3 - j * 1.05, 8.8 - j * 0.4, 4.5 - j * 1.05, -1.9), [150, 156, 186], {d: 0.25, bias: -0.5, pl: -1}); }
    for (let j = 0; j < 5; j++) poly(rd, bar(-1.6 - j * 0.85, 7.3 - j * 0.42, -2.1 - j * 0.85, 7.05 - j * 0.42, 0.2, -1.9), K.lilac, {pl: -1, a: 0.8, d: 0.3 + j * 0.05});
    poly(rd, Q(-7.3, 3.2, -6.9, 6.6, -1.9), K.ink3, {d: 0.6, pl: 0.3}); poly(rd, Q(-9.6, 5.2, -4.8, 5.75, -1.92), K.coral, {d: 0.65, pl: 0.4, em: 0.3, ln: INKL});
    for (let j = 0; j < 4; j++) poly(rd, Q(-9.3 + j * 1.25, 5.2, -8.75 + j * 1.25, 5.75, -1.94), K.paper, {d: 0.7, bias: -0.5, pl: -1});
    // the fine print, magnified
    const fn = sg("fine", {anim: "pop", stag: 0.5});
    poly(fn, Q(-3, -0.05, 3, 2.15, -0.62), [238, 240, 246], {pl: 0.5, ln: INKL});
    [1.75, 1.42, 1.06, 0.7, 0.36].forEach((y, j) => poly(fn, rrect(-2.6, y - 0.07, j === 4 ? 0.6 : 2.6, y + 0.07 + (j === 2 ? 0.05 : 0), 0.06, -0.64), j === 2 ? K.gold : [185, 190, 211], {pl: -1, bias: -0.5, d: 0.2 + j * 0.08, em: j === 2 ? 0.5 : 0}));
    const mg = sg("magnifier", {anim: "pop"});
    poly(mg, arcb(0.6, 1.1, 0.95, 1.12, 0, TAU, -1.1, 36), K.ink0, {pl: 0.5});
    poly(mg, circ(0.6, 1.1, -1.08, 0.95, 0.95, 36, "xy"), [255, 255, 255], {a: 0.12, pl: -1, noocc: true});
    poly(mg, bar(1.35, 0.35, 2.5, -0.85, 0.3, -1.1), K.ink0, {pl: 0.5});
    // the house lights of a keynote, far off behind the floor: belief, at a distance
    const bl = sg("belief", {anim: "drop", rise: 10, stag: 0.4});
    poly(bl, [[-20.4, 24, 14], [-15.6, 24, 14], [-12.5, 0.2, 14], [-23.5, 0.2, 14]], [255, 214, 140], {a: 0.22, em: 0.6, emk: 0.5, pl: -1, noocc: true});
    poly(bl, ell(-18, 0.25, 5.5, 1.0, 13.9, 24), [255, 214, 140], {a: 0.45, em: 0.6, pl: -1, noocc: true});
    poly(bl, Q(-24, 0, -12, 1.4, 14.2), K.ink3, {pl: 0.3}); poly(bl, Q(-18.35, 1.4, -17.65, 3.6, 13.9), K.ink0, {pl: 0.3}); poly(bl, circ(-18, 3.9, 13.9, 0.35, 0.38, 10, "xy"), K.ink0, {pl: 0.3});
    // the listening room: foam on every wall, a round screen built like a speaker
    const lr = sg("lroom", {anim: "none", keep: true, on: 1});
    poly(lr, QXZ(48, -12, 80, 12, 0.01), [168, 52, 40], {lay: -3, pl: -1, ht: {c: [210, 80, 56], s: 0.6, g: [64, 0, 0, 64, 0, 12], mode: "rad", r: [0.7, 0.1], a: 0.6, cap: 1500}});
    for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++){
      const x0 = 48 + c * 1.8, y0 = r * 1.8, z = 10, sh = (r + c) % 2;
      poly(lr, [[x0, y0, z], [x0 + 1.8, y0, z], [x0 + 0.9, y0 + 1.8, z]], sh ? [204, 208, 224] : [176, 180, 204], {pl: -1, fog: 0.6, lay: -2});
      poly(lr, [[x0 + 0.9, y0 + 1.8, z], [x0 + 1.8, y0, z], [x0 + 1.8, y0 + 1.8, z]], sh ? [150, 154, 182] : [128, 132, 162], {pl: -1, fog: 0.6, lay: -2});
    }
    [[48, 1], [80, -1]].forEach(q => { for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++){ const z0 = -12 + c * 1.84, y0 = r * 1.8; poly(lr, [[q[0], y0, z0], [q[0], y0, z0 + 1.84], [q[0], y0 + 1.8, z0 + 0.92]], (r + c) % 2 ? [188, 192, 214] : [140, 144, 172], {pl: -1, fog: 0.6, lay: -2}); } });
    poly(lr, QYZ(5.6, 0, 6.6, 12, 69.5), [190, 194, 214], {pl: 0.3});
    poly(lr, Q(58.5, 0, 69.5, 12, 5.6), [232, 234, 244], {pl: 0.4, ln: INKL});
    for (let j = 0; j < 2; j++) poly(lr, Q(60, 10.2 - j * 9, 68, 10.6 - j * 9, 5.58), [170, 174, 196], {pl: -1, bias: -0.5});
    W.disc = poly(lr, circ(64, 6, 5.55, 3.9, 3.9, 40, "xy"), [208, 40, 54], {pl: 0.4, em: 0.35, bias: -0.6, ht: {c: [255, 150, 110], s: 0.5, g: [62.5, 7.5, 5.55, 64, 6, 5.55], mode: "rad", r: [0.95, 0.1], a: 0.8, cap: 1800, max: 12}});
    ssh("captions", {cls: "capt", w: 5.6, h: 3.2, pw: 420, x: 64, y: 6, z: 5.5, inY: 0, inYaw: 0, inRoll: 0, html: "<p></p>"});
    ssh("auntie", {src: "auntie-chan", alt: "A giant speaker-shaped screen in a foam-lined room, captioned: Auntie Chan, 67. Nine years old! So proud. So angry too!", cap: "The listening room", w: 5.4, pw: 360, x: 52.6, y: 7.6, z: 7.4, yaw: -0.32, roll: 0.03});
    ssh("irene", {src: "irene", alt: "The speaker-shaped screen captioned: Irene, 24. And I swear, he still takes her shortcuts.", cap: "Stories from New Yorkers", w: 5.1, pw: 360, x: 75.6, y: 7.9, z: 7.2, yaw: 0.34, roll: -0.025, inYaw: -0.75});
    ssh("hoods", {src: "neighborhoods", alt: "The same screen scrolling New York neighborhood names: Times Square, Chelsea, Chinatown, Williamsburg, DUMBO", cap: "Five boroughs, one speaker", w: 5.4, pw: 360, x: 71.4, y: 3.4, z: 3.2, yaw: 0.2, roll: 0.04, inYaw: -0.75});
  },
  beats: {
    "booths-in": {cam: look(0, 5, 0, 0.32, -0.16, 50, {creep: {yaw: "-=0.06"}}), show: [], focus: 46},
    "booths-try": {cam: look(-13, 5.2, 0, -0.42, -0.06, 21, {creep: {tx: "+=6"}}), show: [], focus: 20},
    "booths-banco": {cam: look(0, 5.8, -0.5, 0.02, -0.01, 16.5, {oy: -0.16, pd: 0.92}), show: ["banco", "scope"], at: {banco: 0.5, scope: 0.9}, focus: 16},
    "booths-send": {cam: look(0, 5.8, -1, -0.04, -0.01, 15.5, {oy: -0.16, pd: 1.0, creep: {dist: "-=1"}}), show: ["ask", "roads"], at: {ask: 0.4, roads: 1.6}, focus: 15},
    "booths-reg": {cam: look(0.6, 1.3, -0.6, 0.06, -0.12, 6.2, {fov: 50, oy: -0.22, pd: 0.85}), show: ["fine", "magnifier"], at: {fine: 0.3, magnifier: 1.2}, focus: 6},
    "booths-proof": {cam: look(-7, 5.6, 6, 0.42, 0.02, 28, {oy: -0.26, creep: {dist: "-=1.5"}}), show: ["belief"], at: {belief: 0.2}, focus: 20},
    "booths-vouch": {cam: look(0, 6.5, 0, -0.28, -0.08, 40, {oy: -0.14, creep: {yaw: "+=0.08"}}), show: [], focus: 38},
    "booths-listen": {cam: look(64, 6, 2, 0, 0.0, 19, {fov: 50, oy: -0.15, pd: 0.95, creep: {dist: "-=2"}}), show: ["captions", "auntie", "irene", "hoods"], at: {captions: 0.4, auntie: 0.9, irene: 1.2, hoods: 1.5}, focus: 18}
  },
  state(id, d){
    KIO.act = {"booths-banco": 2, "booths-send": 2, "booths-reg": 2, "booths-proof": 2}[id];
    if (KIO.act == null) KIO.act = -1;
    const lit = id === "booths-vouch" ? [1, 1, 1, 1, 1] : id === "booths-in" ? [0, 0, 0, 0, 0] : [0.15, 0.15, 1, 0.15, 0.15];
    lit.forEach((v, k) => { G.killTweensOf(KIO.lit, String(k)); if (!d) KIO.lit[k] = v; else G.to(KIO.lit, {[k]: v, duration: 0.5, delay: id === "booths-vouch" ? 0.6 + k * 0.35 : 0.4, ease: "steps(3)"}); });
    if (id === "booths-vouch" && d) for (let k = 0; k < 5; k++) G.delayedCall(0.6 + k * 0.35, () => sfx("tick", 0.6, 0, 0.9 + k * 0.06));
  },
  move(i, from){ // into or out of the listening room: a long dolly down the floor
    const id = BEATS[i].id, fid = BEATS[from].id;
    if (id !== "booths-listen" && fid !== "booths-listen") return null;
    const d = dur(3.4); applyState(id, d); camTo(CAM[id], d, "power2.inOut"); sfx("whoosh2", 0.8); sfx("land", 0.5, d - 0.3); this.intro(id, 0); return d;
  },
  intro(id, d0){ if (id === "booths-listen") G.delayedCall(d0 + 0.6, () => sfx("tune", 0.5)); },
  update(T, dt, id){
    const g = W.kio;
    KX.forEach((x, k) => {
      const lit = KIO.lit[k], act = k === KIO.act;
      g.heads[k].c = mixc(mixc(KHEAD[k], [60, 64, 90], 0.6), KHEAD[k], lit); g.heads[k].em = 0.5 * lit;
      g.scr[k].em = 0.2 + 0.5 * lit;
      g.btn[k].em = 0.3 + (act ? 0.9 * VX.e : 0.1);
      for (let j = 0; j < 9; j++){
        const xx = x - 1.05 + j * 0.262, lv = act ? histAt(Math.abs(j - 4) * 0.12) : 0.12 + 0.1 * Math.sin(T * 2 + j + k * 3), h = 0.08 + 1.5 * lv * (0.7 + 0.3 * Math.sin(j * 1.9)) * Math.max(0.25, lit);
        setPts(g.bars[k][j], Q(xx - 0.07, 5.5 - h / 2, xx + 0.07, 5.5 + h / 2, -0.05)); g.bars[k][j].a = 0.3 + 0.7 * lit;
      }
    });
    W.disc.em = 0.3 + 0.5 * VX.e;
    if (id === "booths-send" && SCN.BOOTH.P.roads.on > 0.8){ tag(7.5, 5.2, -1.9, "TELLS YOU HOW", {s: 1, dy: -1.1}); tag(-7.2, 6.6, -1.9, "NOT THERE YET", {s: 1, bg: K.lilac, dy: -1.1}); }
    if (id === "booths-reg" && SCN.BOOTH.P.fine.on > 0.8) tag(-1.4, 1.15, -0.62, "COLOMBIA'S FINANCIAL SUPERINTENDENCY", {s: 1, dy: -2.4, dx: -0.2});
    if (id === "booths-proof" && SCN.BOOTH.P.belief.on > 0.9){ tag(2.3, 6.2, -0.1, "PROOF", {s: 1, dx: 1.4, dy: -0.4, big: true}); tag(-18, 6.5, 14, "BELIEF", {s: 1, bg: K.lilac, dy: -0.6}); }
    if (id === "booths-vouch") KX.forEach((x, k) => { if (KIO.lit[k] > 0.9 && k === 2) tag(x, 9.6, -0.1, "ITS OWN BRAND ON THE LINE", {s: 1, dy: -1}); });
    capCycle(T, id);
  },
  puck(id){ return id === "booths-listen" ? null : KIO.act >= 0 ? [0, 3.65, -0.3] : id === "booths-try" ? [-13, 3.65, -0.3] : null; }
});
// the round screen in the listening room: its captions, one New Yorker at a time
const CAPT = ["<b>Auntie Chan, 67.</b> Nine years old! So proud. So angry too!", "<b>Irene, 24.</b> And I swear, he still takes her shortcuts.", "Times Square · Chelsea · Chinatown · Williamsburg · DUMBO"];
let capK = -1;
function capCycle(T, id){
  if (id !== "booths-listen") return;
  const k = Math.floor(T / 4.5) % CAPT.length; if (k === capK) return; capK = k;
  const p = SCN.BOOTH.P.captions.e.querySelector("p"); p.innerHTML = CAPT[k]; p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
}

/* ── 04 · The playbook: the layer between people and models, three pillars, four cards, one ship ── */
const MOVE_C = [K.coral, K.cyan, K.gold, K.lilac];
scene("PLAY", {
  look: {bg: [10, 16, 30], haze: [24, 40, 70], fogNear: 40, fogFar: 180, fogMax: 0.5, glow: 0.9},
  build(P){
    // a blueprint table, gridded, the whole track sits on it
    const tb = sg("table", {anim: "none", keep: true, on: 1});
    poly(tb, QXZ(-80, -50, 80, 60, 0), [18, 34, 66], {lay: -4, pl: -1, fog: 0.4, ht: {c: [40, 70, 120], s: 0.9, g: [0, 0, 0, 0, 0, 50], mode: "rad", r: [0.6, 0.15], a: 0.7, cap: 2400}});
    for (let k = -16; k <= 16; k++){ poly(tb, QXZ(k * 5 - 0.04, -50, k * 5 + 0.04, 60, 0.01), [70, 110, 170], {lay: -3, pl: -1, a: 0.35}); }
    for (let k = -10; k <= 12; k++){ poly(tb, QXZ(-80, k * 5 - 0.04, 80, k * 5 + 0.04, 0.01), [70, 110, 170], {lay: -3, pl: -1, a: 0.35}); }
    // the stack: people on top, models underneath, the interaction layer in between
    const st = sg("stack", {anim: "drop", rise: 14, stag: 0.5});
    const plate = (y, c, d, em) => { poly(st, QXZ(-9, -5, 9, 5, y), c, {d, pl: 0.5, em: em || 0, ln: INKL, ht: {c: "dark", s: 0.5, g: [-9, y, -5, 9, y, 5], r: [0, 0.6], a: 0.4, cap: 900, max: 14}}); poly(st, Q(-9, y - 0.5, 9, y, -5), mixc(c, [0, 0, 0], 0.35), {d, pl: 0.4}); };
    plate(2, K.ink4, 0.7); plate(6.5, [255, 189, 46], 0.35, 0.35); plate(11, K.lilac, 0);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++){ const x = -7.2 + c * 1.8, z = -2.4 + r * 3.4; poly(st, circ(x, 12.1, z, 0.36, 0.38, 10, "xy"), K.ink2, {d: 0.05}); poly(st, ell(x, 11.4, 0.62, 0.42, z, 12), K.ink2, {d: 0.05}); }
    for (let c = 0; c < 6; c++){ const x = -7.5 + c * 3; poly(st, Q(x - 0.9, 2, x + 0.9, 3.8, -3), [36, 41, 86], {d: 0.75, ln: INK1}); poly(st, QXZ(x - 0.9, -3, x + 0.9, -1.2, 3.8), [54, 61, 122], {d: 0.75}); }
    // tick marks across the layer: listens, whose turn, which model, answers
    W.lsteps = [0, 1, 2, 3].map(j => poly(st, circ(-6 + j * 4, 6.55, -5.02, 0.55, 0.55, 16, "xy"), K.ink0, {d: 0.4, em: 0, bias: -0.5}));
    // three pillars: cloud, payments, agents
    const pl = sg("pillars", {anim: "rise", stag: 0.6, x: 34});
    W.pil = [];
    [[-7, "CLOUD", K.cyan], [0, "PAYMENTS", K.gold], [7, "AGENTS", K.coral]].forEach((q, k) => {
      const x = q[0], h = 13;
      poly(pl, QXZ(x - 2.6, -2.6, x + 2.6, 2.6, 0.02), K.ink3, {d: k * 0.2});
      poly(pl, Q(x - 2.1, 0, x + 2.1, h, -2.1), q[2], {d: k * 0.2, pl: 0.5, ht: {c: "dark", s: 0.5, g: [x - 2.1, 0, -2.1, x + 2.1, 0, -2.1], r: [0.1, 0.8], a: 0.6, ang: 0, cap: 900, max: 14}});
      poly(pl, QYZ(-2.1, 0, 2.1, h, x + 2.1), mixc(q[2], [0, 0, 0], 0.45), {d: k * 0.2, pl: 0.4});
      for (let j = 0; j < 4; j++) poly(pl, Q(x - 1.6 + j * 1.07, 0.6, x - 1.2 + j * 1.07, h - 0.6, -2.12), mixc(q[2], [255, 255, 255], 0.3), {d: k * 0.2, bias: -0.4, pl: -1, a: 0.5});
      poly(pl, QXZ(x - 2.6, -2.6, x + 2.6, 2.6, h + 0.6), K.paper, {d: k * 0.2, pl: 0.4}); poly(pl, Q(x - 2.6, h, x + 2.6, h + 0.6, -2.6), mixc(K.paper, [0, 0, 0], 0.3), {d: k * 0.2});
      W.pil.push({x: x + 34, h, n: q[1]});
    });
    // payments-grade: the inspection lights that ring the supervised pillar
    const rg = sg("ring", {anim: "pop", stag: 0.6, x: 34});
    W.ring = [];
    [3.2, 6.6, 10].forEach((y, j) => { const o = [], n = 40; for (let i = 0; i <= n; i++){ const a = i / n * TAU; o.push([Math.cos(a) * 3.9, y, Math.sin(a) * 3.9]); } for (let i = n; i >= 0; i--){ const a = i / n * TAU; o.push([Math.cos(a) * 3.3, y, Math.sin(a) * 3.3]); }
      W.ring.push(poly(rg, o, K.gold, {pl: 0.4, em: 0.6, d: j * 0.3, bias: -3})); });
    // four cards: backs printed with the album's stripes; each flips to its move
    W.cards = [];
    MOVES.forEach((m, k) => {
      const x = 68 + (k - 1.5) * 8.2, y = 6.2, z = 0, yaw = -(k - 1.5) * 0.06, roll = (k - 1.5) * -0.02;
      const back = ssh("cb" + k, {cls: "cback", w: 7, h: 9.6, pw: 360, x, y, z, yaw, roll, inYaw: 1.1 - k * 0.2, html: "<b>" + (k + 1) + "</b>"});
      const front = ssh("cf" + k, {cls: "card move", w: 7, h: 9.6, pw: 360, x, y, z, yaw: yaw + PI, roll, inYaw: 0, html: '<span class="kk">Move ' + (k + 1) + " of 4</span><h5>" + m[0] + '</h5><p class="bd">' + m[1] + "</p>"});
      front.e.style.setProperty("--mc", rgbs(MOVE_C[k]));
      W.cards.push({back, front, yaw, flip: 0});
    });
    // the ship sails into the spotlight
    const sea = sg("sea", {anim: "none", x: 112});
    W.waves = [];
    for (let r = 0; r < 6; r++){ const z = -8 + r * 4; const p = poly(sea, Q(0, 0, 1, 1, z), mixc([30, 60, 120], [93, 118, 255], r / 6), {pl: 0.4, fog: 0.7, ht: {c: "light", s: 0.4, g: [0, 1.5, z, 0, -1, z], r: [0.5, 0], a: 0.5, cap: 900, max: 12}}); W.waves.push({p, z, r}); }
    const sp = sg("beam", {anim: "drop", rise: 12, x: 112});
    poly(sp, [[10, 30, 22], [16, 30, 22], [26, 0.4, 22], [4, 0.4, 22]], [255, 230, 170], {a: 0.18, em: 0.7, emk: 0.5, pl: -1, noocc: true});
    poly(sp, ell(15, 1.2, 11, 2, 21.9, 30), [255, 214, 120], {a: 0.6, em: 0.8, pl: 0.3});
    const sh = sg("ship", {anim: "pop", x: 112, batch: true}); W.ship = sh;
    poly(sh, [[-3.6, 1.6, 0], [3.8, 1.6, 0], [2.6, -0.4, 0], [-2.4, -0.4, 0]], K.paper, {pl: 0.6, ln: INKL});
    poly(sh, [[-0.2, 1.6, 0.01], [0.3, 6.4, 0.01], [3.4, 1.8, 0.01]], K.coral, {pl: 0.6, ln: INKL, bias: -0.3});
    poly(sh, [[-0.4, 1.6, 0.02], [-0.1, 5.2, 0.02], [-2.9, 1.8, 0.02]], mixc(K.paper, [0, 0, 0], 0.2), {pl: 0.6, ln: INKL, bias: -0.2});
    sh.update = T => { sh.dy = 0.25 * Math.sin(T * 1.6); sh.roll = 0.05 * Math.sin(T * 1.3); };
  },
  beats: {
    "play-in": {cam: look(0, 7, 0, 0.5, -0.32, 46, {creep: {yaw: "+=0.08"}}), show: ["stack"], at: {stack: 0.4}, focus: 44},
    "play-layer": {cam: look(0, 7.4, 0, 0.32, -0.2, 30, {oy: -0.12, pd: 0.85, creep: {yaw: "-=0.06"}}), show: ["stack"], focus: 30},
    "play-quote": {cam: look(34, 7.6, 0, 0.0, -0.06, 46, {oy: -0.22, pd: 0.6, creep: {dist: "-=2"}}), show: ["pillars"], at: {pillars: 0.3}, focus: 44},
    "play-pay": {cam: look(34, 7.4, 0, 0.14, -0.12, 34, {oy: -0.16, pd: 0.7, creep: {yaw: "-=0.08"}}), show: ["pillars", "ring"], at: {ring: 0.9}, focus: 32},
    "play-moves": {cam: look(68, 6.2, 0, 0, 0, 30, {oy: -0.12, pd: 0.82, creep: {dist: "-=1.5"}}), show: ["cb0", "cb1", "cb2", "cb3"], at: {cb0: 0.3, cb1: 0.45, cb2: 0.6, cb3: 0.75}, focus: 30},
    "play-1": {cam: look(68 - 12.3, 6.2, 0, 0.05, 0, 17, {oy: -0.14, pd: 0.72}), show: ["cb0", "cb1", "cb2", "cb3", "cf0", "cf1", "cf2", "cf3"], focus: 17},
    "play-2": {cam: look(68 - 4.1, 6.2, 0, 0.02, 0, 17, {oy: -0.14, pd: 0.72}), show: ["cb0", "cb1", "cb2", "cb3", "cf0", "cf1", "cf2", "cf3"], focus: 17},
    "play-3": {cam: look(68 + 4.1, 6.2, 0, -0.02, 0, 17, {oy: -0.14, pd: 0.72}), show: ["cb0", "cb1", "cb2", "cb3", "cf0", "cf1", "cf2", "cf3"], focus: 17},
    "play-4": {cam: look(68 + 12.3, 6.2, 0, -0.05, 0, 17, {oy: -0.14, pd: 0.72}), show: ["cb0", "cb1", "cb2", "cb3", "cf0", "cf1", "cf2", "cf3"], focus: 17},
    "play-ahead": {cam: look(118, 4, 0, -0.32, -0.08, 30, {oy: -0.12, creep: {yaw: "+=0.1"}}), show: ["sea", "beam", "ship"], at: {ship: 0.6, beam: 1.4}, focus: 26}
  },
  state(id, d){
    const n = {"play-1": 1, "play-2": 2, "play-3": 3, "play-4": 4}[id] || 0;
    W.cards.forEach((c, k) => { const want = k < n ? 1 : 0; G.killTweensOf(c, "flip"); if (!d) c.flip = want; else if (c.flip !== want) G.to(c, {flip: want, duration: 0.9, delay: 0.7, ease: "back.out(1.2)", onStart: () => sfx("snap", 0.7)}); });
    G.killTweensOf(SHIPX); if (id === "play-ahead"){ SHIPX.x = 0; if (d) G.to(SHIPX, {x: 12, duration: 20, delay: 1, ease: "power1.inOut"}); } else SHIPX.x = 0;
  },
  intro(id, d0){
    if (id === "play-layer") W.lsteps.forEach((p, j) => { G.killTweensOf(p, "em"); p.em = 0; G.to(p, {em: 1, duration: 0.3, delay: d0 + 3 + j * 1.6, ease: "steps(2)"}); });
  },
  update(T, dt, id){
    const P = SCN.PLAY.P;
    W.cards.forEach((c, k) => {
      const on = P["cb" + k].on, f = c.flip;
      c.back.yaw = c.yaw + f * PI; c.front.yaw = c.yaw + PI + f * PI; c.front.on = on; c.front.dy = c.back.dy = Math.sin(f * PI) * 1.2;
    });
    W.waves.forEach(w => { const pts = []; for (let i = 0; i <= 30; i++){ const x = -40 + i * 2.6; pts.push([x, 0.6 * Math.sin(x * 0.35 + T * 1.4 + w.r * 1.3), w.z]); } pts.push([38, -3, w.z], [-40, -3, w.z]); setPts(w.p, pts); });
    W.ship.x = 112 + SHIPX.x; W.ship.y = 0.5; W.ship.z = 2;
    W.ring.forEach((r, j) => { r.em = 0.35 + 0.6 * VX.e * (0.6 + 0.4 * Math.sin(T * 3 - j)); });
    if (P.stack.on > 0.9 && (id === "play-layer" || id === "play-in")){
      tag(9.2, 11.4, -5, "PEOPLE", {s: 1, bg: K.lilac, dx: 1, dy: 0}); tag(9.2, 6.6, -5, "THE INTERACTION LAYER", {s: 1, dx: 1, dy: 0, big: true}); tag(9.2, 2.1, -5, "MODELS", {s: 1, bg: K.lilac, dx: 1, dy: 0});
      if (id === "play-layer") ["LISTENS", "WHOSE TURN", "WHICH MODEL", "ANSWERS"].forEach((t, j) => { if (W.lsteps[j].em > 0.5) tag(-6 + j * 4, 6.0, -5.05, t, {s: 1, bg: K.paper, dy: 1.4, rot: 0}); });
    }
    if (P.pillars.on > 0.9 && (id === "play-quote" || id === "play-pay")) W.pil.forEach((p, k) => tag(p.x, p.h + 1.8, -2.6, p.n, {s: 1, bg: k === 1 ? K.gold : K.paper, dy: -0.5, big: k === 1 && id === "play-pay"}));
  },
  puck(id){ return id === "play-ahead" ? [112 + SHIPX.x + 0.3, 7, 2] : null; }
});
const SHIPX = {x: 0};
