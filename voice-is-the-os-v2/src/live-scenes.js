/* ═════════ scenes only the live cuts use ═════════ */

/* ── the merch line: three booths, each with a touchscreen, headphones and a voice agent, and the line that wrapped the floor ── */
const MQ = {q: 0};
const MERCH_Q = [
  ["Free merch", "Answer three quick questions and it's yours."],
  ["Question 1 of 3", "What is ASR?"],
  ["Question 2 of 3", "A question about voice agents"],
  ["Question 3 of 3", "What is the best voice model out there?"],
  ["Correct", "ElevenLabs. Your merch is ready."]
];
// the line: a path that starts at the booths and wraps back round the floor
const QPATH = (() => {
  const pts = [[0, -3.5], [-14, -5], [-23, -9], [-24, -17], [-12, -21], [12, -22], [24, -25], [25, -33], [12, -37], [-12, -38], [-26, -41], [-27, -48]];
  const segs = []; let tot = 0; for (let i = 1; i < pts.length; i++){ const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  const o = [], n = 110; for (let k = 0; k < n; k++){ let d = k / (n - 1) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]){ d -= segs[i]; i++; } const f = d / segs[i], a = pts[i], b = pts[i + 1]; o.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
  return o;
})();
scene("MERCH", {
  look: {bg: [18, 12, 26], haze: [58, 32, 56], fogNear: 34, fogFar: 170, fogMax: 0.5, glow: 0.95},
  build(P){
    const fl = sg("mfloor", {anim: "none", keep: true, on: 1});
    poly(fl, QXZ(-90, -80, 90, 30, 0), [64, 30, 52], {lay: -4, pl: -1, fog: 0.4, ht: {c: [104, 50, 82], s: 0.9, g: [0, 0, 0, 0, 0, 40], mode: "rad", r: [0.75, 0.1], a: 0.8, cap: 2600, max: 20}});
    poly(fl, Q(-90, 0, 90, 30, 12), [28, 16, 34], {lay: -3, pl: -1, fog: 0.5, ht: {c: "dark", s: 1, g: [0, 30, 12, 0, 0, 12], r: [0.9, 0.2], a: 0.7, ang: 0, cap: 1200}});
    for (let k = 0; k < 14; k++){ const x = -60 + k * 10; poly(fl, circ(x, 15.5, 11.9, 1.1, 0.5, 12, "xy"), K.gold, {em: 0.9, pl: 0.3, lay: -2}); }
    const bo = sg("mbooths", {anim: "none", keep: true, on: 1}); bo.heads = []; bo.scr = []; bo.bars = []; bo.btn = []; W.mbo = bo;
    [-9, 0, 9].forEach((x, k) => kiosk(bo, x, 0, k + 1));
    bo.bars.forEach(bs => bs && bs.forEach(b => { b.hide = true; }));
    // the line, every one of them waiting
    const qu = sg("queue", {anim: "rise", stag: 1.4});
    QPATH.forEach((p, i) => { const s = 1.25 + rnd(i * 7) * 0.3, c = mixc([150, 130, 190], [215, 220, 251], rnd(i * 13)); figure(qu, p[0] + (rnd(i) - 0.5) * 0.7, 0, p[1], s, c, {pl: 0.35, d: i / 110, ln: INK1}); });
    ssh("msign", {cls: "merchsign", w: 12, h: 2.4, pw: 600, x: 0, y: 12.6, z: 3, inY: 6, inYaw: 0.15, html: "<b>Free merch</b><span>Talk to the agent</span>"});
    ssh("mscreen", {cls: "mscreen", w: 4.4, h: 2.9, pw: 440, x: 0, y: 5.55, z: -0.4, inYaw: 0, inY: 0,
      html: MERCH_Q.map((q, k) => '<div class="q q' + k + (k ? "" : " on") + '"><span>' + q[0] + '</span><b>' + q[1] + "</b></div>").join("")});
  },
  beats: {
    "merch": {cam: look(0, 7.0, -1, 0.0, -0.04, 27, {oy: -0.18, pd: 0.62, creep: {dist: "-=1"}}), show: ["msign", "mscreen", "queue"], at: {msign: 0.4, mscreen: 0.8, queue: 0.6}, focus: 20},
    "merch-line": {cam: look(-6, 2.6, -20, 0.56, -0.07, 38, {oy: -0.16, pd: 0.7, creep: {dist: "+=3"}}), show: ["msign", "mscreen", "queue"], focus: 50}
  },
  state(id, d){ if (id === "merch"){ MQ.q = 0; } },
  update(T, dt, id){
    // the middle booth's screen keeps pace with the story: welcome, the three questions, the answer
    if (id === "merch" && playing === "rx-merch" && LV.cc){
      const c = LV.cc, q = /ElevenLabs\.$/.test(c) ? 4 : /third/i.test(c) ? 3 : /second/i.test(c) ? 2 : /ASR/.test(c) ? 1 : MQ.q;
      if (q > MQ.q) MQ.q = q;
    }
    if (id === "merch-line") MQ.q = 4;
    const sc = SCN.MERCH.P.mscreen.e; if (sc.dataset.q !== String(MQ.q)){ sc.dataset.q = MQ.q; sc.querySelectorAll(".q").forEach((n, k) => n.classList.toggle("on", k === MQ.q)); }
    // the screens glow, the middle one brightest
    W.mbo.scr.forEach((s, k) => { if (s) s.em = k === 1 ? 0.9 : 0.4 + 0.1 * Math.sin(T * 2 + k); });
    if (busy) return;
    if (id === "merch-line" && SCN.MERCH.P.queue.on > 0.9){ tag(QPATH[96][0], 3.4, QPATH[96][1], "STILL IN LINE", {s: 1, dy: -1.2, bg: K.lilac}); }
  },
  puck(id){ return id === "merch" ? [0, 3.65, -0.4] : null; }
});

