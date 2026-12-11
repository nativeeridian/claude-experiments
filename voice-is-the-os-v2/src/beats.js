/* ═════════ the beats: where the camera goes and what changes ═════════ */
const CAM = {
  title:    {tx: 0, ty: 12.5, tz: -168, yaw: 0, pitch: 0.02, dist: 46, fov: 42, oy: 0.05},
  badge:    {tx: 0, ty: 13.2, tz: -176, yaw: 0.03, pitch: 0.01, dist: 30, fov: 42, oy: -0.1, pd: 0.62, creep: {dist: "-=1.5"}},
  case:     {tx: 0, ty: 13.4, tz: -176, yaw: -0.02, pitch: 0.0, dist: 27, fov: 42, oy: -0.14, pd: 0.52, creep: {dist: "-=1.2"}},
  numbers:  {tx: 0, ty: 13.4, tz: -176, yaw: 0.0, pitch: 0.01, dist: 31, fov: 42, oy: -0.1, pd: 0.66, creep: {dist: "-=1.5"}},
  arrival:  {tx: 0, ty: 6, tz: -10, yaw: 0, pitch: -0.02, dist: 84, fov: 46, oy: -0.04, creep: {tz: "+=14"}},
  venue:    {tx: 0, ty: 9.4, tz: 0, yaw: 0, pitch: -0.05, dist: 46, fov: 44, oy: -0.12, creep: {dist: "-=4"}},
  demo:     {tx: 0, ty: 4.4, tz: ZI + 3, yaw: 0, pitch: -0.3, dist: 25, fov: 54, oy: -0.16},
  seats:    {tx: 0, ty: 0, tz: ZI - 8.5, yaw: 0, pitch: -1.5, dist: 92, fov: 44, oy: -0.17, pd: 0.62},
  panels:   {tx: 16.4, ty: 11.2, tz: ZI - 8.5, yaw: 1.25, pitch: 0.02, dist: 22, fov: 52, oy: -0.16, pd: 0.8},
  quote:    {tx: 0, ty: 2.5, tz: ZI - 2.2, yaw: 0.08, pitch: -0.1, dist: 9.5, fov: 46, oy: -0.2, creep: {dist: "-=1.2"}},
  ambition: {tx: -6.5, ty: 7.6, tz: ZC, yaw: 0, pitch: 0, dist: 42, fov: 40, oy: -0.1, pd: 0.95},
  liner:    {tx: 1.4, ty: 7.6, tz: ZC, yaw: 0, pitch: 0, dist: 34, fov: 42, oy: -0.12, pd: 0.5, ptx: 0, poy: -0.085, creep: {dist: "-=2"}},
  // the wormhole: face the mouth, stop beside each machine's panel, then turn round at the far end
  portal:   {tx: 0, ty: 0, tz: ZW, yaw: 0, pitch: 0, dist: 60, fov: 44, oy: -0.07, pd: 0.55, creep: {dist: "-=5"}},
  twist:    {tx: 0, ty: 0, tz: ZW + WLEN - 20, yaw: PI, pitch: 0, dist: 70, fov: 46, oy: -0.1, pd: 0.78, creep: {dist: "-=4"}}
};
const stopCam = m => ({tx: m.side * 0.2, ty: 0.6, tz: ZW + m.s, yaw: m.side * 0.14, pitch: -0.035, roll: -m.side * 0.045, dist: 16.5, fov: 50, oy: -0.1, pd: 0.5, ptx: m.side * 4.7, creep: {dist: "-=1.4"}});
CAM.phonograph = stopCam(WSTOP[0]); CAM["answering-machine"] = stopCam(WSTOP[1]); CAM["voice-agent"] = stopCam(WSTOP[2]);
const ZONE = {title: "EXT", badge: "EXT", case: "EXT", numbers: "EXT", arrival: "EXT", venue: "EXT", demo: "INT", seats: "INT", panels: "INT", quote: "INT", ambition: "CMP", liner: "CMP",
  portal: "WRM", phonograph: "WRM", "answering-machine": "WRM", "voice-agent": "WRM", twist: "WRM"};
