/* ═════════ SIDE B · THE DAY ═════════ */
// a ring lying flat on the floor (or any plane at height y)
const ringXZ = (cx, y, cz, r0, r1, n, a0, a1) => { const o = []; a0 = a0 || 0; a1 = a1 == null ? TAU : a1; for (let i = 0; i <= n; i++){ const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r1, y, cz + Math.sin(a) * r1]); } for (let i = n; i >= 0; i--){ const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r0, y, cz + Math.sin(a) * r0]); } return o; };
// a speech balloon, flat, with its tail at the bottom left
const balloonPts = (cx, cy, w, h, z) => { const o = ell(cx, cy, w / 2, h / 2, z, 22); o.splice(14, 0, [cx - w * 0.28, cy - h * 0.62, z]); return o; };
// a generic standing figure, flat, no face
function figure(g, x, y, z, s, col, o){
  poly(g, circ(x, y + 2.0 * s, z, 0.3 * s, 0.33 * s, 14, "xy"), col, o);
  poly(g, [[x - 0.55 * s, y, z], [x + 0.55 * s, y, z], [x + 0.45 * s, y + 1.65 * s, z], [x - 0.45 * s, y + 1.65 * s, z]], col, o);
}

/* ── 05 · From answering to acting: a bank hall, a vault, and the first coin an agent moves ── */
const FIN = {coin: 0, flow: 0, bat: 0, watch: 0};
scene("BANK", {
  look: {bg: [12, 14, 26], haze: [34, 40, 66], fogNear: 40, fogFar: 170, fogMax: 0.5, glow: 0.9},
  build(P){
    const hall = sg("hall", {anim: "none", keep: true, on: 1});
    poly(hall, QXZ(-80, -60, 80, 40, 0), [28, 30, 52], {lay: -4, pl: -1, fog: 0.4, ht: {c: [52, 56, 96], s: 1, g: [0, 0, 10, 0, 0, -40], r: [0.8, 0.1], a: 0.8, cap: 2400, max: 20}});
    poly(hall, Q(-80, 0, 80, 40, 20), [20, 22, 40], {lay: -3, pl: -1, fog: 0.5});
    [-28, -18, -8, 8, 18, 28].forEach((x, k) => {
      const d = k * 0.08;
      poly(hall, Q(x - 1.6, 0, x + 1.6, 1.2, 14), K.stone2, {pl: 0.3, d});
      poly(hall, Q(x - 1.2, 1.2, x + 1.2, 18, 14), [182, 188, 222], {pl: 0.4, d, ht: {c: "dark", s: 0.5, g: [x - 1.2, 0, 14, x + 1.2, 0, 14], r: [0.1, 0.9], a: 0.5, ang: 0, cap: 600, max: 14}});
      for (let j = 0; j < 3; j++) poly(hall, Q(x - 0.75 + j * 0.6, 1.6, x - 0.6 + j * 0.6, 17.6, 13.98), [140, 146, 186], {pl: -1, d, bias: -0.3});
      poly(hall, Q(x - 1.8, 18, x + 1.8, 19.2, 13.9), K.stone2, {pl: 0.3, d});
    });
    poly(hall, Q(-31, 19.2, 31, 20.6, 13.8), K.stone, {pl: 0.4});
    poly(hall, [[-32, 20.6, 13.8], [32, 20.6, 13.8], [0, 27.4, 13.8]], [182, 188, 222], {pl: 0.4, ln: INKL});
    poly(hall, [[-24, 21.4, 13.7], [24, 21.4, 13.7], [0, 25.6, 13.7]], [140, 146, 186], {pl: -1, bias: -0.3});
    // the vault, between the middle columns
    const vt = sg("vault", {anim: "none", keep: true, on: 1}); W.vault = vt; Object.assign(vt, {x: 0, y: 8.5, z: 13.4});
    poly(vt, circ(0, 0, 0.2, 6.4, 6.4, 40, "xy"), K.ink2, {pl: 0.4});
    poly(vt, circ(0, 0, 0, 5.8, 5.8, 40, "xy"), [150, 156, 190], {pl: 0.5, ln: INKL, ht: {c: "dark", s: 0.5, g: [-3, 3, 0, 4, -4, 0], mode: "rad", r: [0.1, 0.8], a: 0.5, cap: 1200, max: 12}});
    poly(vt, circ(0, 0, -0.05, 2.2, 2.2, 28, "xy"), [110, 116, 156], {pl: 0.4, ln: INKL, bias: -0.3});
    for (let j = 0; j < 6; j++){ const a = j / 6 * TAU; poly(vt, bar(Math.cos(a) * 0.6, Math.sin(a) * 0.6, Math.cos(a) * 3.6, Math.sin(a) * 3.6, 0.36, -0.1), K.ink1, {bias: -0.6}); poly(vt, circ(Math.cos(a) * 3.7, Math.sin(a) * 3.7, -0.12, 0.42, 0.42, 10, "xy"), K.gold, {bias: -0.7, em: 0.3}); }
    for (let j = 0; j < 16; j++){ const a = j / 16 * TAU; poly(vt, circ(Math.cos(a) * 5.1, Math.sin(a) * 5.1, -0.05, 0.2, 0.2, 8, "xy"), K.ink2, {bias: -0.4, pl: -1}); }
    // language lanes: small balloons streaming into the vault
    const ln = sg("lanes", {anim: "none"});
    ln.extra = list => { const p = proj(0, 8, 0); if (p) custom(list, p[2], 1, drawLanes); };
    // the answer balloon, and the money an agent moves
    const ans = sg("answer", {anim: "pop"});
    poly(ans, balloonPts(-6.5, 10, 6.4, 3.8, 0), K.paper, {pl: 0.5, ln: INKL});
    const acts = sg("accounts", {anim: "rise", stag: 0.5});
    [[1.5, K.cyan], [12.5, K.coral]].forEach((q, j) => {
      const x = q[0];
      poly(acts, QYZ(-1.6, 0, 1.6, 4.2, x + 2.4), mixc(q[1], [0, 0, 0], 0.45), {d: j * 0.3, pl: 0.4});
      poly(acts, Q(x - 2.4, 0, x + 2.4, 4.2, -1.6), q[1], {d: j * 0.3, pl: 0.5, ln: INKL, ht: {c: "dark", s: 0.45, g: [x, 4.2, -1.6, x, 0, -1.6], r: [0, 0.6], a: 0.45, cap: 600, max: 12}});
      poly(acts, Q(x - 1.6, 2.6, x + 1.6, 3.2, -1.62), K.ink1, {d: j * 0.3, bias: -0.5});
      poly(acts, QXZ(x - 2.4, -1.6, x + 2.4, 1.6, 4.2), mixc(q[1], [255, 255, 255], 0.3), {d: j * 0.3});
    });
    W.bal = []; for (let j = 0; j < 5; j++) W.bal.push(poly(acts, Q(0, 0, 1, 1, -1.64), K.ink1, {pl: -1, bias: -0.6, d: 0.3}));
    const coin = sg("coin", {anim: "pop"}); W.coin = coin;
    poly(coin, circ(0, 0, 0, 0.9, 0.9, 20, "xy"), K.gold, {pl: 0.6, ln: INKL, em: 0.35});
    poly(coin, circ(0, 0, -0.02, 0.55, 0.55, 16, "xy"), [224, 150, 30], {bias: -0.3});
    coin.update = T => { const t = ease3(clamp(FIN.coin, 0, 1)); coin.x = lerp(1.5, 12.5, t); coin.y = 5.4 + Math.sin(t * PI) * 3.2; coin.z = -1.8; coin.roll = t * TAU; };
    ssh("panel", {src: "finance-panel", alt: "Douglas Hamilton, Daniela Mineiro and Carlos Coto on stage under the slide From answering to acting: agentic voice AI in regulated finance", cap: "From answering to acting, 10:45 AM", w: 6.2, pw: 380, x: -15, y: 8.6, z: 1, yaw: 0.22, roll: -0.025});
    // content problem, controls problem
    ssh("content", {cls: "card prob", w: 9.4, h: 8.2, pw: 470, x: -5.6, y: 8.6, z: -2.5, yaw: 0.12, roll: -0.012, inYaw: 0.9,
      html: '<span class="kk">An agent that answers</span><h5>is a content problem.</h5><ul><li>Is it accurate?</li><li>Is it compliant?</li><li>Does it sound like us?</li></ul>'});
    ssh("controls", {cls: "card prob ctl", w: 9.4, h: 8.2, pw: 470, x: 5.6, y: 8.6, z: -2.5, yaw: -0.12, roll: 0.012, inYaw: -0.9,
      html: '<span class="kk">An agent that acts</span><h5>is a controls problem.</h5><ul><li>Who authorized this?</li><li>How do we know who’s calling?</li><li>What’s the limit, and where’s the evidence?</li></ul>'});
    // two ways to be served: a phone that finishes the job, a person with an agent at their side
    const two = sg("two", {anim: "rise", stag: 0.5});
    poly(two, rrect(-10.4, 2.2, -5.6, 10.6, 0.7, 0), K.ink3, {pl: 0.5, ln: INKL});
    poly(two, rrect(-9.9, 3.4, -6.1, 9.6, 0.3, -0.05), K.cyan, {em: 0.4, bias: -0.3, ht: {c: "dark", s: 0.4, g: [-8, 9.6, 0, -8, 3.4, 0], r: [0, 0.6], a: 0.4, cap: 400, max: 10}});
    poly(two, [[-9.0, 6.6, -0.1], [-8.4, 6.0, -0.1], [-6.9, 7.6, -0.1], [-6.5, 7.2, -0.1], [-8.4, 5.2, -0.1], [-9.4, 6.2, -0.1]], K.paper, {bias: -0.6, d: 0.3});
    figure(two, 8, 2.2, 0, 2.4, K.lilac, {pl: 0.5, d: 0.4});
    poly(two, arcb(8, 7.0, 0.85, 1.05, 0.15, PI - 0.15, -0.05, 10), K.ink1, {bias: -0.5, d: 0.5});
    poly(two, bar(7.2, 6.4, 6.7, 5.6, 0.16, -0.06), K.ink1, {bias: -0.5, d: 0.5});
    W.spark = poly(two, [[11.6, 9.8, -0.05], [12.0, 8.8, -0.05], [13.0, 8.4, -0.05], [12.0, 8.0, -0.05], [11.6, 7.0, -0.05], [11.2, 8.0, -0.05], [10.2, 8.4, -0.05], [11.2, 8.8, -0.05]], K.gold, {em: 0.8, d: 0.7, bias: -0.3});
    poly(two, QXZ(-12, -2, 12, 2, 2.15), K.ink2, {pl: -1, d: 0});
    // the handoff: a baton from the agent's hand to a person's, and a stopwatch on it
    const ho = sg("handoff", {anim: "pop", stag: 0.4});
    poly(ho, bar(-16, 5, -4.6, 5.6, 1.1, 0), K.lilac, {pl: 0.5, ln: INKL});
    poly(ho, rrect(-5.2, 4.4, -3.4, 6.6, 0.3, -0.02), [172, 180, 232], {pl: 0.5, ln: INKL, bias: -0.3});
    poly(ho, bar(16, 5, 4.6, 5.6, 1.1, 0), K.wood, {pl: 0.5, ln: INKL});
    poly(ho, rrect(3.4, 4.4, 5.2, 6.6, 0.4, -0.02), K.woodL, {pl: 0.5, ln: INKL, bias: -0.3});
    W.baton = poly(ho, Q(0, 0, 1, 1, -0.2), K.gold, {pl: 0.5, em: 0.5, ln: INKL, bias: -1});
    poly(ho, circ(0, 12.2, 0.4, 3.2, 3.2, 36, "xy"), K.paper, {pl: 0.6, ln: INKL, d: 0.3});
    poly(ho, Q(-0.5, 15.3, 0.5, 16.2, 0.42), K.ink1, {d: 0.3});
    for (let j = 0; j < 12; j++){ const a = j / 12 * TAU; poly(ho, bar(Math.sin(a) * 2.5, 12.2 + Math.cos(a) * 2.5, Math.sin(a) * 2.9, 12.2 + Math.cos(a) * 2.9, 0.14, 0.35), K.ink1, {d: 0.35, bias: -0.3, pl: -1}); }
    W.hand = poly(ho, Q(0, 0, 1, 1, 0.3), K.coral, {d: 0.4, bias: -0.6, pl: -1});
    W.arc = poly(ho, Q(0, 0, 1, 1, 0.32), K.gold, {d: 0.4, bias: -0.4, pl: -1, a: 0.6});
  },
  beats: {
    "fin-in": {cam: look(0, 10, 4, 0.0, -0.04, 50, {oy: -0.08, creep: {dist: "-=5"}}), show: [], focus: 46},
    "fin-stat": {cam: look(0, 9, 8, 0.0, 0.0, 28, {oy: -0.1, pd: 0.9, creep: {dist: "-=2"}}), show: ["lanes"], focus: 28},
    "fin-wave": {cam: look(-1, 5.9, 0, 0.1, -0.04, 27, {oy: -0.12, pd: 1.15, creep: {yaw: "-=0.05"}}), show: ["panel", "answer", "accounts", "coin"], at: {panel: 0.4, answer: 0.8, accounts: 1.0, coin: 1.4}, focus: 27},
    "fin-verb": {cam: look(0, 8.4, -2.5, 0.0, 0.0, 22, {oy: -0.12, pd: 0.85}), show: ["content", "controls"], at: {content: 0.5, controls: 1.6}, focus: 20},
    "fin-quote": {cam: look(0, 4.4, 0, 0.0, -0.02, 36, {oy: -0.17, pd: 1.0, creep: {dist: "-=2"}}), show: ["two"], at: {two: 0.3}, focus: 30},
    "fin-handoff": {cam: look(0, 8.6, 0, 0.0, 0.0, 26, {oy: -0.14, pd: 0.8, creep: {dist: "-=2"}}), show: ["handoff"], at: {handoff: 0.3}, focus: 26}
  },
  state(id, d){
    G.killTweensOf(FIN); G.killTweensOf(W.vault);
    const va = id === "fin-handoff" ? 0.22 : 1; if (d) G.to(W.vault, {a: va, duration: 1.2}); else W.vault.a = va;
    if (id === "fin-wave"){ FIN.coin = 0; if (d) G.to(FIN, {coin: 1, duration: 1.6, delay: 6, ease: "power2.inOut", onStart: () => sfx("snap", 0.7)}); else FIN.coin = 1; }
    if (id === "fin-handoff"){ FIN.bat = 0; FIN.watch = 0; if (d){ G.to(FIN, {bat: 1, duration: 1.3, delay: 2.4, ease: "power2.inOut"}); G.to(FIN, {watch: 1, duration: 1.3, delay: 2.4, ease: "none"}); } else { FIN.bat = 1; FIN.watch = 1; } }
  },
  update(T, dt, id){
    const P = SCN.BANK.P;
    W.vault.roll = 0.15 * Math.sin(T * 0.2) + (id === "fin-wave" ? FIN.coin * 0.6 : 0);
    FIN.flow += dt;
    const bl = id === "fin-wave" ? 1 : 0;
    W.bal.forEach((b, j) => { const h = (0.5 + j * 0.35) * clamp(T % 6 / 2, 0, 1) * bl; setPts(b, Q(-0.3 + j * 0.65, 0.5, 0.15 + j * 0.65, 0.5 + h, -1.64)); });
    if (id === "fin-wave" && P.accounts.on > 0.9){ tag(-6.5, 12, 0, "ANSWERED QUESTIONS", {s: 1, bg: K.lilac, dy: -0.8}); tag(1.5, 4.4, -1.6, "CHECKS THE BALANCE", {s: 1, dy: PORT() ? -1.2 : -2.6, dx: PORT() ? -0.6 : 0}); if (FIN.coin > 0.5) tag(12.5, 4.4, -1.6, "MOVES THE MONEY", {s: 1, dy: -2.6, big: true}); }
    if (id === "fin-stat" && P.lanes.on > 0.9){ tag(-13, 5.5, 6.3, "PORTUGUESE", {s: 1, dy: 0.9, bg: K.gold}); tag(-13, 8.4, 6.3, "ENGLISH", {s: 1, dy: 0.9, bg: K.cyan}); tag(-13, 11.4, 6.3, "SPANISH", {s: 1, dy: -0.9, bg: K.coral}); }
    if (id === "fin-quote" && P.two.on > 0.9){ tag(-8, 10.8, 0, "FULL SELF-SERVICE", {s: 1, dy: -0.8, bg: K.cyan}); tag(8, PORT() ? 2.2 : 10.6, 0, "HUMAN BEINGS POWERED BY AGENTS", {s: 1, dy: PORT() ? 1.2 : -0.8}); }
    // the baton passes; the watch measures it
    const bt = ease3(FIN.bat), bx = lerp(-4.3, 4.3, bt), by = 5.5 + Math.sin(bt * PI) * 1.6;
    setPts(W.baton, bar(bx - 0.35, by - 1.4, bx + 0.35, by + 1.4, 0.5, -0.2));
    const a = FIN.watch * TAU * 0.92 + (id === "fin-handoff" && FIN.watch >= 1 ? 0 : 0);
    setPts(W.hand, bar(0, 12.2, Math.sin(a) * 2.6, 12.2 + Math.cos(a) * 2.6, 0.22, 0.3));
    const arc = [[0, 12.2, 0.32]]; for (let i = 0; i <= 20; i++){ const q = i / 20 * a; arc.push([Math.sin(q) * 2.2, 12.2 + Math.cos(q) * 2.2, 0.32]); } setPts(W.arc, arc.length > 2 ? arc : [[0, 12.2, 0.32], [0, 12.3, 0.32], [0.01, 12.3, 0.32]]);
    if (id === "fin-handoff" && P.handoff.on > 0.9){ tag(0, 7.4, 0, "THE HUMAN HANDOFF", {s: 1, dy: -1.4, bg: K.lilac}); if (FIN.watch >= 0.99) tag(3.6, 14.6, 0.3, "MEASURE IT", {s: 1, dx: 1.2, dy: -0.4, big: true}); }
  },
  puck(id){ return id === "fin-wave" ? [-6.5, 10, -0.3] : id === "fin-stat" ? [0, 8.5, 12.6] : null; }
});
// a steady stream of small balloons in three lanes, into the vault: 2 million a month, give or take
function drawLanes(){
  const P = SCN.BANK.P; if (P.lanes.on < 0.01) return;
  const cols = [K.gold, K.cyan, K.coral], t = FIN.flow;
  ctx.save(); ctx.globalAlpha = P.lanes.on;
  for (let l = 0; l < 3; l++){
    const y0 = 4.4 + l * 4, base = cols[l];
    for (let k = 0; k < 26; k++){
      const u = ((k / 26 + t * (0.05 + l * 0.008)) % 1), side = k % 2 ? -1 : 1, x = side * lerp(26, 1.5, u), y = lerp(y0, 8.5, u * u), z = lerp(4, 13, u * u);
      const p = proj(x, y, z); if (!p) continue;
      const s = CB.F / p[2] * (1 - u * 0.7), w = 0.9 * s, h = 0.6 * s;
      ctx.fillStyle = rgbs(base); ctx.beginPath(); ctx.ellipse(p[0], p[1], w, h, 0, 0, TAU); ctx.moveTo(p[0] - w * 0.4, p[1] + h * 0.6); ctx.lineTo(p[0] - w * 0.7, p[1] + h * 1.4); ctx.lineTo(p[0] - w * 0.05, p[1] + h * 0.8); ctx.fill();
    }
  }
  ctx.restore();
}