/* ── one customer's year: every easy moment handled, then the hard day, then the day the volume spikes ── */
const YM = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], YBAD = 9;
const YCH = [2, 1, 3, 1, 2, 2, 1, 3, 2, 1, 2, 1];
scene("YEAR", {
  look: {bg: [12, 14, 30], haze: [32, 40, 84], fogNear: 40, fogFar: 170, fogMax: 0.5, glow: 0.9},
  build(P){
    const bg = sg("ywall", {anim: "none", keep: true, on: 1});
    poly(bg, Q(-90, -20, 90, 50, 10), [18, 22, 46], {lay: -4, pl: -1, fog: 0.4, ht: {c: [40, 52, 100], s: 0.9, g: [0, 8, 10, 30, 8, 10], mode: "rad", r: [0.85, 0.15], a: 0.75, cap: 2600, max: 18}});
    poly(bg, QXZ(-90, -40, 90, 10, -2), [24, 28, 58], {lay: -3, pl: -1, fog: 0.5});
    const cal = YM.map((m, k) => {
      let chips = ""; for (let j = 0; j < YCH[k]; j++) chips += '<i class="ag" style="--d:' + (k * 0.11 + j * 0.05).toFixed(2) + 's"></i>';
      if (k === YBAD){ chips += '<i class="hu"></i><em>Fraud or a dispute</em>'; for (let j = 0; j < 14; j++) chips += '<i class="ag surge" style="--d:' + (j * 0.07).toFixed(2) + 's"></i>'; }
      return '<div class="m' + (k === YBAD ? " bad" : "") + '"><b>' + m + "</b><div class=\"ch\">" + chips + "</div></div>";
    }).join("");
    ssh("year", {cls: "card yearstrip", w: 31, h: 10.4, pw: 1240, x: 0, y: 9.4, z: -2.4, inYaw: 0, inY: -3,
      html: '<span class="kk">One customer’s year</span><div class="cal">' + cal + '</div>' +
        '<div class="leg"><span><i class="ag"></i>Handled by the agent</span><span class="lh"><i class="hu"></i>First person they talk to</span></div>' +
        '<div class="crew"><span>The people behind the agent</span><svg viewBox="0 0 20 28" aria-hidden="true"><circle cx="10" cy="7" r="5"/><path d="M2 27c0-6 3.5-10 8-10s8 4 8 10z"/></svg><svg viewBox="0 0 20 28" aria-hidden="true"><circle cx="10" cy="7" r="5"/><path d="M2 27c0-6 3.5-10 8-10s8 4 8 10z"/></svg><svg viewBox="0 0 20 28" aria-hidden="true"><circle cx="10" cy="7" r="5"/><path d="M2 27c0-6 3.5-10 8-10s8 4 8 10z"/></svg><div class="bl"><em></em><b>Backlog</b></div></div>'});
    const bk = (n, more) => Array.from({length: n}, (_, j) => '<i class="bk' + (more ? " more" : "") + '" style="--d:' + (j * 0.06).toFixed(2) + 's"></i>').join("");
    const tk = (n, more) => Array.from({length: n}, (_, j) => '<i class="tk' + (more ? " more" : "") + '" style="--d:' + (j * 0.07).toFixed(2) + 's"></i>').join("");
    const ar = '<div class="ar"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12h32M26 4l8 8-8 8"/></svg></div>';
    ssh("pipe", {cls: "card pipe", w: 31, h: 10.4, pw: 1240, x: 0, y: 9.4, z: -2.4, inYaw: 0, inY: -3,
      html: '<span class="kk">Take a restaurant</span><div class="pp">' +
        '<div class="st ph"><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="18" y="5" width="24" height="50" rx="5"/><path class="ac" d="M24 27v8M28 22v18M32 25v12M36 29v4"/></svg><b>The phone</b><span>A voice agent answers every call</span><div class="flow">' + bk(6) + bk(8, true) + '</div></div>' + ar +
        '<div class="st kt"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M18 34c-6 0-10-5-10-10s5-10 11-9c2-6 7-9 11-9s9 3 11 9c6-1 11 3 11 9s-4 10-10 10z"/><path d="M18 34v14h24V34M18 42h24"/></svg><b>The kitchen</b><span>Exactly the same size</span><div class="rail">' + tk(5) + tk(11, true) + '</div><em class="sz">Same size</em></div>' + ar +
        '<div class="st sv"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="34" cy="32" r="19"/><circle cx="34" cy="32" r="11"/><path d="M6 12v12M10 12v12M8 24v24"/></svg><b>Served</b><span>Only what the kitchen can cook</span><div class="flow">' + bk(5) + '</div></div>' +
        '</div>'});
  },
  beats: {
    "year-routine": {cam: look(0, 8.4, -2, 0.0, -0.02, 33, {oy: -0.1, pd: 0.42, creep: {dist: "-=1.5"}}), show: ["year"], at: {year: 0.4}, focus: 33},
    "year-crisis": {cam: look(6, 8.6, -2, -0.05, -0.02, 27, {oy: -0.1, pd: 0.4, creep: {dist: "-=1"}}), show: ["year"], focus: 27},
    kitchen: {cam: look(0, 9.0, -2, 0.0, -0.02, 27, {oy: -0.12, pd: 0.42, creep: {dist: "-=1"}}), show: ["pipe"], at: {pipe: 0.4}, focus: 27}
  },
  state(id, d){
    const pe = SCN.YEAR.P.pipe.e; pe.classList.remove("k1", "k2");
    if (id === "kitchen"){ if (d) G.delayedCall(1.0, () => { if (BEATS[cur].id === id) pe.classList.add("k1"); }); else pe.classList.add("k1"); return; }
    const e = SCN.YEAR.P.year.e, k = {"year-routine": 1, "year-crisis": 2}[id];
    e.classList.remove("s1", "s2", "s3");
    if (!d){ for (let j = 1; j <= k; j++) e.classList.add("s" + j); return; }
    for (let j = 1; j < k; j++) e.classList.add("s" + j);
    G.delayedCall(0.9, () => { if (BEATS[cur].id === id) e.classList.add("s" + k); });
  },
  update(T, dt, id){
    // the bookings double the moment Daniel says so
    if (id === "kitchen" && LV.cc && /Twice|same size/i.test(LV.cc)) SCN.YEAR.P.pipe.e.classList.add("k1", "k2");
  },
  puck(id){ return null; }
});