const LOOK = { // per zone: background, haze, fog, sky
  EXT: {bg: [11, 13, 28], haze: [46, 52, 104], fogNear: 80, fogFar: 380, fogMax: 0.7, sky: 1, glow: 0.85},
  INT: {bg: [13, 9, 18], haze: [40, 22, 30], fogNear: 30, fogFar: 140, fogMax: 0.4, sky: 0, glow: 0.9},
  CMP: {bg: [11, 13, 28], haze: [30, 34, 70], fogNear: 200, fogFar: 600, fogMax: 0, sky: 0, glow: 0.8},
  WRM: {bg: [11, 13, 28], haze: [26, 28, 62], fogNear: 26, fogFar: 175, fogMax: 0.93, sky: 0, glow: 1} // the era sets the colours as you fall
};
const ST = {
  title: {sun: 1.9, rib: "title", ext: 0, focus: 52},
  badge: {sun: 1.7, rib: "title", ext: 0, focus: 30, show: ["badge", "lanyard"]},
  case: {sun: 1.7, rib: "title", ext: 0, focus: 27, show: ["case"]},
  numbers: {sun: 1.7, rib: "title", ext: 0, focus: 31, show: ["tile0", "tile1", "tile2", "tile3"], at: {tile0: 0.3, tile1: 0.45, tile2: 0.6, tile3: 0.75}},
  arrival: {sun: 1.15, rib: "road", ext: 1, focus: 70},
  venue: {sun: 1.15, rib: "road", ext: 1, focus: 44},
  demo: {house: 1, walls: 1, rowsY: 1, dots: 0, rings: 1, ringFull: false, ringC: [0, 1.5, 1.4], spot: 0, focus: 25},
  seats: {house: 1, walls: 0, rowsY: 0.02, dots: 1, rings: 1, ringFull: true, ringC: [0, 0.7, 1.6], spot: 0, focus: 92},
  panels: {house: 1, walls: 1, rowsY: 1, dots: 0, rings: 0, spot: 0, focus: 22},
  quote: {house: 0.3, walls: 1, rowsY: 1, dots: 0, rings: 0, spot: 1, focus: 9.5},
  ambition: {panels: 1, focus: 42},
  liner: {rib: "end", focus: 40, lshow: ["sleeve", "crew1", "crew2"], lat: {sleeve: 0.9, crew1: 1.4, crew2: 1.7}},
  portal: {focus: 60}, phonograph: {focus: 16.5}, "answering-machine": {focus: 16.5}, "voice-agent": {focus: 16.5}, twist: {focus: 70}
};
const TG = {venue: 0, pl: 0, pr: 0}; // tag scales
W.wallT = 0;
const EXTG = () => [R.groups.find(g => g.name === "city"), W.hall, R.groups.find(g => g.name === "lamps"), R.groups.find(g => g.name === "skyline"), W.fountain, W.met];
const INTD = () => R.groups.filter(g => g.zone === "INT" && ["shell", "walls", "stage", "rows", "balc", "refl", "wave"].indexOf(g.name) >= 0);