/* ── 06 · The 360-degree cost: eleven stations in a ring, and the camera turns all the way round ── */
const RS = 11, RR = 30, RA = k => k / RS * TAU;
const ST6 = ["cost-hidden", "cost-demand", "cost-moves", "cost-bank", "cost-stat", "cost-tools", "cost-purpose", "cost-spec", "cost-audit", "cost-talent", "cost-posture"];
const C6 = {spike: 0, tilt: -0.32, conv: 0};
function station(k, o){ const a = RA(k); return sg("st" + k, Object.assign({anim: "rise", stag: 0.55, x: Math.sin(a) * RR, z: Math.cos(a) * RR, yaw: a, keep: true, on: 1}, o || {})); }
const camSt = (k, o) => { const a = RA(k); return Object.assign({tx: Math.sin(a) * RR, ty: 5.4, tz: Math.cos(a) * RR, yaw: a, pitch: -0.06, dist: 17, fov: 48, oy: -0.14, pd: 0.85, creep: {dist: "-=1.2"}}, o || {}); };
scene("RING", {
  look: {bg: [14, 12, 26], haze: [40, 34, 64], fogNear: 30, fogFar: 120, fogMax: 0.6, glow: 0.9},
  build(P){
    const fl = sg("floor", {anim: "none", keep: true, on: 1});
    poly(fl, circ(0, 0, 0, 72, 72, 72, "xz"), [30, 26, 52], {lay: -4, pl: -1, fog: 0.4, ht: {c: [60, 52, 100], s: 0.9, g: [0, 0, 0, 40, 0, 0], mode: "rad", r: [0.2, 0.9], a: 0.7, cap: 2400, max: 18}});
    poly(fl, ringXZ(0, 0.02, 0, RR - 4.4, RR + 4.4, 72), [44, 38, 76], {lay: -3, pl: -1});
    poly(fl, ringXZ(0, 0.04, 0, RR - 4.4, RR - 4.1, 72), K.gold, {lay: -2, pl: -1, em: 0.3});
    for (let k = 0; k < 36; k++){ const a = k / 36 * TAU; poly(fl, ringXZ(0, 0.05, 0, 3, 3.4, 2, a, a + 0.08), K.lilac, {lay: -2, pl: -1, a: 0.7}); }
    poly(fl, circ(0, 0.05, 0, 1.2, 1.2, 20, "xz"), K.gold, {lay: -2, pl: -1, em: 0.5});
    // 0 · the hidden costs: the tip above the floor, the rest beneath it
    let g = station(0);
    poly(g, [[-5.5, 0, 0], [-2.6, 4.6, 0], [-0.8, 3.2, 0], [0.6, 6.4, 0], [3.4, 2.2, 0], [5.2, 0, 0]], [226, 236, 252], {pl: 0.5, ln: INKL, ht: {c: [140, 170, 230], s: 0.4, g: [0, 6, 0, 4, 0, 0], r: [0, 0.6], a: 0.6, cap: 600, max: 12}});
    poly(g, [[-5.5, 0, 0.02], [5.2, 0, 0.02], [9.4, -4.2, 0.02], [6.4, -9.6, 0.02], [-2.4, -11.4, 0.02], [-9.6, -6.8, 0.02]], [64, 104, 196], {pl: 0.5, ln: INKL, a: 0.85, ht: {c: [30, 50, 120], s: 0.5, g: [0, 0, 0, 0, -11, 0], r: [0.1, 0.8], a: 0.7, cap: 900, max: 14}});
    poly(g, Q(-12, -0.12, 12, 0.12, -0.05), K.cyan, {em: 0.5, pl: -1, bias: -0.5});
    // 1 · when demand explodes: tickets stacked into bars
    g = station(1); W.spk = [];
    for (let j = 0; j < 9; j++){ const x = -6 + j * 1.5; W.spk.push(poly(g, Q(x - 0.55, 0, x + 0.55, 1, 0), j > 5 ? K.coral : K.lilac, {pl: 0.5, ln: INK1, d: j * 0.05, ht: {c: "dark", s: 0.35, g: [x, 6, 0, x, 0, 0], r: [0, 0.5], a: 0.4, ang: 0, cap: 300, sq: true, max: 10}})); }
    poly(g, Q(-7.2, -0.1, 7.4, 0.12, -0.02), K.ink4, {pl: -1});
    // 2 · it moves, and it multiplies: one box goes in, three come out
    g = station(2); W.conv = [];
    poly(g, Q(-8, 1.6, -0.8, 2.1, 0), K.ink4, {pl: 0.3}); poly(g, [[0.8, 1.9, 0], [8, 0.4, 0], [8, 0.9, 0], [0.8, 2.4, 0]], K.ink4, {pl: 0.3});
    poly(g, [[0.8, 3.2, 0], [8, 3.4, 0], [8, 3.9, 0], [0.8, 3.7, 0]], K.ink4, {pl: 0.3}); poly(g, [[0.8, 4.9, 0], [8, 6.4, 0], [8, 6.9, 0], [0.8, 5.4, 0]], K.ink4, {pl: 0.3});
    poly(g, Q(-1.1, 0, -0.5, 6.6, -0.05), K.gold, {em: 0.5, pl: 0.4}); poly(g, Q(0.5, 0, 1.1, 6.6, -0.05), K.gold, {em: 0.5, pl: 0.4}); poly(g, Q(-1.1, 6.2, 1.1, 6.8, -0.05), K.gold, {em: 0.5, pl: 0.4});
    for (let j = 0; j < 10; j++) W.conv.push(poly(g, Q(0, 0, 1, 1, -0.2), j < 3 ? K.cyan : K.coral, {pl: 0.5, ln: INK1, bias: -1}));
    // 3 · in a bank: the hard calls left for people
    g = station(3);
    poly(g, Q(-2.4, 2.4, 6.2, 2.9, 0), K.wood2, {pl: 0.4}); poly(g, Q(-2, 0, -1.5, 2.4, 0.1), K.wood3, {}); poly(g, Q(5.3, 0, 5.8, 2.4, 0.1), K.wood3, {});
    figure(g, 0.6, 0, 0.6, 1.7, K.lilac, {pl: 0.5});
    [[2.2, 2.9, 3.4, 2.4, K.coral], [3.0, 5.3, 2.6, 2.0, K.gold], [6.6, 0, 3.2, 3.0, [214, 110, 160]]].forEach((q, j) => poly(g, Q(q[0], q[1], q[0] + q[2], q[1] + q[3], -0.3), q[4], {pl: 0.5, ln: INKL, d: 0.3 + j * 0.15, bias: -0.5, ht: {c: "dark", s: 0.4, g: [q[0], q[1] + q[3], 0, q[0], q[1], 0], r: [0, 0.5], a: 0.4, cap: 300, max: 10}}));
    for (let j = 0; j < 14; j++){ const x = -9 + (j % 7) * 0.9, y = 0.4 + Math.floor(j / 7) * 0.8; poly(g, Q(x, y, x + 0.7, y + 0.6, 0.4), K.cyan, {pl: -1, a: 0.8, d: 0.1 + j * 0.02}); }
    // 4 · 90% and more: a dial
    g = station(4);
    for (let j = 0; j < 20; j++){ const a0 = PI - j / 20 * PI, a1 = PI - (j + 0.85) / 20 * PI; poly(g, arcb(0, 1.4, 4.2, 5.6, a1, a0, 0, 3), j >= 18 ? K.gold : mixc(K.ink4, K.cyan, j / 20), {pl: 0.4, d: j * 0.02, em: j >= 18 ? 0.5 : 0}); }
    W.needle = poly(g, Q(0, 0, 1, 1, -0.1), K.paper, {pl: 0.5, ln: INKL, bias: -0.8}); poly(g, circ(0, 1.4, -0.12, 0.55, 0.55, 14, "xy"), K.ink1, {bias: -1});
    // 5 · the right tools: a pegboard
    g = station(5);
    poly(g, Q(-6, 0.6, 6, 8.6, 0), [70, 58, 110], {pl: 0.4, ln: INKL, ht: {c: [40, 30, 70], s: 0.6, g: [0, 0, 0, 0, 1, 0], r: [0.5, 0.5], a: 1, cap: 500, max: 12}});
    poly(g, [[-4.6, 7.2, -0.1], [-3.6, 7.8, -0.1], [-3.3, 7.1, -0.1], [-2.6, 7.0, -0.1], [-1.4, 3.0, -0.1], [-2.2, 2.8, -0.1], [-3.1, 6.4, -0.1], [-4.0, 6.0, -0.1]], [186, 194, 224], {bias: -0.5, ln: INK1});
    poly(g, Q(-0.6, 2.2, -0.1, 7.2, -0.1), K.wood, {bias: -0.5, ln: INK1}); poly(g, Q(-1.5, 6.6, 0.8, 7.8, -0.11), [150, 156, 186], {bias: -0.6, ln: INK1});
    poly(g, Q(1.6, 4.6, 2.3, 7.6, -0.1), K.coral, {bias: -0.5, ln: INK1}); poly(g, [[1.8, 4.6, -0.1], [2.1, 4.6, -0.1], [2.0, 2.2, -0.1]], [186, 194, 224], {bias: -0.5});
    poly(g, [[3.0, 7.4, -0.1], [5.4, 7.4, -0.1], [5.4, 2.4, -0.1], [3.0, 3.4, -0.1]], [186, 194, 224], {bias: -0.5, ln: INK1}); poly(g, Q(3.0, 7.0, 5.4, 7.9, -0.11), K.gold, {bias: -0.6});
    // 6 · purpose: a compass that points past the tools
    g = station(6);
    poly(g, circ(0, 4.6, 0, 4, 4, 36, "xy"), K.paper, {pl: 0.5, ln: INKL, ht: {c: [200, 190, 170], s: 0.4, g: [0, 4.6, 0, 4, 4.6, 0], mode: "rad", r: [0, 0.6], a: 0.6, cap: 600, max: 10}});
    for (let j = 0; j < 8; j++){ const a = j / 8 * TAU; poly(g, bar(Math.sin(a) * 3.1, 4.6 + Math.cos(a) * 3.1, Math.sin(a) * 3.7, 4.6 + Math.cos(a) * 3.7, j % 2 ? 0.1 : 0.22, -0.05), K.ink1, {bias: -0.3, pl: -1}); }
    W.comp = poly(g, Q(0, 0, 1, 1, -0.1), K.coral, {pl: 0.5, ln: INK1, bias: -0.6}); W.comp2 = poly(g, Q(0, 0, 1, 1, -0.1), K.ink3, {pl: 0.5, ln: INK1, bias: -0.6});
    poly(g, [[5.8, 9.4, 0], [6.2, 8.4, 0], [7.2, 8.2, 0], [6.2, 7.8, 0], [5.8, 6.8, 0], [5.4, 7.8, 0], [4.4, 8.2, 0], [5.4, 8.4, 0]], K.gold, {em: 0.9, pl: 0.3});
    // 7 · the harness: the AI in the middle, the specs, tests and guardrails around it
    g = station(7);
    W.core = poly(g, circ(0, 4.6, 0, 1.8, 1.8, 28, "xy"), K.cyan, {em: 0.8, pl: 0.4});
    [[-4.6, 0.6, -4.2, 8.6], [4.2, 0.6, 4.6, 8.6], [-4.6, 8.2, 4.6, 8.6], [-4.6, 0.6, 4.6, 1.0]].forEach(r => poly(g, Q(r[0], r[1], r[2], r[3], -0.2), K.gold, {pl: 0.4, d: 0.3, em: 0.3}));
    for (let j = 0; j < 4; j++) poly(g, Q(-4.2, 2.4 + j * 1.6, 4.2, 2.6 + j * 1.6, -0.22), K.gold, {pl: -1, a: 0.45, d: 0.4 + j * 0.05});
    poly(g, Q(-9.4, 1.6, -5.6, 7.4, 0.2), [66, 120, 210], {pl: 0.5, ln: INKL, d: 0.5}); for (let j = 0; j < 5; j++) poly(g, Q(-9, 6.6 - j, -6 - (j % 2) * 0.8, 6.8 - j, 0.18), [200, 220, 255], {pl: -1, bias: -0.5, d: 0.55});
    poly(g, Q(5.6, 1.6, 9.4, 7.4, 0.2), K.paper, {pl: 0.5, ln: INKL, d: 0.6}); for (let j = 0; j < 4; j++){ poly(g, Q(6, 6.4 - j * 1.3, 6.6, 7.0 - j * 1.3, 0.18), K.ink1, {bias: -0.5, d: 0.65}); poly(g, Q(7, 6.6 - j * 1.3, 9, 6.8 - j * 1.3, 0.18), [150, 156, 186], {bias: -0.5, d: 0.65}); }
    // 8 · an auditor can read it: the spec, magnified
    g = station(8);
    poly(g, Q(-5, 0.8, 5, 8.4, 0), [52, 100, 196], {pl: 0.5, ln: INKL, ht: {c: [90, 140, 230], s: 0.5, g: [0, 0, 0, 0, 1, 0], r: [0.4, 0.4], a: 0.5, sq: true, cap: 400, max: 10}});
    for (let j = 0; j < 6; j++) poly(g, Q(-4.2, 7.2 - j * 1.05, (j % 3 === 2 ? 1 : 4.2), 7.45 - j * 1.05, -0.03), j === 3 ? K.gold : [214, 230, 255], {pl: -1, bias: -0.4, em: j === 3 ? 0.4 : 0});
    poly(g, arcb(1.4, 4.2, 2.2, 2.55, 0, TAU, -1.2, 36), K.ink0, {pl: 0.5, d: 0.4}); poly(g, circ(1.4, 4.2, -1.18, 2.2, 2.2, 36, "xy"), [255, 255, 255], {a: 0.12, pl: -1, noocc: true, d: 0.4}); poly(g, bar(3.2, 2.4, 5.4, 0.2, 0.55, -1.2), K.ink0, {pl: 0.5, d: 0.4});
    // 9 · boldness and humility: a balance
    g = station(9); W.scale = g;
    poly(g, [[-1.2, 0, 0], [1.2, 0, 0], [0, 5.6, 0]], K.ink4, {pl: 0.5, ln: INKL});
    W.beam = poly(g, Q(0, 0, 1, 1, -0.1), K.paper, {pl: 0.5, ln: INKL, bias: -0.4});
    W.pans = [0, 1].map(j => poly(g, Q(0, 0, 1, 1, -0.15), j ? K.lilac : K.coral, {pl: 0.5, ln: INKL, bias: -0.5}));
    W.strings = [0, 1, 2, 3].map(() => poly(g, Q(0, 0, 1, 1, -0.12), K.lilac, {pl: -1, bias: -0.45, a: 0.8}));
    // 10 · the posture: one kiosk, its scope drawn round it
    g = station(10); g.heads = []; g.scr = []; g.bars = []; g.btn = []; W.k6 = g;
    kiosk(g, 0, 0, 2);
    for (let j = 0; j < 30; j++){ const a = j / 30 * TAU; poly(g, ringXZ(0, 0.06, -1, 4.6, 5.0, 2, a, a + 0.12), K.gold, {pl: -1, em: 0.4, d: j / 30}); }
    ssh("photo6", {src: "scale-panel", alt: "Matt Yanchyshyn, Yael Taqqu and Ashish Uchil on stage under the slide What it takes to scale AI across the enterprise", cap: "What it takes to scale AI, 11:55 AM", w: 7.4, pw: 480, x: 10.2, y: 3.6, z: Math.cos(RA(0)) * RR - 1, yaw: RA(0) - 0.3, roll: 0.02});
  },
  beats: Object.assign({"cost-in": {cam: {tx: 0, ty: 2, tz: 0, yaw: 0.4, pitch: -0.8, dist: 86, fov: 46, oy: -0.08, pd: 0.75, creep: {yaw: "+=0.3"}}, show: [], focus: 60}},
    ...ST6.map((id, k) => ({[id]: {cam: camSt(k, id === "cost-hidden" ? {ty: 1.4, dist: 25, tx: 2.2} : id === "cost-posture" ? {ty: 4.4, dist: 21} : id === "cost-purpose" ? {ty: 4.8} : id === "cost-stat" ? {ty: 3.6} : {}), show: id === "cost-hidden" ? ["photo6"] : [], focus: 17}})),
    {"cost-bold": {cam: camSt(9, {dist: 11.5, ty: 4.6, creep: {dist: "-=0.6"}}), show: [], focus: 11}}),
  state(id, d){
    G.killTweensOf(C6);
    if (id === "cost-demand"){ C6.spike = 0; if (d) G.to(C6, {spike: 1, duration: 2.2, delay: 5, ease: "power3.in"}); else C6.spike = 1; }
    const tilt = id === "cost-bold" || id === "cost-posture" ? 0 : -0.32;
    if (d) G.to(C6, {tilt, duration: 2.4, delay: id === "cost-bold" ? 0.8 : 0, ease: "elastic.out(1, 0.5)"}); else C6.tilt = tilt;
  },
  move(i, from){ // turn on the spot to the next station: the long way round only for the overview
    const id = BEATS[i].id; if (!ST6.concat(["cost-bold"]).includes(id) || !ST6.concat(["cost-bold"]).includes(BEATS[from].id)) return null;
    const d = dur(2.4); applyState(id, d); camTo(CAM[id], d, "power2.inOut"); sfx("whoosh", 0.7); sfx("land", 0.45, d - 0.3); return d;
  },
  update(T, dt, id){
    const P = SCN.RING.P;
    W.spk.forEach((b, j) => { const x = -6 + j * 1.5, h = 0.8 + j * 0.25 + (j > 5 ? C6.spike * (j - 5) * 1.9 : 0) + 0.12 * Math.sin(T * 2 + j); setPts(b, Q(x - 0.55, 0, x + 0.55, h, 0)); });
    C6.conv = (C6.conv + dt * 0.18) % 1;
    W.conv.forEach((b, j) => {
      let x, y;
      if (j < 3){ const u = (C6.conv + j / 3) % 1; x = lerp(-7.4, -1.4, u); y = 2.1; }
      else { const lane = (j - 3) % 3, u = (C6.conv + Math.floor((j - 3) / 3) / 3 + lane * 0.1) % 1; x = lerp(1.4, 7.6, u); y = [lerp(2.4, 0.9, u), lerp(3.7, 3.9, u), lerp(5.4, 6.9, u)][lane]; }
      setPts(b, Q(x - 0.45, y, x + 0.45, y + 0.9, -0.2));
    });
    const na = PI - 0.9 * PI * (id === "cost-stat" ? clamp(HS.n * 1.02, 0, 1) : 0.9);
    setPts(W.needle, bar(0, 1.4, Math.cos(na) * 4.8, 1.4 + Math.sin(na) * 4.8, 0.3, -0.1));
    const ca = (id === "cost-purpose" ? 0.99 : 0.99 + Math.sin(T * 2.3) * 1.4) + Math.sin(T * 0.9) * 0.06;
    setPts(W.comp, [[Math.sin(ca) * 3.2, 4.6 + Math.cos(ca) * 3.2, -0.1], [Math.sin(ca + PI / 2) * 0.45, 4.6 + Math.cos(ca + PI / 2) * 0.45, -0.1], [Math.sin(ca + PI / 2) * -0.45, 4.6 + Math.cos(ca + PI / 2) * -0.45, -0.1]]);
    setPts(W.comp2, [[-Math.sin(ca) * 3.2, 4.6 - Math.cos(ca) * 3.2, -0.1], [Math.sin(ca + PI / 2) * 0.45, 4.6 + Math.cos(ca + PI / 2) * 0.45, -0.1], [Math.sin(ca + PI / 2) * -0.45, 4.6 + Math.cos(ca + PI / 2) * -0.45, -0.1]]);
    W.core.em = 0.5 + 0.6 * VX.e;
    // the balance
    const t = C6.tilt + 0.03 * Math.sin(T * 1.1), c = Math.cos(t), s = Math.sin(t), L = 4.6, ex = [-L * c, 5.6 + L * s], ey = [L * c, 5.6 - L * s];
    setPts(W.beam, bar(ex[0], ex[1], ey[0], ey[1], 0.36, -0.1));
    [ex, ey].forEach((e, j) => { const py = e[1] - 3.2; setPts(W.pans[j], arcb(e[0], py + 0.9, 0, 1.6, PI, TAU, -0.15, 10)); setPts(W.strings[j * 2], bar(e[0], e[1], e[0] - 1.5, py + 0.9, 0.09, -0.12)); setPts(W.strings[j * 2 + 1], bar(e[0], e[1], e[0] + 1.5, py + 0.9, 0.09, -0.12)); });
    const wp = (x, y, z, k) => { const a = RA(k); return [Math.sin(a) * RR + Math.cos(a) * x + Math.sin(a) * z, y, Math.cos(a) * RR - Math.sin(a) * x + Math.cos(a) * z]; };
    const tg = (k, x, y, txt, o) => { if (busy) return; const q = wp(x, y, -0.2, k); tag(q[0], q[1], q[2], txt, Object.assign({s: 1}, o)); };
    if (id === "cost-hidden"){ tg(0, 0.6, 6.4, "THE HIDDEN COSTS OF AI", {dy: -1}); tg(0, -5.2, 1.4, "THE 360-DEGREE COST", {dy: -1.4, dx: -1.6, big: true}); }
    if (id === "cost-demand" && C6.spike > 0.6) tg(1, 6, 9, "WHEN DEMAND EXPLODES", {dy: -0.6, bg: K.coral});
    if (id === "cost-moves"){ tg(2, -4, 2.6, "IT MOVES IT", {bg: K.cyan, dy: -2}); tg(2, 6, 7.2, "SOMETIMES IT MULTIPLIES IT", {dy: -1.2}); }
    if (id === "cost-bank"){ tg(3, 3.9, 5.3, "DISPUTES", {dy: 0, dx: -1.6, bg: K.coral}); tg(3, 4.3, 7.3, "FRAUD", {dy: -0.8}); tg(3, 8.2, 3, "COMPLAINTS", {dy: -1.2, bg: [244, 160, 200]}); tg(3, -6.2, 2.4, "ROUTINE CALLS", {dy: -1.6, bg: K.cyan}); }
    if (id === "cost-tools") tg(5, 0, 9.6, "CHOOSE THE RIGHT TOOLS", {dy: -0.4});
    if (id === "cost-purpose") tg(6, 7.4, 8.2, "PURPOSE", {dy: 0, dx: 1.6, big: true});
    if (id === "cost-spec"){ tg(7, -7.5, 7.6, "SPECS", {dy: -0.8, bg: [140, 180, 255]}); tg(7, 7.5, 7.6, "TESTS", {dy: -0.8, bg: K.paper}); tg(7, 0, 8.8, "GUARDRAILS", {dy: -1.1}); }
    if (id === "cost-audit") tg(8, 1.4, 6.6, "SOMETHING AN AUDITOR CAN READ", {dy: -1.2});
    if (id === "cost-talent" || id === "cost-bold"){ tg(9, ex[0], ex[1] - 3.2, "BOLDNESS", {dy: 1.4, bg: K.coral}); tg(9, ey[0], ey[1] - 3.2, "HUMILITY", {dy: 1.4, bg: K.lilac}); }
    if (id === "cost-posture") tg(10, PORT() ? -4.8 : 4.8, 0.1, "THE QUESTIONS IT CAN ANSWER WELL", {dy: -1.4, dx: PORT() ? -1.2 : 1.6});
    // the posture kiosk keeps a live meter
    const g = W.k6;
    for (let j = 0; j < 9; j++){ const xx = -1.05 + j * 0.262, h = 0.1 + 1.4 * (id === "cost-posture" ? histAt(Math.abs(j - 4) * 0.12) : 0.1); setPts(g.bars[2][j], Q(xx - 0.07, 5.5 - h / 2, xx + 0.07, 5.5 + h / 2, -0.05)); }
    g.btn[2].em = 0.3 + 0.8 * VX.e; g.heads[2].c = KHEAD[2]; g.heads[2].em = 0.5;
  },
  puck(id){ if (id === "cost-in") return [0, 1.4, 0]; if (id !== "cost-posture") return null; const a = RA(10); return [Math.sin(a) * (RR - 0.4), 3.65, Math.cos(a) * (RR - 0.4)]; }
});

