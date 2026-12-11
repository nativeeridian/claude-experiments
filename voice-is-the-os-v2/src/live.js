/* ═════════ live: the show and the presenter take turns ═════════
   One click per segment. A segment's last beat holds instead of moving on, so the presenter can speak;
   the remix only holds where the presenter has something to say. A second window (presenter.html)
   follows along over a BroadcastChannel and can drive the show. */
const LV = {phase: "cover", seg: -1, t0: 0, segT0: 0, ready: [0, 0], miss: 0, chan: null, mic: null, utt: -1, micOn: false, paused: false, segs: []};
const CLOSE_IDS = ["close-1", "close-2", "close-3", "board"];
if (LIVE){
  const ALL = BEATS.slice(), byId = {}; ALL.forEach(b => { byId[b.id] = b; });
  const segs = LV.segs = LIVE_SEGS.filter(s => !s.cuts || s.cuts.indexOf(LIVE) >= 0);
  if (RMX) for (const b in RMX.clips) TEXT["rx-" + b] = RMX.clips[b].map(l => l[0].toUpperCase() + ": " + l[1].replace(/\[[^\]]*\]\s*/g, "")).join("  ");
  const out = [Object.assign({}, byId.title, {head: Object.assign({}, byId.title.head), seg: -1, hold: true})];
  segs.forEach((sg, si) => (sg.beats || []).forEach((id, j, bs) => {
    const last = j === bs.length - 1, nx = segs[si + 1];
    const hold = sg.who === "you" || (last && (LIVE === "live" || !nx || nx.who === "you"));
    const rx = RMX && RMX.clips[id] ? ["rx-" + id] : null;
    if (CLOSE_IDS.indexOf(id) >= 0){
      out.push({tr: 13, id, label: id === "board" ? "The full album" : "Takeaway " + id.slice(-1), lines: rx || [], head: {kick: id === "board" ? "SCAN FOR THE FULL ALBUM" : "THREE TAKEAWAYS"}, hold: true, seg: si, end: id === "board"});
      return;
    }
    const b = byId[id], head = Object.assign({}, b.head);
    if (!head.type && (!head.kick || /^MOVE \d OF \d$|BONUS TRACK/.test(head.kick))) head.kick = sg.name.toUpperCase();
    out.push(Object.assign({}, b, {lines: LIVE === "remix" && rx ? rx : b.lines, head, hold, seg: si}));
  }));
  LIVE_APPENDIX.forEach((ap, k) => {
    const bs = ALL.filter(b => b.tr === ap.tr);
    bs.forEach((b, j) => out.push(Object.assign({}, b, {head: Object.assign({}, b.head), seg: -2, apx: k, apxStart: j === 0, apxEnd: j === bs.length - 1, hold: j === bs.length - 1})));
  });
  BEATS.length = 0; out.forEach(b => BEATS.push(b));
  for (const k in BI) delete BI[k];
  BEATS.forEach((b, i) => { BI[b.id] = i; });
  // the close lives on the comic page, where the ribbons come home
  const cc = {tx: 0, ty: 8.2, tz: ZC, yaw: 0, pitch: 0, dist: 30, fov: 42, oy: 0.02, pd: 0.56, ptx: 0, poy: -0.02, creep: {dist: "-=1"}};
  CLOSE_IDS.forEach((id, k) => {
    CAM[id] = cc; ZONE[id] = "CMP";
    ST[id] = k < 3 ? {rib: "end", ribStay: k > 0, focus: 34, lshow: ["k1", "k2", "k3"].slice(0, k + 1), lat: {["k" + (k + 1)]: 0.35}, close: k + 1}
      : {rib: "end", ribStay: true, focus: 34, lshow: ["qr", "crew1", "crew2"], lat: {qr: 0.35, crew1: 0.8, crew2: 1.1}, close: 4};
  });
  S.playing = true;
}
function liveBuild(){
  LIVE_TAKE.forEach((t, k) => {
    LN["k" + (k + 1)] = sheet({zone: "CMP", cls: "card take close", w: 9.4, h: 12, pw: 420, x: 0, y: 8, z: ZC - 2, inYaw: k === 1 ? 0 : k ? -0.7 : 0.7,
      html: '<div class="no" style="--tc:' + t.c + '">' + t.n + '</div><svg viewBox="0 0 200 120" aria-hidden="true">' + t.icon + '</svg><h5>' + t.t + '</h5><p>' + t.s + '</p>'});
  });
  LN.qr = sheet({zone: "CMP", cls: "card qrc", w: 9.4, h: 12, pw: 420, x: 0, y: 8, z: ZC - 2.2, inYaw: 0,
    html: '<span class="kk">The full album</span><div class="qr" role="img" aria-label="QR code for ' + LIVE_URL + '">' + LIVE_QR + '</div><b>Voice Is the OS</b><p>' + LIVE_URL.replace(/^https:\/\//, "").replace(/\/$/, "") + '</p>'});
}
function closePose(k, d){
  const ph = PORT(), set = (s, q) => { G.killTweensOf(s, "x,y,z,roll"); if (d) G.to(s, Object.assign({duration: 1.1, ease: "power3.inOut"}, q)); else Object.assign(s, q); };
  if (k <= 3){ [LN.k1, LN.k2, LN.k3].forEach((s, j) => set(s, ph ? {x: (j - 1) * 0.5, y: 14.6 - j * 6.6, z: ZC - 2 - j * 0.3, roll: [-0.03, 0.02, -0.015][j]} : {x: (j - 1) * 11.2, y: 8, z: ZC - 2, roll: [-0.03, 0.012, 0.028][j]})); return; }
  [LN.crew1, LN.crew2].forEach(p => { const s = ph ? 0.9 : 1.4; p.w = p.w0 * s; p.h = p.h0 * s; });
  set(LN.qr, ph ? {x: 0, y: 4.6, z: ZC - 2.2, roll: 0.01} : {x: 0, y: 8, z: ZC - 2.2, roll: -0.012});
  set(LN.crew1, ph ? {x: -3.4, y: 15.4, z: ZC - 2.4, roll: -0.05} : {x: -12.8, y: 9.2, z: ZC - 2.4, roll: -0.045});
  set(LN.crew2, ph ? {x: 3.5, y: 14.6, z: ZC - 2.0, roll: 0.04} : {x: 12.9, y: 7.4, z: ZC - 1.9, roll: 0.035});
}
// where the talk is: which segment, whose turn
function liveOnBeat(i){
  const b = BEATS[i];
  if (LV.paused){ LV.paused = false; S.playing = true; }
  if (i > 0 && !LV.t0 && b.apx == null) LV.t0 = Date.now();
  if (i === 0){ LV.phase = "cover"; LV.seg = -1; }
  else if (b.apx != null) LV.phase = "apx";
  else {
    if (b.seg !== LV.seg){ LV.seg = b.seg; LV.segT0 = Date.now(); }
    LV.phase = LV.segs[b.seg].who === "you" ? (b.end ? "end" : "you") : "show";
  }
  document.body.classList.toggle("closing", CLOSE_IDS.indexOf(b.id) >= 0);
  liveStrip(); liveSend();
}
function liveHold(){
  const b = BEATS[cur];
  if (cur > 0 && b.apx == null && b.seg >= 0){
    const sg = LV.segs[b.seg], nx = LV.segs[b.seg + 1];
    if (sg.who === "you") LV.phase = b.end ? "end" : "you";
    else if (nx && nx.who === "you" && !nx.beats){ if (!(LV.phase === "you" && LV.seg === b.seg + 1)){ LV.seg = b.seg + 1; LV.segT0 = Date.now(); LV.phase = "you"; } }
    else LV.phase = "wait";
  }
  liveStrip(); liveSend();
}
function liveNext(base){
  const b = BEATS[base];
  if (b.end){ toast("END · APPENDIX: KEYS 1–5"); return null; }
  if (b.apxEnd) return null;
  return base + 1 < BEATS.length ? base + 1 : null;
}
function livePrev(base){ const b = BEATS[base]; if (b.apxStart) return BI.board; return base > 0 ? base - 1 : null; }
function liveKey(e){
  const k = e.key;
  if (k === "o" || k === "O"){ window.open("presenter.html", "voice-is-the-os-presenter", "popup,width=1280,height=800"); return true; }
  if (k >= "1" && k <= "5"){ liveApx(+k - 1); return true; }
  if (k === "End"){ started = true; go(BI.board); return true; }
  if (k === "F5" || (k === "Escape" && LV.paused)){ livePause(); return true; }
  return false;
}
function livePause(){
  if (!LV.paused){
    LV.paused = true; S.playing = false; clearTimeout(autoT); clearTimeout(narrT);
    if (playing && !aud.paused) aud.pause();
  } else {
    LV.paused = false; S.playing = true;
    if (playing && aud.paused){ const p = aud.play(); if (p && p.catch) p.catch(() => {}); }
    else if (queue.length && !playing) nextLine();
    else scheduleAuto(400);
  }
  toast(LV.paused ? "PAUSED" : "RESUMED"); liveSend();
}
function liveApx(k){ const i = BEATS.findIndex(b => b.apx === k && b.apxStart); if (i >= 0){ started = true; go(i); } }
// the chapter strip: three acts, then the takeaways
function liveStrip(){
  const c = $("#chap"); if (!c) return;
  const b = BEATS[cur], dots = c.querySelectorAll("i");
  let act = 0, a = "", s = "";
  if (b.apx != null){ a = "Appendix"; s = LIVE_APPENDIX[b.apx].name; act = -1; }
  else if (LV.seg >= 0){ const sg = LV.segs[LV.seg]; act = sg.act; a = LIVE_ACTS[sg.act]; s = sg.act === 4 ? "" : sg.name; }
  c.classList.toggle("off", !a);
  dots.forEach((d, j) => d.classList.toggle("on", act === 4 || j + 1 === act));
  c.querySelector(".a").textContent = a; c.querySelector(".s").textContent = s;
}
// the remix's on-air sign: whoever has the mic lights up
function liveFrame(){
  if (LIVE !== "remix") return;
  const m = $("#mics"), rx = !!(playing && playing.startsWith("rx-"));
  let who = null, ui = -1;
  if (rx && !aud.paused){ const c = RMX.man[playing.slice(3)], t = aud.currentTime; if (c) for (let j = 0; j < c.segs.length; j++){ const sg = c.segs[j]; if (t >= sg[1] && t < sg[2] + 0.05){ who = sg[0]; ui = j; break; } } }
  if (rx !== LV.micOn){ LV.micOn = rx; m.classList.toggle("on", rx); }
  if (who !== LV.mic){ LV.mic = who; m.querySelectorAll("b").forEach(x => x.classList.toggle("on", x.dataset.v === who)); }
  if (ui !== LV.utt){ LV.utt = ui; liveSend(); }
}
// everything the talk needs is fetched up front, so the venue's Wi-Fi can drop once it says READY
function livePreload(){
  const lines = new Set(), bufs = new Set();
  BEATS.forEach(b => b.lines.forEach(id => lines.add(srcRaw(id))));
  Object.keys(TRACKS).forEach(k => bufs.add(TRACKS[k].url));
  Object.keys(SFXG).forEach(k => bufs.add("audio/sfx/" + k + ".mp3"));
  WFLY.forEach(m => bufs.add("audio/wormhole/" + m.k + ".mp3"));
  const jobs = [];
  lines.forEach(u => { if (!LBLOB[u]) jobs.push(() => fetch(u).then(r => r.ok ? r.blob() : Promise.reject(u)).then(x => { LBLOB[u] = URL.createObjectURL(x); })); });
  bufs.forEach(u => { if (!LPRE[u]) jobs.push(() => fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(u)).then(x => { LPRE[u] = x; })); });
  const imgs = $$("#sheets img"), total = jobs.length + imgs.length + Object.keys(LBLOB).length + Object.keys(LPRE).length;
  let done = Object.keys(LBLOB).length + Object.keys(LPRE).length; LV.miss = 0; LV.ready = [done, total];
  const tick = () => { done++; LV.ready = [done, total]; liveSend(); };
  let k = 0;
  const run = () => { if (k >= jobs.length) return; const j = jobs[k++]; j().catch(() => { LV.miss++; }).then(() => { tick(); run(); }); };
  for (let i = 0; i < 6; i++) run();
  imgs.forEach(im => { if (im.complete && im.naturalWidth) tick(); else { im.addEventListener("load", tick, {once: true}); im.addEventListener("error", () => { LV.miss++; tick(); }, {once: true}); } });
  liveSend();
}
// the presenter window
function liveSend(){
  if (!LV.chan) return;
  const b = BEATS[cur];
  LV.chan.postMessage({t: "state", cut: LIVE, cur, id: b.id, seg: LV.seg, phase: LV.phase, line: playing, t0: LV.t0, segT0: LV.segT0, ready: LV.ready, miss: LV.miss,
    black: !$("#black").hidden, voice: VOICES[S.voice].n, apx: b.apx == null ? -1 : b.apx, mic: LV.mic, utt: LV.utt, music: AU.track, paused: !!LV.paused,
    sound: !!(AU.ctx && AU.ctx.state === "running"), now: Date.now()});
}
function liveInit(){
  if (!LV.chan) return;
  const lines = {}; BEATS.forEach(b => b.lines.forEach(id => { lines[id] = TEXT[id]; }));
  LV.chan.postMessage({t: "init", cut: LIVE, acts: LIVE_ACTS, apx: LIVE_APPENDIX.map(a => a.name), take: LIVE_TAKE.map(t => t.t),
    segs: LV.segs.map(s => ({key: s.key, name: s.name, act: s.act, who: s.who, target: s.target[LIVE], notes: s.notes ? (s.notes[LIVE] || s.notes) : null, beats: s.beats || null})),
    beats: BEATS.map(b => ({id: b.id, seg: b.seg, apx: b.apx == null ? -1 : b.apx, lines: b.lines, hold: !!b.hold, label: b.label})),
    lines, rmx: RMX ? RMX.clips : null, man: RMX ? RMX.man : null});
}
function liveCmd(m){
  if (!m) return;
  if (m.t === "hello"){ liveInit(); liveSend(); return; }
  if (m.t !== "cmd") return;
  const c = m.c;
  if (c === "next"){ started = true; next(); }
  else if (c === "prev") prev();
  else if (c === "black") act("black");
  else if (c === "pause") livePause();
  else if (c === "voice") setVoice((S.voice + 1) % VOICES.length);
  else if (c === "music") act("music");
  else if (c === "end"){ started = true; go(BI.board); }
  else if (c === "apx") liveApx(m.k);
  else if (c === "go"){ const i = BI[m.id]; if (i != null){ started = true; go(i); } }
  else if (c === "reset"){ LV.t0 = 0; LV.segT0 = 0; LV.seg = -1; LV.phase = "cover"; started = false; stopAudio(); go(0); liveStrip(); liveSend(); }
  else if (c === "sound"){
    const a = new Audio(src(BEATS[1].lines[0])), p = a.play();
    if (p && p.catch) p.catch(() => toast("CLICK THIS SCREEN ONCE TO TURN THE SOUND ON"));
  }
}
function liveStart(){
  document.body.classList.add("live", LIVE);
  try { LV.chan = new BroadcastChannel("voice-is-the-os-live"); LV.chan.onmessage = e => liveCmd(e.data); } catch (e) {}
  ["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, () => setTimeout(liveSend, 60)));
  livePreload(); liveOnBeat(cur); liveInit();
  setTimeout(() => toast("LIVE · O OPENS THE PRESENTER VIEW · F FOR FULLSCREEN"), 700);
}