// Long, eased camera moves; yaw takes the short way round.
function camTarget(c){
  const t = Object.assign({tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0, dist: 10, roll: 0, fov: 45, ox: 0, oy: -0.1}, c);
  delete t.creep; delete t.pd; delete t.ptx; delete t.poy;
  if (R.cssW < R.cssH){ if (c.pd) t.dist *= c.pd; if (c.ptx != null){ t.tx = c.ptx; t.oy = -0.03; } if (c.poy != null) t.oy = c.poy; }
  let dy = t.yaw - R.cam.yaw; dy = ((dy + PI) % TAU + TAU) % TAU - PI; t.yaw = R.cam.yaw + dy;
  return t;
}
function camTo(c, d, ease){
  const t = camTarget(c);
  G.killTweensOf(R.cam);
  if (!d) Object.assign(R.cam, t);
  else G.to(R.cam, Object.assign({duration: d, ease: ease || "power3.inOut"}, t));
  if (c.creep) G.to(R.cam, Object.assign({duration: 40, ease: "none", delay: d || 0}, c.creep));
}
function setLook(z, d){
  const L = LOOK[z];
  const kill = [R.bg, R.haze, R]; kill.forEach(o => G.killTweensOf(o, "r,g,b,fogNear,fogFar,fogMax,sky,glow"));
  if (z === "WRM" || !d){ if (z !== "WRM"){ R.bg.r = L.bg[0]; R.bg.g = L.bg[1]; R.bg.b = L.bg[2]; R.haze.r = L.haze[0]; R.haze.g = L.haze[1]; R.haze.b = L.haze[2]; } Object.assign(R, {fogNear: L.fogNear, fogFar: L.fogFar, fogMax: L.fogMax, sky: L.sky, glow: L.glow}); return; }
  G.to(R.bg, {r: L.bg[0], g: L.bg[1], b: L.bg[2], duration: d}); G.to(R.haze, {r: L.haze[0], g: L.haze[1], b: L.haze[2], duration: d});
  G.to(R, {fogNear: L.fogNear, fogFar: L.fogFar, fogMax: L.fogMax, sky: L.sky, glow: L.glow, duration: d});
}
// set (d = 0) or animate everything that belongs to a beat, except the camera
function applyState(id, d){
  const s = ST[id], z = ZONE[id], tw = (o, v, dd, ex) => { G.killTweensOf(o, Object.keys(v).join(",")); if (!d) Object.assign(o, v); else G.to(o, Object.assign({duration: dd || d, ease: "power2.inOut"}, v, ex || {})); };
  tw(R, {focus: s.focus});
  // ribbons
  const ribOn = z === "EXT" || s.rib === "end" ? 1 : 0;
  W.rib.forEach((g, i) => {
    if (s.rib) tw(g, Object.assign(ribPose(i, s.rib), {dx: 0}), d * 0.85, {delay: d ? i * 0.08 : 0, ease: "power3.inOut"});
    tw(g, {on: ribOn}, 0.4);
  });
  if (z === "EXT"){
    showPieces(T0, s.show || [], s.at || {}, d);
    tw(R, {sunS: s.sun}, d * 1.1);
    EXTG().forEach((g, k) => { if (s.ext && g.on < 0.99) tw(g, {on: 1}, 2.2, {delay: d ? 0.35 + k * 0.18 : 0, ease: "power1.out"}); else if (!s.ext) tw(g, {on: 0}, 0.9, {ease: "power2.in"}); });
    tw(TG, {venue: id === "venue" ? 1 : 0}, 0.6, {delay: d && id === "venue" ? 1.4 : 0, ease: id === "venue" ? "back.out(2)" : "power2.in"});
  } else TG.venue = 0;
  if (z === "INT"){
    INTD().forEach(g => tw(g, {dim: s.house}, 1.6));
    ["walls", "balc", "wave"].forEach(n => { const g = R.groups.find(q => q.name === n); tw(g, {on: s.walls}, s.walls ? 1.8 : 1.3, {delay: d && s.walls ? 0.4 : 0, ease: s.walls ? "power2.out" : "power2.in"}); });
    tw(W.refl, {on: s.walls}, 1.6, {delay: d && s.walls ? 0.6 : 0});
    tw(W.rows, {sy: s.rowsY}, 1.5, {delay: d && s.rowsY > 0.5 ? 0.5 : 0});
    tw(W.seatdots, {on: s.dots}, s.dots ? 0.9 : 0.4, {delay: d && s.dots ? 1.3 : 0, ease: s.dots ? "back.out(2)" : "power2.in"});
    tw(W.rings, {on: s.rings}, 0.8);
    W.ringFull = s.ringFull; if (s.ringC) W.ringC = s.ringC;
    if (!s.spot) tw(W.spot, {on: 0, a: 0}, 0.5);
    if (id !== "panels") tw(R.off, {z: 0}, 1.4);
  }
  if (z === "WRM") wState(id, d);
  if (SCN[z]) sState(id, d);
  if (z === "CMP"){
    if (!s.panels){ [W.pL, W.pR, W.burst].forEach(g => tw(g, {on: 0}, 0.7, {ease: "power2.in"})); tw(TG, {pl: 0, pr: 0}, 0.3); }
    if (s.lshow) linerPose();
    showPieces(LN, s.lshow || [], s.lat || {}, d);
    if (LIVE && s.close) closePose(s.close, d);
  }
}
// what each beat does once the camera is on its way
function intro(id, d0){
  const at = (t, fn) => G.delayedCall(d0 + t, fn);
  if (ZONE[id] === "WRM"){ wIntro(id, d0 + 1.3); return; }
  if (SCN[ZONE[id]]){ const sc = SCN[ZONE[id]]; if (sc.intro) sc.intro(id, d0); return; }
  if (id === "numbers") tilesCount(d0 + 0.4);
  if (id === "seats"){
    G.killTweensOf(W, "fill"); W.fill = 0;
    G.to(W, {fill: 1, duration: 2.8, delay: d0 + 1.6, ease: "power1.inOut"});
    at(1.5, () => sfx("lights"));
  }
  if (id === "panels"){ G.killTweensOf(W, "wallT"); W.wallT = 0; G.to(W, {wallT: 1, duration: secOf("room-4") / S.speed, delay: d0 + 0.6, ease: "none"}); }
  if (id === "quote"){
    G.killTweensOf(W.spot); W.spot.on = 1; W.spot.a = 0;
    G.to(W.spot, {a: 1, duration: 0.5, delay: d0 + 1.4, ease: "steps(4)"});
    at(1.4, () => sfx("tick", 0.9));
  }
  if (id === "ambition"){
    [W.pL, W.pR, W.burst].forEach(g => { G.killTweensOf(g); g.on = 0; }); TG.pl = TG.pr = 0;
    G.to(W.pL, {on: 1, duration: 1.0, delay: d0 + 0.35, ease: "back.out(1.3)"}); at(0.75, () => sfx("snap"));
    G.to(TG, {pl: 1, duration: 0.5, delay: d0 + 1.1, ease: "back.out(2)"});
    const narr = started && MODES[S.mode] !== "OFF";
    const t1 = narr ? Math.max(2.2, TEXT["room-6"].indexOf("Launches") / TEXT["room-6"].length * secOf("room-6") / S.speed - 0.2) : 2.4;
    G.to(W.pR, {on: 1, duration: 1.1, delay: d0 + t1, ease: "back.out(1.3)"});
    G.to(R.cam, {tx: 0, duration: 1.5, delay: d0 + t1 - 0.25, ease: "power3.inOut"}); at(t1 + 0.4, () => { sfx("snap", 1, 0, 0.92); sfx("land", 0.8); });
    G.to(W.burst, {on: 1, duration: 0.7, delay: d0 + t1 + 0.45, ease: "back.out(2.4)"});
    G.to(TG, {pr: 1, duration: 0.5, delay: d0 + t1 + 0.8, ease: "back.out(2)"});
  }
  if (ST[id].rib === "end" && !ST[id].ribStay){
    W.rib.forEach((g, i) => { const p = ribPose(i, "end"); G.killTweensOf(g); Object.assign(g, p, {on: 1}); g.dx = -110 - i * 8; G.to(g, {dx: 0, duration: 1.8, delay: d0 + 0.5 + i * 0.1, ease: "power3.out"}); G.to(g, {x: "+=12", duration: 40, delay: d0 + 2.3, ease: "none"}); });
    at(0.5, () => sfx("whoosh2", 0.8));
  }
}
// moving between zones: gold doors in and out of the hall, an ink panel to the comic page
function jump(i, from){
  const id = BEATS[i].id, fid = BEATS[from].id, zA = ZONE[fid], zB = ZONE[id], doors = (zA === "EXT" && zB === "INT") || (zA === "INT" && zB === "EXT");
  const tClose = doors ? 0.95 : 0.65;
  if (doors && fid === "venue") camTo({tx: 0, ty: 2.6, tz: 1.5, yaw: 0, pitch: 0, dist: 9, fov: 44, oy: 0}, 1.0, "power2.in");
  else if (doors && zA === "INT") camTo(Object.assign({}, CAM[fid], {dist: CAM[fid].dist * 0.7}), 1.0, "power2.in");
  if (doors){ G.killTweensOf(R, "doors"); G.to(R, {doors: 1, duration: 0.5, delay: tClose - 0.5, ease: "power2.in"}); sfx("whoosh2"); }
  else { G.killTweensOf(R, "wipe"); G.fromTo(R, {wipe: -1}, {wipe: 0, duration: tClose, ease: "power2.in"}); sfx("glitch", 0.9); sfx("whoosh", 0.7, 0.1); }
  G.delayedCall(tClose, () => {
    R.zone = zB; setLook(zB, 0); applyState(id, 0);
    const c = Object.assign({}, CAM[id]);
    if (id === "venue") Object.assign(c, {tx: 0, ty: 2.6, tz: 1.5, pitch: 0, dist: 8, oy: 0});
    else c.dist = c.dist * (zB === "INT" ? 0.6 : zB === "WRM" ? 1.35 : 0.85);
    camTo(c, 0); pe = null;
    camTo(CAM[id], 1.7, "power3.out");
    if (doors) G.to(R, {doors: 0, duration: 0.75, delay: 0.12, ease: "power2.out"});
    else G.to(R, {wipe: 1, duration: 0.7, ease: "power2.out", onComplete(){ R.wipe = -1; }});
    sfx("land", 0.7, 0.15);
    intro(id, 0);
  });
  return tClose + 1.7;
}
function enter(i, from, o){
  const id = BEATS[i].id;
  if (o.instant){
    G.killTweensOf(R, "doors,wipe"); R.doors = 0; R.wipe = -1;
    R.zone = ZONE[id]; setLook(R.zone, 0); applyState(id, 0); camTo(CAM[id], 0); pe = null;
    W.fill = 1; W.wallT = 1;
    if (id === "quote"){ W.spot.on = 1; W.spot.a = 1; }
    if (id === "ambition"){ W.pL.on = W.pR.on = W.burst.on = 1; TG.pl = TG.pr = 1; R.cam.tx = 0; }
    if (ST[id].rib === "end") intro(id, 0);
    if (ZONE[id] === "WRM") wInstant(id);
    if (SCN[ZONE[id]]) sInstant(id);
    if (id === "numbers") tilesCount(-0.5);
    return 0;
  }
  if (ZONE[id] !== ZONE[BEATS[from].id]) return jump(i, from);
  if (ZONE[id] === "WRM") return wEnter(i, from);
  const sc = SCN[ZONE[id]]; if (sc && sc.move){ const dm = sc.move(i, from); if (dm != null) return dm; }
  const fromCover = BEATS[from].tr === 0, d = dur(id === "arrival" && fromCover ? 2.7 : 2.3);
  applyState(id, d);
  camTo(CAM[id], d);
  sfx(Math.abs(i - from) > 1 ? "whoosh2" : "whoosh", 0.85);
  if (id === "arrival" && fromCover) sfx("riser", 0.9);
  else sfx("land", 0.55, d - 0.35);
  intro(id, 0);
  return d;
}