/* ── 07 · The drop: twelve covers in a crate, pinned to a wall, sorted by their stickers ── */
// the covers are the v1 art, redrawn as inline SVG: a motif, the catalogue line, the title, the sticker
const STK = {"Live": {bg: "#2fd36b", fg: "#06240f", l: ["LIVE", "NOW"]}, "Early access": {bg: "#ffd23f", fg: "#2a1f00", l: ["EARLY", "ACCESS"]}, "Preview": {bg: "#2cc8e6", fg: "#052129", l: ["PRE-", "VIEW"]}, "Roadmap": {bg: "#ffffff", fg: "#121530", l: ["ROAD", "MAP"], dash: true}, "Signed": {bg: "#ff6fae", fg: "#2a0c1a", l: ["SIGNED"]}};
const CLINES = {realtime: [["Eleven", "Realtime"]], engine: [["Interaction", "Engine"], 27], custom: [["Custom", "Models"]], partners: [["Partners +", "Marketplace"], 26], nvidia: [["NVIDIA", "Expansion"], 28], mckinsey: [["McKinsey", "Alliance"], 28], impact: [["Impact", "Program"]]};
const p2 = n => String(n).padStart(2, "0");
function sinePath(amp, ph, cyc){ let d = ""; for (let x = 20; x <= 280; x += 5){ const y = 136 + amp * Math.sin((x - 20) / 260 * PI * 2 * cyc + ph); d += (x === 20 ? "M" : "L") + x + " " + y.toFixed(1); } return d; }
const MOTIF = {
  s2s: c => { let b = ""; [10, 22, 34, 18, 28].forEach((h, i) => b += `<rect x="${52 + i * 16}" y="${104 - h / 2}" width="7" height="${h}" rx="3.5" fill="${c.bg}"/>`);
    return `<rect x="24" y="72" width="140" height="64" rx="32" fill="${c.fg}"/><path d="M56 132l-14 28 36-24z" fill="${c.fg}"/>${b}<rect x="136" y="126" width="140" height="64" rx="32" fill="${c.ac}"/><path d="M244 186l14 24-34-18z" fill="${c.ac}"/><path d="M156 84l-26 50h22l-14 42 42-58h-22l16-34z" fill="${c.ac}" stroke="${c.fg}" stroke-width="4" stroke-linejoin="round"/>`; },
  scribe: c => { let s = ""; [18, 40, 66, 92, 70, 46, 82, 30, 54, 22].forEach((h, i) => s += `<rect x="${26 + i * 12}" y="${132 - h / 2}" width="7" height="${h}" rx="3.5" fill="${c.fg}"/>`);
    s += `<rect x="152" y="84" width="5" height="96" fill="${c.ac}"/>`; [104, 84, 98, 60].forEach((w, i) => s += `<rect x="168" y="${94 + i * 22}" width="${w}" height="10" rx="5" fill="${c.fg}"/>`); return s; },
  waves: c => `<path d="${sinePath(48, 0, 1.5)}" stroke="${c.ac}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${sinePath(30, 1.3, 2)}" stroke="${c.fg}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${sinePath(14, 2.6, 3)}" stroke="${c.fg}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`,
  router: c => `<path d="M24 140H104" stroke="${c.fg}" stroke-width="12" stroke-linecap="round"/><path d="M126 140C176 140 184 96 262 96" stroke="${c.fg}" stroke-width="4" fill="none"/><path d="M126 140H262" stroke="${c.fg}" stroke-width="7" fill="none"/><path d="M126 140C176 140 184 186 262 186" stroke="${c.ac}" stroke-width="12" fill="none"/><circle cx="114" cy="140" r="18" fill="${c.ac}"/><circle cx="114" cy="140" r="7" fill="${c.bg}"/><circle cx="266" cy="96" r="7" fill="${c.fg}"/><circle cx="266" cy="140" r="8" fill="${c.fg}"/><circle cx="266" cy="186" r="10" fill="${c.ac}"/>`,
  checklist: c => { let s = ""; for (let i = 0; i < 5; i++) s += `<circle cx="${40 + i * 28}" cy="82" r="12" fill="${i % 2 ? c.ac : c.fg}"/>`;
    [170, 132, 152].forEach((w, i) => { const y = 118 + i * 30, done = i < 2; s += `<rect x="26" y="${y}" width="20" height="20" rx="4" fill="${done ? c.fg : "none"}" stroke="${c.fg}" stroke-width="3"/>`; if (done) s += `<path d="M30 ${y + 10}l5 5 8-10" stroke="${c.bg}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; s += `<rect x="58" y="${y + 6}" width="${w}" height="8" rx="4" fill="${i === 2 ? c.ac : c.fg}"/>`; }); return s; },
  cards: c => { let s = ""; for (let i = 0; i < 4; i++) s += `<rect x="${30 + i * 16}" y="${66 + i * 14}" width="150" height="96" rx="10" fill="${i % 2 ? c.ac : c.fg}" stroke="${c.bg}" stroke-width="3"/>`;
    return s + `<rect x="94" y="122" width="96" height="7" rx="3.5" fill="${c.bg}"/><rect x="94" y="138" width="70" height="7" rx="3.5" fill="${c.bg}"/><rect x="94" y="154" width="84" height="7" rx="3.5" fill="${c.bg}"/>`; },
  loop: c => `<rect x="34" y="82" width="208" height="112" rx="56" fill="none" stroke="${c.fg}" stroke-width="10"/><path d="M150 182l-18 12 18 12z" fill="${c.fg}"/>` + [[34, 138], [138, 82], [242, 138]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="14" fill="${c.ac}" stroke="${c.fg}" stroke-width="5"/>`).join(""),
  dial: c => { let s = ""; const cx = 120, cy = 132; for (let i = 0; i <= 20; i++){ const a = (135 + i * 13.5) * PI / 180, r1 = 74, r2 = i % 5 === 0 ? 92 : 86; s += `<line x1="${(cx + r1 * Math.cos(a)).toFixed(1)}" y1="${(cy + r1 * Math.sin(a)).toFixed(1)}" x2="${(cx + r2 * Math.cos(a)).toFixed(1)}" y2="${(cy + r2 * Math.sin(a)).toFixed(1)}" stroke="${i < 15 ? c.fg : c.ac}" stroke-width="3.5" stroke-linecap="round"/>`; }
    const ia = (135 + 14 * 13.5) * PI / 180; return s + `<circle cx="${cx}" cy="${cy}" r="60" fill="${c.fg}"/><line x1="${cx}" y1="${cy}" x2="${(cx + 46 * Math.cos(ia)).toFixed(1)}" y2="${(cy + 46 * Math.sin(ia)).toFixed(1)}" stroke="${c.ac}" stroke-width="9" stroke-linecap="round"/>`; },
  grid: c => { let s = ""; for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++){ const on = (k * 7 + r * 3) % 5 < 3; s += `<circle cx="${30 + k * 22}" cy="${92 + r * 26}" r="7" fill="${on ? (k === 5 && r === 1 ? c.ac : c.fg) : "none"}" stroke="${c.fg}" stroke-width="2"/>`; } return s; },
  chip: c => { let s = `<rect x="86" y="70" width="128" height="124" rx="12" fill="${c.fg}"/>`; for (let i = 0; i < 6; i++) s += `<rect x="70" y="${80 + i * 19}" width="16" height="8" rx="2" fill="${c.fg}"/><rect x="214" y="${80 + i * 19}" width="16" height="8" rx="2" fill="${c.fg}"/><rect x="${96 + i * 19}" y="194" width="8" height="16" rx="2" fill="${c.fg}"/>`;
    return s + `<text x="150" y="140" text-anchor="middle" style="font:600 19px var(--display)" fill="${c.bg}">ON-PREM</text><rect x="108" y="158" width="84" height="6" rx="3" fill="${c.ac}"/>`; },
  rings: c => `<circle cx="112" cy="136" r="54" fill="none" stroke="${c.fg}" stroke-width="15"/><circle cx="182" cy="136" r="54" fill="none" stroke="${c.ac}" stroke-width="15"/><path d="M150 98a54 54 0 0 1 0 76" fill="none" stroke="${c.fg}" stroke-width="15"/>`,
  mic: c => { let s = `<path d="M98 88a62 62 0 0 0 0 86M78 70a88 88 0 0 0 0 122M202 88a62 62 0 0 1 0 86M222 70a88 88 0 0 1 0 122" stroke="${c.ac}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M112 118v14a38 38 0 0 0 76 0v-14" stroke="${c.fg}" stroke-width="7" fill="none"/><rect x="126" y="62" width="48" height="96" rx="24" fill="${c.fg}"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="136" y="${78 + i * 14}" width="28" height="4" rx="2" fill="${c.bg}"/>`; return s + `<rect x="146" y="168" width="8" height="26" fill="${c.fg}"/><rect x="120" y="192" width="60" height="8" rx="4" fill="${c.fg}"/>`; }
};
function coverSVG(c, i){
  const L = CLINES[c.key] || [[c.t]], lines = L[0], fs = L[1] || 30, y0 = 276 - (lines.length - 1) * fs * 1.04, st = STK[c.status];
  const title = lines.map((ln, k) => `<tspan x="22" y="${(y0 + k * fs * 1.04).toFixed(1)}">${ln}</tspan>`).join("");
  const stl = st.l.map((w, k) => `<tspan x="0" y="${((k - (st.l.length - 1) / 2) * 12 + 4).toFixed(1)}">${w}</tspan>`).join("");
  return `<svg viewBox="0 0 300 300" aria-hidden="true" focusable="false"><rect width="300" height="300" fill="${c.bg}"/>${MOTIF[c.m](c)}` +
    `<text x="22" y="34" style="font:700 11px var(--body);letter-spacing:2px" fill="${c.fg}" opacity=".8">EL · 11.11 · ${p2(i + 1)}</text>` +
    `<text style="font:600 ${fs}px var(--display);letter-spacing:-1.2px" fill="${c.fg}">${title}</text>` +
    `<g transform="translate(250 50) rotate(12)"><circle r="34" fill="${st.bg}"${st.dash ? ` stroke="${st.fg}" stroke-width="2" stroke-dasharray="4 3"` : ""}/><text text-anchor="middle" style="font:700 11px var(--body);letter-spacing:1px" fill="${st.fg}">${stl}</text></g></svg>`;
}
const SORT = ["Live", "Signed", "Early access", "Preview", "Roadmap"], SLAB = {"Live": "LIVE NOW", "Signed": "SIGNED", "Early access": "EARLY ACCESS", "Preview": "PREVIEW", "Roadmap": "ROADMAP"};
const PORT = () => R.cssW < R.cssH;
const CV = {cur: -1};
// where each cover sits for each arrangement
function coverPose(mode, k, focus){
  const c = COVERS[k], j = (rnd(k * 13 + 5) - 0.5);
  if (mode === "crate") return {x: j * 0.3, y: 3.1, z: 0.5 + k * 0.5, yaw: 0, pitch: 0.24, roll: j * 0.05, op: 1};
  if (mode === "wall"){ const n = PORT() ? 3 : 4, col = k % n, row = Math.floor(k / n); return {x: (col - (n - 1) / 2) * 6.2, y: (PORT() ? 23.6 : 17.4) - row * 6.2, z: 6, yaw: 0, pitch: 0, roll: j * 0.05, op: 1}; }
  if (mode === "sort"){
    const ord = COVERS.map((q, i) => i).sort((a, b) => SORT.indexOf(COVERS[a].status) - SORT.indexOf(COVERS[b].status) || a - b), r = ord.indexOf(k);
    if (PORT()) return {x: (r % 3 - 1) * 6.2, y: 23.6 - Math.floor(r / 3) * 6.2, z: 6, yaw: 0, pitch: 0, roll: j * 0.04, op: 1};
    if (r < 6) return {x: (r - 2.5) * 5.9, y: 15, z: 6, yaw: 0, pitch: 0, roll: j * 0.04, op: 1};
    return {x: [-15.4, -9.0, -2.6, 3.8, 9.7, 15.6][r - 6], y: 8.6, z: 6, yaw: 0, pitch: 0, roll: j * 0.04, op: 1};
  }
  // a single cover pulled forward; the rest pushed back into the dark
  if (k === focus) return mode === "nvidia" ? (PORT() ? {x: 0, y: 4.6, z: -4, yaw: 0, pitch: 0, roll: 0.03, op: 1} : {x: 5.2, y: 7.8, z: -4, yaw: -0.16, pitch: 0, roll: 0.02, op: 1})
    : (PORT() ? {x: 0, y: 14.2, z: -6, yaw: 0, pitch: 0, roll: -0.02, op: 1} : {x: -4.1, y: 8.6, z: -6, yaw: 0.16, pitch: 0, roll: -0.015, op: 1});
  const w = coverPose("wall", k); return Object.assign(w, {z: 22, op: 0.28});
}
function coversTo(mode, d, focus, stag){
  W.cov.forEach((s, k) => {
    const q = coverPose(mode, k, focus); G.killTweensOf(s, "x,y,z,yaw,pitch,roll,op");
    if (!d){ Object.assign(s, q); return; }
    G.to(s, Object.assign({duration: 1.5, delay: (stag || 0) * (mode === "crate" ? 11 - k : k) + (k === focus ? 0.25 : 0), ease: "power3.inOut"}, q));
  });
}
function notesFill(k){
  const c = COVERS[k], e = SCN.DROP.P.notes.e; e.textContent = "";
  e.appendChild(el("span", "kk", "EL · 11.11 · " + p2(k + 1) + " · " + c.status));
  e.appendChild(el("h5", "", c.t)); e.appendChild(el("p", "bd", c.short));
  e.appendChild(el("h6", "", "What they announced")); e.appendChild(el("p", "", c.facts));
  e.appendChild(el("h6", "", "My read for regulated teams")); e.appendChild(el("p", "", c.read));
}
scene("DROP", {
  look: {bg: [16, 10, 24], haze: [44, 26, 52], fogNear: 40, fogFar: 160, fogMax: 0.55, glow: 0.95},
  build(P){
    const rm = sg("room", {anim: "none", keep: true, on: 1});
    poly(rm, QXZ(-80, -60, 80, 40, 0), [40, 24, 48], {lay: -4, pl: -1, fog: 0.4, ht: {c: [70, 40, 80], s: 0.9, g: [0, 0, 2, 0, 0, 30], mode: "rad", r: [0.9, 0.1], a: 0.8, cap: 2400, max: 18}});
    poly(rm, Q(-80, 0, 80, 50, 32), [24, 16, 34], {lay: -3, pl: -1, fog: 0.5});
    poly(rm, ell(0, 0.02, 9, 5.5, 3, 30).map(p => [p[0], 0.02, p[1] - 0.02 + 3]), [255, 214, 140], {lay: -2, pl: -1, a: 0.25, em: 0.5, noocc: true});
    // a giant record on the back wall, turning
    const rec = sg("record", {anim: "none", keep: true, on: 1, x: 0, y: 14, z: 31.5}); W.rec = rec;
    poly(rec, circ(0, 0, 0, 17, 17, 64, "xy"), [14, 10, 22], {pl: 0.4, fog: 0.5, ht: {c: [60, 44, 84], s: 0.7, g: [0, 0, 0, 17, 0, 0], mode: "rad", r: [0.2, 0.9], a: 0.6, cap: 2400, max: 16}});
    for (let r = 7; r < 16.5; r += 1.1) poly(rec, arcb(0, 0, r, r + 0.12, 0, TAU, -0.02, 64), [70, 56, 96], {pl: -1, fog: 0.5, a: 0.7});
    poly(rec, arcb(0, 0, 7.5, 16, -0.35, 0.35, -0.03, 16), [180, 160, 220], {pl: -1, a: 0.16, fog: 0.5});
    poly(rec, arcb(0, 0, 7.5, 16, PI - 0.35, PI + 0.35, -0.03, 16), [180, 160, 220], {pl: -1, a: 0.16, fog: 0.5});
    poly(rec, circ(0, 0, -0.05, 6, 6, 40, "xy"), K.coral, {pl: 0.5, fog: 0.5, ht: {c: "dark", s: 0.5, g: [-6, 6, 0, 6, -6, 0], r: [0, 0.5], a: 0.4, cap: 600, max: 12}});
    poly(rec, arcb(0, 0, 3.6, 4.0, 0, TAU, -0.06, 40), K.gold, {pl: -1, fog: 0.5});
    poly(rec, circ(0, 0, -0.07, 0.6, 0.6, 16, "xy"), [14, 10, 22], {pl: -1});
    // the crate: wooden sides on the canvas, the printed front as paper so it sits in front of the covers
    const cr = sg("crate", {anim: "none", keep: true, on: 1});
    poly(cr, QYZ(-0.2, 0, 6.9, 2.9, -3.9), K.wood2, {pl: 0.4, ln: INKL});
    poly(cr, QYZ(-0.2, 0, 6.9, 2.9, 3.9), K.wood2, {pl: 0.4, ln: INKL});
    poly(cr, Q(-3.9, 0, 3.9, 2.9, 6.9), K.wood3, {pl: 0.4});
    poly(cr, QXZ(-3.9, -0.2, 3.9, 6.9, 0.05), K.wood3, {pl: -1});
    ssh("cratefront", {cls: "crate", w: 8.2, h: 3.0, pw: 560, x: 0, y: 1.45, z: -0.3, keep: true, on: 1, zb: -6, inYaw: 0, inY: 0, inRoll: 0, html: "<b>The Drop</b><span>11:11</span>"});
    W.cov = COVERS.map((c, k) => sheet(Object.assign({zone: "DROP", cls: "cover", w: 5.4, h: 5.4, pw: 360, keep: true, on: 1, inYaw: 0, inY: 0, inRoll: 0, html: coverSVG(c, k)}, coverPose("crate", k))));
    ssh("notes", {cls: "card notes" + (PORT() ? " tall" : ""), w: 8.8, h: PORT() ? 10.8 : 7.6, pw: 540, x: PORT() ? 0 : 4.9, y: PORT() ? 5.4 : 8.6, z: -6, yaw: -0.12, roll: 0.012, inYaw: -0.8});
    ssh("nvphoto", {src: "nvidia", alt: "Kari Briski of NVIDIA and Alex Holt of ElevenLabs on stage under the slide A conversation with NVIDIA on models, infrastructure, and sovereignty at scale", cap: "NVIDIA on sovereignty at scale", w: 8.4, pw: 480, x: -4.6, y: 8.2, z: -4, yaw: 0.16, roll: -0.02});
  },
  beats: Object.assign({
    "drop-in": {cam: look(0, 2.2, 3.4, 0.0, -0.5, 21, {oy: -0.16, pd: 0.72, creep: {dist: "-=1.5"}}), show: [], focus: 21},
    "drop-covers": {cam: look(0, 7.1, 6, 0.0, 0.0, 33.7, {oy: 0, pd: 0.56, creep: {dist: "-=1.5"}}), show: [], focus: 31},
    "drop-sticker": {cam: look(0, 7.4, 6, 0.0, 0.0, 33, {oy: -0.02, pd: 0.56, creep: {dist: "-=1.2"}}), show: [], focus: 33},
    "drop-nvidia": {cam: look(0.3, 6.6, -4, 0.0, 0.0, 22, {oy: -0.12, pd: 0.52, creep: {dist: "-=1"}}), show: ["nvphoto"], at: {nvphoto: 0.5}, focus: 22}},
    ...COVERS.map(c => ({["cover-" + c.key]: {cam: look(1.1, 8.6, -6, 0.0, 0.0, 17.5, {oy: 0.0, pd: 0.51, creep: {dist: "-=0.8"}}), show: ["notes"], at: {notes: 0.6}, focus: 19}}))),
  state(id, d){
    const P = SCN.DROP.P, b = BEATS[BI[id]];
    if (id === "drop-in") coversTo("crate", d, -1, 0.05);
    else if (id === "drop-covers") coversTo("wall", d, -1, 0.09);
    else if (id === "drop-sticker") coversTo("sort", d, -1, 0.06);
    else if (id === "drop-nvidia") coversTo("nvidia", d, 9);
    else if (b.cover != null){ notesFill(b.cover); coversTo("one", d, b.cover); CV.cur = b.cover; }
    // the notes card and the photo move for a phone
    P.notes.x = PORT() ? 0 : 4.9; P.notes.y = PORT() ? 6.0 : 8.6; P.notes.yaw = PORT() ? 0 : -0.12;
    P.nvphoto.x = PORT() ? 0 : -4.6; P.nvphoto.y = PORT() ? 11.6 : 8.2; P.nvphoto.yaw = PORT() ? 0 : 0.16;
    if (d && b.cover != null) sfx("snap", 0.6, 0.3);
    const ca = id === "drop-in" ? 1 : 0; G.killTweensOf(P.crate, "a"); G.killTweensOf(P.cratefront, "op");
    if (d){ G.to(P.crate, {a: ca, duration: 0.8}); G.to(P.cratefront, {op: ca, duration: 0.8}); } else { P.crate.a = ca; P.cratefront.op = ca; }
  },
  update(T, dt, id){
    W.rec.roll = -T * 0.35;
    const P = SCN.DROP.P;
    W.cov.forEach((s, k) => { s.dy = 0.06 * Math.sin(T * 0.9 + k * 1.3); });
    if (id === "drop-sticker" && !PORT()){
      tag(0, 18.2, 6, "LIVE NOW", {s: 1, dy: -0.2, bg: [47, 211, 107], big: true});
      [["SIGNED", -15.4, [255, 111, 174]], ["EARLY ACCESS", -9.0, [255, 210, 63]], ["PREVIEW", -2.6, [44, 200, 230]], ["ROADMAP", 9.7, K.paper]].forEach(q => tag(q[1], 5.6, 6, q[0], {s: 1, dy: 0.5, bg: q[2]}));
    }
  },
  puck(id){ return id === "drop-in" ? [0, 4.4, 6.9] : null; }
});

/* ── 08 · Waste on the way to useful: a late office, a bin of paper balls, one that unfolds and flies ── */
const RP = {t0: 0, unf: 0, fly: 0, math: 0, lamp: 0};
const BIN = [3.2, 2.9, 2.0], DESK = [11.2, 5.4, 3.4], HOVER = [3.6, 6.4, 1.2];
const ballPts = (k, r) => { const o = []; for (let i = 0; i < 11; i++){ const a = i / 11 * TAU, rr = r * (0.78 + 0.34 * rnd(k * 17 + i)); o.push([Math.cos(a) * rr, Math.sin(a) * rr, 0]); } return o; };
const PILE = [[5.6, 0.45, 0.6], [6.5, 0.42, 1.8], [0.9, 0.44, 0.9], [7.2, 0.4, -0.4], [1.4, 0.42, -0.6]];
scene("RAMP", {
  look: {bg: [10, 12, 28], haze: [30, 36, 80], fogNear: 50, fogFar: 220, fogMax: 0.55, glow: 1},
  build(P){
    const of = sg("office", {anim: "none", keep: true, on: 1});
    poly(of, Q(-160, -10, 160, 120, 150), [16, 22, 54], {lay: -5, pl: -1, fog: 0, ht: {c: [40, 52, 110], s: 1.2, g: [0, 0, 150, 0, 90, 150], r: [0.6, 0], a: 0.7, cap: 2600, max: 24}});
    poly(of, circ(38, 62, 148, 7, 7, 30, "xy"), [255, 236, 190], {lay: -5, pl: -1, fog: 0, em: 0.7});
    for (let b = 0; b < 16; b++){
      const x = -70 + b * 9.4 + rnd(b * 3) * 3, w = 4 + rnd(b * 5) * 4, h = 14 + rnd(b * 7) * 36, z = 70 + rnd(b * 11) * 40;
      poly(of, Q(x, 0, x + w, h, z), mixc([22, 26, 58], [40, 46, 90], rnd(b)), {lay: -4, pl: -1, fog: 0.3});
      for (let i = 0; i < 9; i++){ const wx = x + 0.6 + rnd(b * 31 + i) * (w - 1.4), wy = 2 + rnd(b * 37 + i) * (h - 4); poly(of, Q(wx, wy, wx + 0.6, wy + 0.8, z - 0.05), [255, 214, 120], {lay: -4, pl: -1, fog: 0.3, em: 0.6, a: 0.6 + 0.4 * rnd(i + b)}); }
    }
    // the room: floor, back wall with a big window, mullions
    poly(of, QXZ(-60, -40, 60, 22, 0), [34, 30, 56], {lay: -3, pl: -1, fog: 0.4, ht: {c: [58, 52, 92], s: 0.9, g: [6, 0, 2, 6, 0, 22], mode: "rad", r: [0.8, 0.1], a: 0.8, cap: 2400, max: 18}});
    const wc = [44, 40, 74];
    poly(of, Q(-60, 0, -18, 30, 22), wc, {lay: -2, pl: -1, fog: 0.5}); poly(of, Q(18, 0, 60, 30, 22), wc, {lay: -2, pl: -1, fog: 0.5});
    poly(of, Q(-18, 20, 18, 30, 22), wc, {lay: -2, pl: -1, fog: 0.5}); poly(of, Q(-18, 0, 18, 3, 22), wc, {lay: -2, pl: -1, fog: 0.5});
    [[-18.6, 2.6, 18.6, 3.2], [-18.6, 19.6, 18.6, 20.4], [-18.6, 2.6, -17.8, 20.4], [17.8, 2.6, 18.6, 20.4], [-6.3, 3, -5.7, 20], [5.7, 3, 6.3, 20], [-18, 11.3, 18, 11.8]].forEach(r => poly(of, Q(r[0], r[1], r[2], r[3], 21.9), [20, 18, 40], {lay: -1, pl: -1, fog: 0.5}));
    // the desk, a laptop, a lamp
    poly(of, QXZ(6, 2, 16.4, 6.4, 4.2), K.wood2, {pl: 0.3, fog: 0.6});
    poly(of, Q(6, 3.6, 16.4, 4.2, 2), K.wood, {pl: 0.4, ln: INKL}); [6.4, 15.6].forEach(x => poly(of, Q(x, 0, x + 0.5, 3.6, 2.1), K.wood3, {pl: 0.3}));
    poly(of, [[9.6, 4.22, 3.0], [13.2, 4.22, 3.0], [13.2, 4.22, 4.4], [9.6, 4.22, 4.4]], [70, 74, 110], {pl: 0.3});
    W.lap = poly(of, [[9.6, 4.22, 4.4], [13.2, 4.22, 4.4], [13.2, 6.6, 4.9], [9.6, 6.6, 4.9]], K.cyan, {pl: 0.4, em: 0.6, ln: INK1, bias: 0.5});
    poly(of, bar(15.6, 4.2, 15.0, 8.2, 0.2, 5.4), K.ink1, {pl: 0.3}); poly(of, bar(15.0, 8.2, 13.2, 8.8, 0.2, 5.4), K.ink1, {pl: 0.3});
    poly(of, [[12.2, 8.9, 5.3], [13.8, 9.3, 5.3], [13.5, 8.1, 5.3]], K.gold, {pl: 0.4, em: 0.5});
    W.cone = poly(of, [[12.6, 8.6, 5.2], [13.4, 8.4, 5.2], [14.6, 4.25, 5.2], [9.4, 4.25, 5.2]], [255, 222, 150], {a: 0.16, em: 0.6, pl: -1, noocc: true, bias: -2});
    // the bin
    poly(of, [[1.7, 0, 2.0], [4.7, 0, 2.0], [5.0, 2.9, 2.0], [1.4, 2.9, 2.0]], [196, 200, 226], {pl: 0.5, ln: INKL, ht: {c: "dark", s: 0.45, g: [3.2, 2.9, 2, 3.2, 0, 2], r: [0, 0.5], a: 0.45, cap: 500, max: 12}});
    for (let j = 0; j < 4; j++) poly(of, Q(1.9 + j * 0.8, 0.4, 2.2 + j * 0.8, 2.5, 1.98), [150, 154, 186], {pl: -1, bias: -0.3});
    poly(of, circ(3.2, 2.92, 2.6, 1.8, 0.6, 20, "xz"), K.ink0, {pl: 0.3, bias: 0.6});
    // the pile on the floor, and the balls in flight
    const pile = sg("pile", {anim: "pop", stag: 0.3, keep: true, on: 1});
    PILE.forEach((q, k) => { poly(pile, ballPts(k + 40, 0.48).map(p => [p[0] + q[0], p[1] + q[1], q[2]]), K.paper, {pl: 0.4, ln: INK1, d: k * 0.1}); poly(pile, bar(q[0] - 0.25, q[1] - 0.1, q[0] + 0.2, q[1] + 0.18, 0.06, q[2] - 0.02), [150, 146, 170], {pl: -1, bias: -0.3}); });
    const tb = sg("toss", {anim: "none"}); W.balls = [];
    for (let k = 0; k < 7; k++) W.balls.push({k, a: poly(tb, Q(0, 0, 1, 1, 0), K.paper, {pl: 0.4, ln: INK1}), b: poly(tb, Q(0, 0, 1, 1, 0), [150, 146, 170], {pl: -1, bias: -0.3})});
    // the one that unfolds into a plane
    const pl = sg("plane", {anim: "none"}); W.pl = pl;
    pl.ball = poly(pl, Q(0, 0, 1, 1, 0), K.paper, {pl: 0.4, ln: INK1});
    pl.w = [0, 1, 2].map(j => poly(pl, Q(0, 0, 1, 1, 0), j === 2 ? [206, 210, 232] : K.paper, {pl: 0.5, ln: INK1}));
    // armchairs for the fireside
    [[-11.4, 0.85, K.coral], [-2.8, -0.85, K.lilac]].forEach((q, j) => {
      const ch = sg("chair" + j, {anim: "rise", stag: 0.4, x: q[0], z: 6, yaw: q[1]});
      poly(ch, Q(-1.9, 2.3, 1.9, 5.8, 0.9), mixc(q[2], [0, 0, 0], 0.25), {pl: 0.4, ln: INKL});
      poly(ch, QXZ(-1.9, -1.4, 1.9, 0.9, 2.3), mixc(q[2], [255, 255, 255], 0.15), {pl: 0.4});
      poly(ch, Q(-1.9, 1.0, 1.9, 2.3, -1.4), q[2], {pl: 0.5, ln: INKL, ht: {c: "dark", s: 0.4, g: [0, 2.3, 0, 0, 1, 0], r: [0, 0.5], a: 0.4, cap: 300, max: 10}});
      [-1, 1].forEach(s => poly(ch, Q(s * 1.9 - 0.45, 1.0, s * 1.9 + 0.45, 3.4, -1.45), q[2], {pl: 0.5, ln: INKL, bias: -0.3}));
      [-1.6, 1.4].forEach(x => poly(ch, Q(x, 0, x + 0.3, 1.0, -1.3), K.ink1, {pl: 0.3}));
    });
    ssh("fireside", {src: "ramp-fireside", alt: "Mati Staniszewski and Eric Glyman applauding on stage under the slide A conversation on building an AI-first company", cap: "Building an AI-first company, 4:30 PM", w: 6.8, pw: 440, x: -7.1, y: 12.4, z: 13, yaw: 0.06, roll: -0.025});
    // the sandbox: lit and fenced, with shadow screens glowing in the dark round it
    const sb = sg("sandbox", {anim: "rise", stag: 0.5});
    poly(sb, QXZ(-7, -13, 7, -3, 0.5), [234, 196, 120], {pl: 0.4, ht: {c: [200, 150, 80], s: 0.6, g: [0, 0.5, -8, 7, 0.5, -8], mode: "rad", r: [0.1, 0.7], a: 0.6, cap: 1200, max: 14}});
    [[-7.4, -13.4, 7.4, -13], [-7.4, -3.4, 7.4, -3], [-7.4, -13.4, -7, -3], [7, -13.4, 7.4, -3]].forEach(r => poly(sb, QXZ(r[0], r[1], r[2], r[3], 0.9), K.wood, {pl: 0.4, ln: INK1}));
    poly(sb, Q(-7.4, 0, 7.4, 0.9, -13.4), K.wood2, {pl: 0.4, ln: INK1});
    [[-3, -6, K.coral], [2.4, -9, K.cyan], [-0.6, -10.6, K.gold], [4.2, -5.6, K.lilac]].forEach((q, j) => { poly(sb, Q(q[0] - 0.7, 0.5, q[0] + 0.7, 1.9, q[1]), q[2], {pl: 0.5, ln: INK1, d: 0.3 + j * 0.1}); poly(sb, QXZ(q[0] - 0.7, q[1], q[0] + 0.7, q[1] + 1.4, 1.9), mixc(q[2], [255, 255, 255], 0.3), {pl: 0.5, d: 0.3 + j * 0.1}); });
    const sl = sg("sblight", {anim: "pop"});
    poly(sl, [[-0.6, 18, -8], [0.6, 18, -8], [8.6, 0.55, -8], [-8.6, 0.55, -8]], [255, 226, 160], {a: 0.13, em: 0.6, pl: -1, noocc: true});
    poly(sl, Q(-1.2, 17.6, 1.2, 18.4, -8), K.ink1, {pl: 0.3});
    const sh = sg("shadow", {anim: "drop", rise: -2, stag: 0.8});
    [[-15, -6, -0.3], [-12.5, 1, 0.2], [14.6, -7, 0.25], [12.4, 0.6, -0.2], [-17.5, -12, 0.4], [17.2, -13, -0.4]].forEach((q, j) => {
      const x = q[0], z = q[1];
      poly(sh, rrect(x - 1.3, 0.2, x + 1.3, 4.4, 0.35, z), [22, 20, 40], {pl: 0.3, d: j * 0.12});
      poly(sh, rrect(x - 1.0, 0.6, x + 1.0, 4.0, 0.25, z - 0.05), [40, 70, 110], {pl: -1, em: 0.25, a: 0.7, bias: -0.3, d: j * 0.12});
    });
    // the board: 2023 on the left, today on the right
    ssh("board", {cls: "board", w: 13, h: 8.2, pw: 780, x: -21.5, y: 9.4, z: 12, yaw: -0.32, roll: 0.008, inYaw: -0.7,
      html: '<div class="half then"><span class="yr">2023</span><div class="eq">2 + 2 = 11</div><div class="st">st<u>r</u>awbe<u>rr</u>y ?</div></div><div class="half now"><span class="yr">Today</span><svg viewBox="0 0 300 180" aria-hidden="true"><g stroke="#f4f0e6" stroke-width="2.4" fill="none" opacity=".85"><path d="M40 140L110 40L180 140Z"/><path d="M110 40L250 60L180 140"/><path d="M40 140L250 60"/><circle cx="150" cy="94" r="46" stroke-dasharray="6 6"/></g><g fill="#ffbd2e"><circle cx="40" cy="140" r="7"/><circle cx="110" cy="40" r="7"/><circle cx="180" cy="140" r="7"/><circle cx="250" cy="60" r="7"/></g><text x="270" y="170" text-anchor="end" style="font:600 34px var(--display)" fill="#f4f0e6">∎</text></svg><b class="stamp">Checked</b></div>'});
  },
  beats: {
    "ramp-in": {cam: look(2, 9.6, 10, 0.0, -0.06, 44, {oy: -0.12, pd: 0.62, creep: {dist: "-=3"}}), show: [], focus: 40},
    "ramp-ai": {cam: look(-7, 7.4, 8, 0.1, -0.05, 28, {oy: -0.1, pd: 0.7, creep: {dist: "-=1.5"}}), show: ["chair0", "chair1", "fireside"], at: {chair0: 0.4, chair1: 0.7, fireside: 1.0}, focus: 22},
    "ramp-waste": {cam: look(6.2, 3.6, 2.4, -0.24, -0.22, 17, {oy: -0.16, pd: 0.72, creep: {dist: "-=1"}}), show: ["toss"], focus: 16},
    "ramp-useful": {cam: look(4.2, 5.0, 1.6, -0.12, -0.06, 15, {oy: -0.18, pd: 0.7, creep: {dist: "-=1"}}), show: ["plane"], focus: 15},
    "ramp-sandbox": {cam: look(0, 1.6, -7, 0.0, -0.6, 29, {oy: -0.12, pd: 0.66, creep: {dist: "-=1.5"}}), show: ["sandbox", "sblight", "shadow"], at: {sandbox: 0.3, sblight: 2.4, shadow: 1.4}, focus: 29},
    "ramp-2023": {cam: look(-21.5, 8.0, 12, -0.32, -0.02, 17.5, {oy: -0.1, pd: 0.85}), show: ["board"], at: {board: 0.4}, focus: 17},
    "ramp-math": {cam: look(-21.5, 8.6, 12, -0.32, -0.02, 16, {oy: -0.12, pd: 0.85, creep: {dist: "-=1"}}), show: ["board"], focus: 16},
    "ramp-keepup": {cam: look(0, 12.4, 22, 0.0, 0.06, 30, {oy: -0.12, pd: 0.7, creep: {dist: "-=3"}}), show: ["plane"], focus: 30}
  },
  state(id, d){
    G.killTweensOf(RP);
    const P = SCN.RAMP.P, bd = P.board.e;
    bd.classList.toggle("math", id === "ramp-math");
    if (id === "ramp-waste") RP.t0 = VX.clock + (d ? 0.8 : -3);
    const unf = id === "ramp-useful" ? 1 : id === "ramp-keepup" ? 1 : 0;
    if (id === "ramp-useful"){ RP.unf = 0; RP.fly = 0; if (d){ G.to(RP, {unf: 1, duration: 2.4, delay: 2.2, ease: "power2.inOut", onStart: () => sfx("snap", 0.5)}); } else RP.unf = 1; }
    else if (id === "ramp-keepup"){ RP.unf = 1; RP.fly = 0; if (d) G.to(RP, {fly: 1, duration: 9, delay: 1.2, ease: "power1.inOut", onStart: () => sfx("whoosh", 0.6)}); else RP.fly = 0.4; }
    else { RP.unf = unf; RP.fly = 0; }
  },
  update(T, dt, id){
    const P = SCN.RAMP.P;
    W.lap.em = 0.5 + 0.4 * VX.e; W.cone.a = 0.12 + 0.06 * VX.e;
    // the toss: balls arc from the desk; most land in the bin, some don't
    const tt = VX.clock - RP.t0;
    W.balls.forEach(b => {
      const per = 1.15, start = b.k * per, u = id === "ramp-waste" ? clamp((tt - start) / 1.0, 0, 1) : 0, miss = b.k % 3 === 2;
      const end = miss ? [5.6 + b.k * 0.35, 0.45, 0.4 - b.k * 0.2] : BIN;
      let x = lerp(DESK[0], end[0], u), y = lerp(DESK[1], end[1], u) + Math.sin(u * PI) * 3.4, z = lerp(DESK[2], end[2], u);
      if (!miss && u >= 1) y -= clamp((tt - start - 1) * 4, 0, 1.2);
      const vis = id === "ramp-waste" && tt > start && (miss || y > 1.8) ? 1 : 0, r = 0.46, rot = u * 7 + b.k;
      setPts(b.a, ballPts(b.k, r).map(p => [x + p[0] * Math.cos(rot) - p[1] * Math.sin(rot), y + p[0] * Math.sin(rot) + p[1] * Math.cos(rot), z]));
      setPts(b.b, bar(x - 0.22 * Math.cos(rot), y - 0.22 * Math.sin(rot), x + 0.2 * Math.cos(rot + 0.6), y + 0.2 * Math.sin(rot + 0.6), 0.06, z - 0.02));
      b.a.hide = b.b.hide = !vis;
    });
    // the plane: rises out of the bin as a ball, opens out, then flies off through the window
    const pl = W.pl, u = ease3(clamp(RP.unf, 0, 1)), f = RP.fly;
    let px, py, pz, yaw, pitch, roll;
    if (f <= 0){ const rise = clamp(RP.unf * 3, 0, 1); px = lerp(BIN[0], HOVER[0], rise); py = lerp(BIN[1] + 0.2, HOVER[1], rise) + 0.25 * Math.sin(T * 1.4); pz = lerp(BIN[2], HOVER[2], rise); yaw = -1.1 + 0.15 * Math.sin(T * 0.7); pitch = 0.1; roll = 0.2 * Math.sin(T * 0.9); }
    else {
      const a = [HOVER[0], HOVER[1], HOVER[2]], b = [-1, 12.5, 22], c = [-8, 22, 95], s = ease3(f), q = s < 0.45 ? s / 0.45 : (s - 0.45) / 0.55;
      const A = s < 0.45 ? a : b, B = s < 0.45 ? b : c;
      px = lerp(A[0], B[0], q); py = lerp(A[1], B[1], q); pz = lerp(A[2], B[2], q);
      yaw = lerp(-1.1, -0.08, clamp(s * 3, 0, 1)); pitch = -0.15; roll = 0.25 * Math.sin(T * 1.2);
    }
    const ball = ballPts(3, 0.5 * (1 - u) + 0.001), sc = 1.5 * u;
    setPts(pl.ball, ball.map(p => [px + p[0], py + p[1], pz])); pl.ball.hide = u > 0.98 || id !== "ramp-useful";
    const shp = [[[0, 0, 1.6], [-0.95, 0.1, -0.8], [0, 0, -0.8]], [[0, 0, 1.6], [0.95, 0.1, -0.8], [0, 0, -0.8]], [[0, 0, 1.6], [0, -0.38, -0.8], [0, 0, -0.8]]];
    shp.forEach((s, j) => { setPts(pl.w[j], s.map(v => { const r = rotv([v[0] * sc, v[1] * sc, v[2] * sc], yaw, pitch, roll); return [px + r[0], py + r[1], pz + r[2]]; })); pl.w[j].hide = u < 0.02; });
    pl.a = f > 0.85 ? clamp((1 - f) / 0.15, 0, 1) : 1;
    if (id === "ramp-waste" && P.toss.on > 0.9) tag(BIN[0], 3.1, BIN[2], "SOME AI WASTE", {s: 1, dy: -2.6, dx: -1.4});
    if (id === "ramp-useful" && u > 0.95) tag(px, py + 0.6, pz, "USEFUL AI", {s: 1, dy: -1.6, dx: 1.2, big: true});
    if (id === "ramp-sandbox" && P.sandbox.on > 0.9){ tag(0, 2, -8, "A SANCTIONED SANDBOX", {s: 1, dy: -1.2}); if (P.shadow.on > 0.9) tag(-15, 4.4, -6, "SHADOW AI", {s: 1, dy: -1, bg: K.lilac}); }
  },
  puck(id){ return id === "ramp-ai" ? [-7.1, 6.0, 8] : id === "ramp-sandbox" ? [0, 2.4, -8] : null; }
});
