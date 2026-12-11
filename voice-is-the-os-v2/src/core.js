/* ═════════ basics ═════════ */
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function rnd(i){ const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
const store = { get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} } };
// If the animation library can't load, everything still works; moves just happen at once.
const G = window.gsap || (function(){
  const set = (t, v) => { (Array.isArray(t) || t instanceof NodeList ? Array.from(t) : [t]).forEach(o => { if (typeof o === "string") o = document.querySelector(o); if (!o) return; Object.keys(v).forEach(k => { if (typeof v[k] === "number" && k !== "duration" && k !== "delay" && k !== "stagger"){ if (o.style && k === "opacity") o.style.opacity = v[k]; else o[k] = v[k]; } }); }); };
  return { to(t, v){ set(t, v); v.onUpdate && v.onUpdate(); v.onComplete && v.onComplete(); return { kill(){} }; }, fromTo(t, f, v){ return this.to(t, v); }, set, killTweensOf(){}, delayedCall(d, fn){ setTimeout(fn, 30); return { kill(){} }; }, globalTimeline: { timeScale(){} } };
})();
const C = { white: [236, 240, 255], ice: [190, 226, 255], blue: [93, 118, 255], cyan: [44, 198, 228], coral: [255, 103, 72], gold: [255, 189, 46], lilac: [215, 220, 251], wood: [214, 128, 70], dim: [70, 78, 110] };
const STRIPES = [C.lilac, C.blue, C.cyan, C.coral, C.gold];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const VOICES = [{k: "chris", n: "Chris", note: "Down-to-earth"}, {k: "matilda", n: "Matilda", note: "Knowledgeable, upbeat"}, {k: "wildlife", n: "Wildlife Narrator", note: "Original character voice"}];
const ENV = /*ENV*/null;
// the live cut for a room is built from these same files with this switched on (build.py makes live.html)
const LIVE = /*LIVE*/false;
const LBLOB = {}, LPRE = {}; // live: narration preloaded as blobs, beds and effects as raw bytes, so a dropped connection can't stall the talk

/* ═════════ settings ═════════ */
const MODES = ["FULL", "HIGHLIGHTS", "OFF"], SPEEDS = [0.75, 1, 1.25, 1.5];
const S = {
  voice: Math.max(0, VOICES.map(x => x.k).indexOf(store.get("pp-voice"))),
  mode: LIVE ? 0 : Math.max(0, MODES.indexOf(store.get("pp-mode"))), speed: 1, captions: false, playing: false,
  calm: store.get("pp-motion") === "calm"
};
const vk = () => VOICES[S.voice].k;
const dur = d => d * (S.calm ? 0.55 : 1);

/* ═════════ the voice: precomputed loudness, smoothed again by a spring ═════════ */
const ALPH = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_", DEC = new Uint8Array(128);
for (let i = 0; i < 64; i++) DEC[ALPH.charCodeAt(i)] = i;
function envAt(s, t){ const x = t * 50; if (x <= 0) return DEC[s.charCodeAt(0)] / 63; const i = Math.floor(x); if (i >= s.length - 1) return DEC[s.charCodeAt(s.length - 1)] / 63 * Math.max(0, 1 - (x - s.length + 1) * 0.2); const f = x - i; return (DEC[s.charCodeAt(i)] * (1 - f) + DEC[s.charCodeAt(i + 1)] * f) / 63; }
const VX = { bp: 0, e: 0, h: 0, slow: 0, packets: [], lastT: -1, clock: 0, hist: new Float32Array(64), histT: 0 };
function updateVoice(dt){
  VX.clock += dt;
  let te = 0, th = 0;
  if (playing && !aud.paused && ENV){
    const d = envOf(playing), t = aud.currentTime || 0;
    te = envAt(d.e, t + 0.04); th = envAt(d.h, t + 0.04);
    for (const o of d.on) if (o > VX.lastT && o <= t + 0.04) VX.packets.push({ t0: VX.clock, a: 0.35 + envAt(d.e, o + 0.08) * 0.8, r: Math.random() });
    VX.lastT = t + 0.04;
  }
  const k = 1 - Math.exp(-dt / (te > VX.e ? 0.085 : 0.32));
  VX.e += (te - VX.e) * k;
  VX.h += (th - VX.h) * (1 - Math.exp(-dt / 0.25));
  VX.slow += (VX.e - VX.slow) * (1 - Math.exp(-dt / 1.1));
  VX.bp += (beatProgress() - VX.bp) * (1 - Math.exp(-dt / 0.3)); // narration progress, glided
  VX.histT += dt; if (VX.histT > 0.11){ VX.histT = 0; VX.hist.copyWithin(1, 0); VX.hist[0] = VX.e; }
  while (VX.packets.length && VX.clock - VX.packets[0].t0 > 6) VX.packets.shift();
  if (VX.packets.length > 40) VX.packets.splice(0, VX.packets.length - 40);
}
// a smooth travelling wave packet: a single soft swell that rolls outward