/* ═════════ every frame: the voice drives the hall glow, the jets, the screens, the wall ═════════ */
function histAt(a){
  if (a <= VX.histT) return lerp(VX.e, VX.hist[0], VX.histT > 0 ? a / VX.histT : 0);
  const k = (a - VX.histT) / 0.11, i = Math.floor(k);
  if (i >= 62) return 0;
  return lerp(VX.hist[i], VX.hist[i + 1], k - i);
}
const lineOn = () => started && BEATS[cur].lines.length && MODES[S.mode] !== "OFF" && !(MODES[S.mode] === "HIGHLIGHTS" && !BEATS[cur].hl);
function worldUpdate(T, dt){
  // ribbons: float on the title, lie flat as the road
  W.rib.forEach((g, i) => { g.polys[0].lay = g.pitch < -1.2 ? -2 : 0; g.dy = (1 - clamp(-g.pitch / 1.2, 0, 1)) * (R.zone === "EXT" ? 0.45 : 0.3) * Math.sin(T * 0.55 + i * 1.3); });
  // the hall's lit glass breathes with the voice
  if (W.hallGlow){ W.hallGlow.em = 0.28 + 0.6 * VX.e; W.hallGlow.ht.r[0] = 0.82 + 0.18 * VX.e; }
  // the screens: a symmetric bar meter, newest sound in the middle
  const house = W.stage.dim;
  const on = clamp((house - 0.3) / 0.7, 0, 1);
  W.screens.forEach(s => { s.em = 0.85 * lerp(0.08, 1, on); s.c = mixc([12, 30, 46], [22, 118, 160], on); s.ht.a = 0.1 + 0.7 * on; });
  W.lip.em = 0.4 * on;
  for (let k = 0; k < 15; k++){
    const b = W.bars[k], x = -3.1 + k * 6.2 / 14, h = 0.12 + 3.3 * histAt(Math.abs(k - 7) * 0.13) * (0.8 + 0.2 * Math.sin(k * 1.7));
    setPts(b, Q(x - 0.11, 5.3 - h / 2, x + 0.11, 5.3 + h / 2, 6.1)); b.em = 0.8 * on; b.a = on;
  }
  // the wall lights up along the narration; the camera trucks with it
  const id = BEATS[cur].id;
  const lit = lineOn() ? VX.bp : W.wallT;
  W.wallLit = id === "panels" ? lit : id === "quote" ? 1 : -1;
  if (id === "panels" && !busy){ const tz = clamp((wallZ(lit) - (ZI - 8.5)) * 0.3, -6, 6); R.off.z += (tz - R.off.z) * (1 - Math.exp(-dt / 1.2)); }
  // comic panels: swing in like cards, frames follow
  [[W.pL, -1], [W.pR, 1]].forEach(q => {
    const g = q[0], s = q[1], e = g.on;
    g.yaw = lerp(s * 1.35, s * 0.17, e); g.dy = lerp(-5, 0, e); g.dz = lerp(6, 0, e);
    const f = g.frame; f.x = g.x; f.y = g.y; f.z = g.z; f.dy = g.dy; f.dz = g.dz; f.yaw = g.yaw; f.on = g.on;
  });
  // tags
  if (TG.venue > 0.01 && R.zone === "EXT") tag(0, 0.9 + 17.4, -0.6, "DAVID GEFFEN HALL", {s: TG.venue, dy: -1.3});
  if (R.zone === "CMP"){
    if (TG.pl > 0.01) tag(W.pL.x - 4.6, 8.4, ZC, "HOTEL BALLROOM", {s: TG.pl, bg: K.lilac, rot: -0.04, dy: -0.6});
    if (TG.pr > 0.01) tag(W.pR.x - 4.4, 17.2, ZC, "CONCERT HALL", {s: TG.pr, rot: -0.035, dy: -0.6, big: true});
  }
  wormUpdate(T, dt);
  introUpdate(T);
  const sc = SCN[R.zone]; if (sc && sc.update) sc.update(T, dt, BEATS[cur].id);
  const sn = $("#statn"); if (sn && HS.h && typeof HS.h.stat === "number"){ const t = fmtStat(HS.h.fill ? 2000 * W.fill : HS.h.stat * HS.n, HS.h); if (sn.textContent !== t) sn.textContent = t; }
  puckUpdate(dt);
}

