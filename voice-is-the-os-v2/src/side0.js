/* ═════════ track 00: the badge, the case file and the numbers, pinned in the dusk over the title ═════════ */
const T0 = {};
const TILES = [
  {k: "In the room", n: 2000, s: "", bd: "customers and partners at Lincoln Center"},
  {k: "Releases", n: 13, s: "", bd: "launches and upgrades in one day"},
  {k: "Partner network", n: 550, s: "+", bd: "organizations across 44 countries"},
  {k: "Still to ship", n: 5, s: "<small>/12</small>", bd: "headline releases in preview, early access or on the roadmap"}
];
const CASE = [
  ["The company", "ElevenLabs. Founded in 2022, valued at $11 billion, and best known to developers for lifelike AI voices."],
  ["The challenge", "Graduate from developer favorite to enterprise infrastructure, and win over buyers who don't write code."],
  ["The stage", "David Geffen Hall at Lincoln Center, home of the New York Philharmonic."],
  ["The audience", "About 2,000 customers and partners, and for once, not just technologists."],
  ["The play", "Live demos, plain language, customers on stage, booths to try partner agents, and a human moment."],
  ["My verdict", "A marketing masterclass. The story runs ahead of what ships, but the launch itself didn't miss."]
];
function buildIntro(){
  SZ = {zone: "EXT", P: T0};
  const badge = ssh("badge", {cls: "badge", w: 7.4, h: 10.6, pw: 440, x: 0, y: 14.4, z: -176, roll: -0.04, inY: 6, inYaw: 0.5,
    html: '<div class="slot"></div><div class="role">Attendee</div><div class="big">11<b>·</b>11</div><dl><dt>SUMMIT · NEW YORK</dt><dd>Geffen Hall</dd><dt>KEYNOTE</dt><dd>10:00 a.m.</dd><dt>VOICE &amp; AGENTS</dt><dd>2026</dd></dl><div class="bar"></div>'});
  // the lanyard: two printed straps running up out of frame
  const ly = sg("lanyard", {anim: "drop", rise: 6, stag: 0.2});
  [[-1, K.coral], [1, K.blue]].forEach((q, k) => { const s = q[0]; poly(ly, [[s * 0.9, 19.3, -176.05], [s * 1.6, 19.3, -176.05], [s * 6.2, 40, -176.4], [s * 5.4, 40, -176.4]], q[1], {pl: 0.6, d: k * 0.2, ht: {c: "dark", s: 0.4, g: [0, 19, -176, 0, 40, -176], r: [0, 0.8], a: 0.5, cap: 900, max: 9}}); });
  poly(ly, rrect(-1.3, 19.0, 1.3, 19.9, 0.3, -176.08), K.gold, {pl: 0.4, d: 0.3});
  badge.update = T => { badge.roll = -0.04 + 0.022 * Math.sin(T * 0.8); ly.roll = badge.roll * 0.5; };
  let dl = ""; CASE.forEach(c => { dl += "<dt>" + c[0] + "</dt><dd" + (c[0] === "My verdict" ? ' class="v"' : "") + ">" + c[1] + "</dd>"; });
  ssh("case", {cls: "case", w: 17.6, h: 12, pw: 840, x: 0, y: 14.1, z: -176, roll: 0.012, inYaw: -0.6, inRoll: -0.1,
    html: '<div class="top"><b>CASE STUDY · NO. 11.11</b><b>THE CASE · EL · 11.11 · NYC</b></div><h5>How to launch a platform in a concert hall</h5><dl>' + dl + "</dl>"});
  TILES.forEach((t, k) => {
    const x = (k - 1.5) * 6.9;
    ssh("tile" + k, {cls: "tile", w: 6.3, h: 7.7, pw: 300, x, y: 14.2 + (k % 2 ? 0.35 : -0.2), z: -176 + Math.abs(k - 1.5) * 0.8, yaw: -(k - 1.5) * 0.07, roll: (k % 2 ? 0.02 : -0.025), inYaw: 0.9 - k * 0.15,
      html: '<span class="kk">' + t.k + '</span><div class="n"><span data-n="' + t.n + '">0</span>' + t.s + '</div><p class="bd">' + t.bd + "</p>"});
  });
  SZ = null;
}
// the four numbers count up as their tiles land
let tileTw = [];
function tilesCount(d0){
  tileTw.forEach(t => t.kill()); tileTw = [];
  TILES.forEach((t, k) => {
    const e = T0["tile" + k].e.querySelector("[data-n]"), o = {v: 0};
    e.textContent = "0";
    tileTw[k] = G.to(o, {v: t.n, duration: 1.6, delay: d0 + 0.5 + k * 0.22, ease: "power2.out", onUpdate(){ e.textContent = Math.round(o.v).toLocaleString("en-US"); }});
  });
}
function introUpdate(T){ if (T0.badge.on > 0.01) T0.badge.update(T); }