/* ═════════ narration ═════════ */
const aud = new Audio(); aud.preload = "auto";
let queue = [], playing = null, doneLines = 0, autoT = 0, narrT = 0, started = false;
const srcRaw = id => MACH[id] ? "audio/wormhole/" + id.slice(2) + ".mp3" : id.startsWith("rx-") ? "audio/remix/" + id.slice(3) + ".mp3" : "audio/" + vk() + "/" + id + ".mp3";
const src = id => LBLOB[srcRaw(id)] || srcRaw(id);
function stopAudio(){ queue = []; playing = null; aud.pause(); clearTimeout(autoT); clearTimeout(narrT); cap(null); }
// lag: on long moves the line starts as the camera arrives, not as it leaves
function narrate(b, lag){
  stopAudio(); doneLines = 0;
  const mode = MODES[S.mode];
  if (!started || mode === "OFF" || !b.lines.length || (mode === "HIGHLIGHTS" && !b.hl)){ scheduleAuto((b.wait || 5200) + (lag || 0) * 1000); return; }
  queue = b.lines.slice();
  if (lag) narrT = setTimeout(nextLine, lag * 1000); else nextLine();
}
function nextLine(){
  if (!queue.length){ playing = null; cap(null); scheduleAuto(1300); return; }
  playing = queue.shift(); VX.lastT = -1;
  aud.src = src(playing); aud.playbackRate = S.speed; aud.defaultPlaybackRate = S.speed;
  const pr = aud.play(); if (pr && pr.catch) pr.catch(() => {});
  cap(playing); paintLyrics(); if (LIVE) liveSend();
  if (BEATS[cur].head.type === "quote") quoteSync();
  if (SCN[ZONE[BEATS[cur].id]] && SCN[ZONE[BEATS[cur].id]].line) SCN[ZONE[BEATS[cur].id]].line(playing);
  const nb = BEATS[cur + 1]; if (nb && nb.lines[0]){ const a = new Audio(); a.preload = "auto"; a.src = src(nb.lines[0]); }
}
aud.addEventListener("ended", () => { doneLines++; nextLine(); });
aud.addEventListener("error", () => { doneLines++; nextLine(); });
function scheduleAuto(ms){ clearTimeout(autoT); if (LIVE && BEATS[cur].hold){ liveHold(); return; } if (S.playing && cur < BEATS.length - 1) autoT = setTimeout(next, ms / S.speed); else if (S.playing && cur === BEATS.length - 1) setPlaying(false); }
const envOf = id => ENV && (ENV[vk()][id] || ENV.any[id]);
const secOf = id => { const e = envOf(id); return e ? e.sec : 6; };
function beatProgress(){
  const b = BEATS[cur]; if (!b.lines.length) return 0;
  let tot = 0, done = 0;
  b.lines.forEach((id, j) => { tot += secOf(id); if (j < doneLines) done += secOf(id); });
  if (playing) done += Math.min(aud.currentTime || 0, secOf(playing));
  return tot ? clamp(done / tot, 0, 1) : 0;
}
const trBeats = t => BEATS.map((b, i) => i).filter(i => BEATS[i].tr === t);
const lineSecs = b => b.lines.reduce((a, id) => a + secOf(id), 0);
const trackSecs = t => trBeats(t == null ? BEATS[cur].tr : t).reduce((a, i) => a + lineSecs(BEATS[i]), 0);
function elapsed(){ let e = 0; for (const i of trBeats(BEATS[cur].tr)){ if (i >= cur) break; e += lineSecs(BEATS[i]); } return e + beatProgress() * lineSecs(BEATS[cur]); }
function cap(id){ if (LIVE){ $("#cap").classList.remove("on"); return; } const c = $("#cap"); if (id && S.captions && !MACH[id]){ c.textContent = TEXT[id]; c.classList.add("on"); } else c.classList.remove("on"); }
let quoteW = null;
// the quote lights word by word as the narrator reaches it; pauses at punctuation are counted in
function wordTimes(txt, words, tot){
  const wt = c => c === "," ? 5 : c === "." || c === ":" || c === "?" || c === "!" ? 11 : 1;
  let sum = 0; const acc = [];
  for (const c of txt){ acc.push(sum); sum += wt(c); }
  let at = 0;
  return words.map(w => { const k = txt.indexOf(w, at); if (k < 0) return null; at = k + w.length; return acc[k] / sum * tot; });
}
function quoteSync(){
  if (!quoteW || !quoteW.length || !playing) return;
  const txt = TEXT[playing], tot = secOf(playing), spans = Array.from(quoteW), now = aud.currentTime || 0;
  const ts = wordTimes(txt, spans.map(e => e.textContent.replace(/[“”"]/g, "")), tot);
  let last = 0;
  spans.forEach((e, k) => {
    const t = ts[k] == null ? last : ts[k]; last = t;
    G.killTweensOf(e, "opacity");
    const dl = (t - now) / S.speed;
    if (dl <= 0) G.set(e, {opacity: 1}); else { G.set(e, {opacity: 0.16}); G.to(e, {opacity: 1, duration: 0.22, delay: dl, ease: "power1.out"}); }
  });
}
const HS = {n: 0};
const fmtStat = (v, h) => typeof h.stat !== "number" ? h.stat : h.stat >= 1e6 ? (v / 1e6).toFixed(v >= h.stat ? 0 : 1) + "M" : Math.round(v).toLocaleString("en-US");

/* ═════════ the words ═════════ */
const chead = $("#chead");
function el(tag, cls, text){ const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function words(e, text, cls){ text.split(" ").forEach(w => { e.appendChild(el("span", "w" + (cls ? " " + cls : ""), w)); e.appendChild(document.createTextNode(" ")); }); }
function setHead(i){
  const h = BEATS[i].head;
  $("#app").classList.toggle("title", h.type === "title");
  G.killTweensOf(chead);
  G.to(chead, {opacity: 0, duration: 0.35, onComplete(){
    while (chead.firstChild) chead.removeChild(chead.firstChild);
    chead.className = h.type === "title" ? "title" : h.type === "quote" ? "quote" : h.type === "era" ? "era" : "";
    quoteW = null;
    if (h.type === "title"){ const t = el("div", "h"); words(t, "Voice is the"); t.appendChild(el("b", "w", "OS.")); chead.appendChild(t); chead.appendChild(el("p", "sub", "A recap of the ElevenLabs Summit · New York · November 11, 2026")); chead.appendChild(el("div", "go", "PRESS → OR CLICK TO START")); }
    else if (h.type === "lock"){ const t = TL[BEATS[i].tr]; chead.appendChild(el("div", "kick", t.side + " · TRACK " + t.no)); const l = el("div", "h"); words(l, t.name); chead.appendChild(l); chead.appendChild(el("p", "sub", t.artist)); }
    else if (h.type === "cover"){ chead.className = "cover"; }
    else if (h.type === "quote"){
      const q = el("div", "h"); words(q, "“" + h.h, "q1"); q.appendChild(el("br")); words(q, h.h2 + "”", "acc q2"); chead.appendChild(q);
      if (h.cite) chead.appendChild(el("p", "cite", "— " + h.cite));
      if ((h.h + h.h2).length > 96) chead.classList.add("long");
      quoteW = q.querySelectorAll(".w");
    }
    else {
      const kk = h.kick || (BEATS[i].tr ? KK(BEATS[i].tr) : "");
      if (kk && h.type !== "era") chead.appendChild(el("div", "kick", kk)); else if (h.kick) chead.appendChild(el("div", "kick", h.kick));
      if (h.stat != null){ const s = el("div", "stat"); const n = el("span", "", typeof h.stat === "number" ? "0" : h.stat); n.id = "statn"; s.appendChild(n); if (h.plus) s.appendChild(el("i", "", h.plus)); if (h.of) s.appendChild(el("small", "", h.of)); chead.appendChild(s);
        G.killTweensOf(HS); HS.n = 0; HS.h = h; G.to(HS, {n: 1, duration: 2.2, delay: 0.7, ease: "power2.out"}); }
      if (h.h){ const hh = el("div", "h"); words(hh, h.h); if (h.acc) words(hh, h.acc, "acc"); chead.appendChild(hh); }
      if (h.sub) chead.appendChild(el("p", "sub", h.sub));
    }
    const ws = chead.querySelectorAll(h.type === "quote" ? ".cite" : ".w, .sub, .go, .stat, .cite");
    G.set(chead, {opacity: 1});
    if (ws.length) G.fromTo(ws, {opacity: 0, y: 16}, {opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.04, delay: 0.3});
    const kk = chead.querySelector(".kick");
    if (kk) G.fromTo(kk, {opacity: 0, scale: 0.6, rotation: -8}, {opacity: 1, scale: 1, rotation: -1.5, duration: 0.55, ease: "back.out(2.2)", delay: 0.15});
    G.fromTo(chead, {"--mr": 9}, {"--mr": 1.6, duration: 1.1, ease: "power3.out", delay: 0.3});
    if (h.type === "quote"){ const ws2 = chead.querySelectorAll(".w"); if (playing) G.delayedCall(0.95, quoteSync); else if (lineOn()) G.set(ws2, {opacity: 0.16}); }
  }});
}

/* ═════════ cover art ═════════ */
function narratorCover(k){
  let s = '<svg viewBox="0 0 300 300" width="100%" height="100%" aria-hidden="true">';
  if (k === "chris"){
    s += '<rect width="300" height="300" fill="#ff6748"/>';
    for (let i = 0; i < 3; i++) s += '<path d="M-10 ' + (150 + i * 34) + ' C 60 ' + (100 + i * 34) + ', 110 ' + (210 + i * 34) + ', 160 ' + (150 + i * 34) + ' S 260 ' + (100 + i * 34) + ', 320 ' + (150 + i * 34) + '" stroke="#121530" stroke-width="' + (16 - i * 5) + '" fill="none" stroke-linecap="round" opacity="' + (1 - i * .28) + '"/>';
    s += '<text x="22" y="60" font-family="Unbounded,sans-serif" font-weight="500" font-size="42" fill="#121530">Chris</text><text x="24" y="276" font-family="VT323,monospace" font-size="26" letter-spacing="2" fill="#121530">DOWN-TO-EARTH</text>';
  } else if (k === "matilda"){
    s += '<rect width="300" height="300" fill="#3a55ff"/>';
    for (let j = 0; j < 26; j++){ const h = 20 + Math.round(rnd(j + 3) * 120 * Math.sin((j + 1) / 27 * PI)); s += '<rect x="' + (20 + j * 10.2) + '" y="' + (165 - h / 2) + '" width="6" height="' + h + '" rx="3" fill="#d7f5ff"/>'; }
    s += '<text x="22" y="60" font-family="Unbounded,sans-serif" font-weight="500" font-size="40" fill="#fff">Matilda</text><text x="24" y="276" font-family="VT323,monospace" font-size="24" letter-spacing="2" fill="#d7f5ff">KNOWLEDGEABLE · UPBEAT</text>';
  } else {
    s += '<rect width="300" height="300" fill="#0e4d47"/><circle cx="222" cy="108" r="34" fill="#ffbd2e"/>';
    s += '<path d="M0 200 C 60 160, 120 230, 190 185 S 270 170, 300 190 V300 H0Z" fill="#2cc6e4" opacity=".55"/><path d="M0 230 C 70 200, 140 255, 210 220 S 280 215, 300 225 V300 H0Z" fill="#14a8c8"/><path d="M0 262 C 80 245, 160 280, 300 255 V300 H0Z" fill="#0a2e2a"/>';
    s += '<text x="22" y="56" font-family="Unbounded,sans-serif" font-weight="500" font-size="32" fill="#e9ecf8">Wildlife</text><text x="22" y="94" font-family="Unbounded,sans-serif" font-weight="500" font-size="32" fill="#e9ecf8">Narrator</text><text x="24" y="284" font-family="VT323,monospace" font-size="22" letter-spacing="2" fill="#e9ecf8">ORIGINAL CHARACTER VOICE</text>';
  }
  return s + "</svg>";
}