/* ═════════ the voice puck: a printed disc that breathes and sends out rings ═════════ */
const PK = {x: 0, y: 0, z: 0, a: 0, zone: null};
function puckTarget(){
  const id = BEATS[cur].id;
  if (id === "arrival") return [0, 2.6, CB.ez + 26];
  if (id === "venue") return [0, 0.9 + 4.6, -0.4];
  if (id === "demo") return [0, 2.3, ZI + 1.0];
  if (id === "seats") return [0, 1.6, ZI + 1.6];
  if (id === "panels"){ const l = W.wallLit < 0 ? 0 : W.wallLit; return [14.2, WMID, wallZ(l)]; }
  if (id === "quote") return [0.12, 3.95, ZI - 2.34];
  const sc = SCN[ZONE[id]]; if (sc) return sc.puck ? sc.puck(id) : null;
  if (ZONE[id] === "WRM"){
    const b = BEATS[cur];
    if (b.stop != null){ const m = WSTOP[b.stop]; return wpt(m.stop === 0 ? m.g.pop : m.g, m.spk[0], m.spk[1], m.spk[2]); }
    return id === "portal" ? [0, 0, ZW - 3] : [0, 0, ZW + WLEN - 30];
  }
  return null;
}
function puckUpdate(dt){
  const t = puckTarget(), want = t && lineOn() ? 1 : 0;
  PK.a += (want - PK.a) * (1 - Math.exp(-dt / 0.3));
  if (!t) return;
  if (PK.zone !== R.zone || busy && R.doors > 0.9 || PK.a < 0.02){ PK.x = t[0]; PK.y = t[1]; PK.z = t[2]; PK.zone = R.zone; return; }
  const k = 1 - Math.exp(-dt / 0.35); PK.x += (t[0] - PK.x) * k; PK.y += (t[1] - PK.y) * k; PK.z += (t[2] - PK.z) * k;
}
function drawPuck(){
  if (PK.a < 0.01) return;
  const p = proj(PK.x, PK.y, PK.z); if (!p) return;
  const ro = BEATS[cur].head.type === "quote" || BEATS[cur].stop != null, base = clamp(0.34 * CB.F / p[2], 6 * R.u, 15 * R.u) * (ro ? 0.45 : 1), r = base * (1 + 0.5 * VX.e), a = PK.a;
  ctx.save();
  for (const pk of VX.packets){
    const age = VX.clock - pk.t0; if (age > 1.5) continue;
    const q = age / 1.5, rr = r + q * 70 * R.u * (0.6 + pk.a * 0.6);
    ctx.globalAlpha = a * (1 - q) * 0.9; ctx.lineWidth = (2.6 * (1 - q) + 0.6) * R.u; ctx.strokeStyle = pk.r > 0.5 ? "#ffbd2e" : "#eef0fa";
    ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, TAU); ctx.stroke();
  }
  if (ro){ ctx.restore(); return; }
  const o = 2.4 * R.u;
  ctx.globalAlpha = a * 0.8; ctx.fillStyle = "rgb(44,198,228)"; ctx.beginPath(); ctx.arc(p[0] - o, p[1] - o * 0.35, r, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgb(255,84,92)"; ctx.beginPath(); ctx.arc(p[0] + o, p[1] + o * 0.35, r, 0, TAU); ctx.fill();
  ctx.globalAlpha = a; ctx.fillStyle = "#f4f0e6"; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  ctx.fillStyle = "#0b0d1c"; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}

// register every track's world now, and leave out beats whose world isn't pressed yet
registerScenes();
for (let i = BEATS.length - 1; i >= 0; i--) if (!ZONE[BEATS[i].id]) BEATS.splice(i, 1);
for (const k in BI) delete BI[k];
BEATS.forEach((b, i) => BI[b.id] = i);
