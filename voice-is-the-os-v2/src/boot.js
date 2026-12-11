/* ═════════ beats: clicks during a move queue up and speed the move along ═════════ */
let cur = 0, busy = false, pending = null;
function go(i, force){
  i = clamp(i, 0, BEATS.length - 1);
  if (busy && !force){ pending = i; G.globalTimeline.timeScale(3.2); return; }
  if (i === cur && !force) return;
  const from = cur; cur = i; busy = true;
  $("#bal").classList.remove("on");
  const d = enter(i, from, {}) || 1.6;
  G.delayedCall(d, done);
  setHead(i); paintUI();
  try { history.replaceState(null, "", "#" + BEATS[i].id); } catch (e) {}
  if (LIVE) liveOnBeat(i);
  narrate(BEATS[i], BEATS[i].lag ? Math.max(0, d - 0.7) : 0);
}
function done(){ busy = false; G.globalTimeline.timeScale(1); if (pending !== null){ const p = pending; pending = null; if (p !== cur){ go(p); return; } } balloonShow(); }
function next(){ const base = pending !== null ? pending : cur; if (LIVE){ const j = liveNext(base); if (j != null) go(j); return; } if (base < BEATS.length - 1) go(base + 1); }
function prev(){ const base = pending !== null ? pending : cur; if (LIVE){ const j = livePrev(base); if (j != null) go(j); return; } if (base > 0) go(base - 1); }
/* ═════════ player: the pill, the drawer, narrator covers ═════════ */
(function(){
  const dt = $("#dtracks");
  const mmss = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  let side = null;
  TL.forEach((t, k) => {
    const sd = t.side.split(" · ")[0]; if (sd !== side){ side = sd; dt.appendChild(el("div", "side", t.side)); }
    const b = el("button", "trow"); b.type = "button"; b.dataset.t = k;
    const secs = trackSecs(k), ready = trBeats(k).length > 0;
    b.appendChild(el("span", "no", t.no)); b.appendChild(el("b", "", t.name)); b.appendChild(el("span", "d", ready ? (secs ? mmss(secs) : "") : "SOON"));
    if (ready) b.addEventListener("click", () => { started = true; go(trBeats(k)[0]); }); else { b.disabled = true; b.classList.add("soon"); }
    dt.appendChild(b);
  });
  const dl = $("#dlyr");
  BEATS.forEach((b, bi) => b.lines.forEach(id => { const p = el("p", "", TEXT[id]); p.dataset.line = id; p.style.cursor = "pointer"; p.addEventListener("click", () => { started = true; go(bi); }); dl.appendChild(p); }));
  const cards = $("#dcards");
  VOICES.forEach((v, i) => { const b = el("button", "ncard"); b.type = "button"; b.dataset.i = i; const c = el("div", "cv"); c.innerHTML = narratorCover(v.k); b.appendChild(c); b.appendChild(el("b", "", v.n)); b.appendChild(el("span", "", v.note)); b.addEventListener("click", e => { e.stopPropagation(); setVoice(i); }); cards.appendChild(b); });
  const sets = $("#dsets");
  [["music", "Music"], ["fx", "Sound effects"], ["mode", "Narration"], ["speed", "Speed"], ["captions", "Captions"], ["motion", "Motion"], ["notes", "Speaker notes"], ["full", "Fullscreen"]].forEach(s => { const b = el("button", "opt"); b.type = "button"; b.dataset.act = s[0]; b.appendChild(el("span", "", s[1])); b.appendChild(el("b", "val")); b.addEventListener("click", e => { e.stopPropagation(); act(s[0]); }); sets.appendChild(b); });
})();
function setVoice(i){ S.voice = i; store.set("pp-voice", vk()); if (LIVE) livePreload(); toast("NARRATOR · " + VOICES[i].n.toUpperCase()); if (started && BEATS[cur].lines.length && MODES[S.mode] !== "OFF") narrate(BEATS[cur]); paintUI(); }
function setPlaying(on){
  S.playing = on; $("#app").classList.toggle("playing", on);
  $("#pp").innerHTML = on ? '<path d="M3.5 2.5h3.2v11H3.5zM9.3 2.5h3.2v11H9.3z"/>' : '<path d="M4 2.5v11l9.5-5.5z"/>';
  if (on){ started = true; if (!playing){ if (cur === BEATS.length - 1 || cur === 0) go(1); else scheduleAuto(400); } } else clearTimeout(autoT);
}
function paintLyrics(){ $$("#dlyr p").forEach(p => { p.classList.toggle("cur", p.dataset.line === playing); }); }
function paintUI(){
  const v = VOICES[S.voice];
  $("#pillcv").innerHTML = narratorCover(v.k);
  $("#pillvoice").textContent = (BEATS[cur].stop != null ? "The machines" : v.n) + " · " + BEATS[cur].label;
  $("#pilltitle").textContent = TL[BEATS[cur].tr].no + " · " + TL[BEATS[cur].tr].name;
  $$(".ncard").forEach(c => c.classList.toggle("cur", +c.dataset.i === S.voice));
  $$(".trow").forEach(r => r.classList.toggle("cur", +r.dataset.t === BEATS[cur].tr));
  $$("#dsets .opt").forEach(b => { const a = b.dataset.act; b.querySelector(".val").textContent = {music: AU.track.toUpperCase(), fx: AU.fxOn ? "ON" : "OFF", mode: MODES[S.mode], speed: S.speed + "×", captions: S.captions ? "ON" : "OFF", motion: S.calm ? "CALM" : "FULL", notes: "P", full: "F"}[a]; });
  $$("#vchip .seg button").forEach(b => b.classList.toggle("on", b.dataset.m === AU.track));
  $("#fxbtn").textContent = "SFX " + (AU.fxOn ? "ON" : "OFF"); $("#fxbtn").classList.toggle("off", !AU.fxOn);
  renderNotes();
}
function renderNotes(){
  const b = BEATS[cur], nb = BEATS[cur + 1], body = $("#notesb"); while (body.firstChild) body.removeChild(body.firstChild);
  body.appendChild(el("div", "nl", TL[b.tr].no + " · " + b.label.toUpperCase()));
  b.lines.forEach(id => body.appendChild(el("p", "", TEXT[id])));
  if (b.cover != null){ const c = COVERS[b.cover]; [c.t + " · " + c.status, c.short, "What they announced: " + c.facts, "My read for regulated teams: " + c.read].forEach(t => body.appendChild(el("p", "", t))); }
  if (b.stop != null) body.appendChild(el("p", "", "In the line: " + WSTOP[b.stop].real));
  (b.fly || []).forEach(k => { const m = WM.find(q => q.k === k); body.appendChild(el("p", "", "Flying past · " + m.era + " " + m.name.toLowerCase() + " · " + m.emo + ": “" + TEXT["w-" + k] + "” In the line: " + m.real)); });
  if (!b.lines.length && b.cover == null) body.appendChild(el("p", "", "No narration on this beat."));
  body.appendChild(el("p", "next", nb ? "Next: " + nb.label : "End of the album"));
}
const ACT = {
  music(){ cycleMusic(); },
  fx(){ setFx(!AU.fxOn); },
  mode(){ S.mode = (S.mode + 1) % MODES.length; store.set("pp-mode", MODES[S.mode]); toast("NARRATION · " + MODES[S.mode]); narrate(BEATS[cur]); },
  speed(){ S.speed = SPEEDS[(SPEEDS.indexOf(S.speed) + 1) % SPEEDS.length]; aud.playbackRate = S.speed; toast("SPEED · " + S.speed + "×"); },
  captions(){ S.captions = !S.captions; cap(playing); toast("CAPTIONS · " + (S.captions ? "ON" : "OFF")); },
  motion(){ S.calm = !S.calm; store.set("pp-motion", S.calm ? "calm" : "full"); toast("MOTION · " + (S.calm ? "CALM" : "FULL")); },
  notes(){ const n = $("#notes"); n.hidden = !n.hidden; },
  full(){ try { if (!document.fullscreenElement){ const r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => toast("FULLSCREEN ISN'T AVAILABLE HERE")); } else document.exitFullscreen(); } catch (e) { toast("FULLSCREEN ISN'T AVAILABLE HERE"); } },
  help(){ const h = $("#help"); h.hidden = !h.hidden; },
  black(){ const b = $("#black"); b.hidden = !b.hidden; if (LIVE) liveSend(); }
};
function act(n){ ACT[n](); paintUI(); }
function toast(m){ const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1700); }

$("#pplay").addEventListener("click", e => { e.stopPropagation(); setPlaying(!S.playing); });
$("#pmore").addEventListener("click", e => { e.stopPropagation(); $("#drawer").classList.toggle("open"); });
$("#pillcv").addEventListener("click", e => { e.stopPropagation(); $("#drawer").classList.add("open"); });
$("#dclose").addEventListener("click", e => { e.stopPropagation(); $("#drawer").classList.remove("open"); });
["#drawer", "#pill", "#vchip"].forEach(s => $(s).addEventListener("click", e => e.stopPropagation()));
$$(".sheet").forEach(s => s.addEventListener("click", e => e.stopPropagation()));
$("#helpbtn").addEventListener("click", e => { e.stopPropagation(); act("help"); });
$$("#vchip .seg button").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); audioInit(); setMusic(b.dataset.m); }));
$("#fxbtn").addEventListener("click", e => { e.stopPropagation(); audioInit(); setFx(!AU.fxOn); });
$("#black").addEventListener("click", e => { e.stopPropagation(); act("black"); });
$("#ptrack").addEventListener("click", function(e){
  e.stopPropagation(); const r = this.getBoundingClientRect(), f = (e.clientX - r.left) / r.width, tr = BEATS[cur].tr, tot = trackSecs(tr), bs = trBeats(tr).filter(i => BEATS[i].lines.length);
  if (!bs.length) return;
  let acc = 0, target = bs[0]; for (const i of bs){ const d = lineSecs(BEATS[i]); target = i; if (f * tot < acc + d) break; acc += d; }
  started = true; go(target);
});
$("#app").addEventListener("click", () => { started = true; next(); });
document.addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (LIVE && (k === "F5" || (k === "Escape" && LV.paused))){ e.preventDefault(); livePause(); return; }
  if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " " || k === "Enter"){ e.preventDefault(); started = true; next(); }
  else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || k === "Backspace"){ e.preventDefault(); prev(); }
  else if (k === "Home"){ e.preventDefault(); go(0); }
  else if (k === "u" || k === "U") act("music");
  else if (k === "s" || k === "S") act("fx");
  else if (k === "k" || k === "K"){ if (LIVE) livePause(); else setPlaying(!S.playing); }
  else if (k === "v" || k === "V") setVoice((S.voice + 1) % VOICES.length);
  else if (k === "n" || k === "N") act("mode");
  else if (k === "c" || k === "C") act("captions");
  else if (k === "p" || k === "P") act("notes");
  else if (k === "m" || k === "M") act("motion");
  else if (k === "f" || k === "F") act("full");
  else if (k === "b" || k === "B" || k === ".") act("black");
  else if (k === "?") act("help");
  else if (LIVE && liveKey(e)) e.preventDefault();
  else if (k === "Escape"){ $("#help").hidden = true; $("#notes").hidden = true; $("#black").hidden = true; $("#drawer").classList.remove("open"); }
});
let wheelAcc = 0, wheelLock = 0;
window.addEventListener("wheel", e => { if (e.target.closest && e.target.closest("#drawer,.sheet")) return; const now = performance.now(); if (now < wheelLock) return; wheelAcc += e.deltaY; if (Math.abs(wheelAcc) > 60){ started = true; if (wheelAcc > 0) next(); else prev(); wheelAcc = 0; wheelLock = now + 1100; } }, {passive: true});
let tx0 = null;
window.addEventListener("touchstart", e => { tx0 = e.touches[0].clientX; }, {passive: true});
window.addEventListener("touchend", e => { if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50){ started = true; if (dx < 0) next(); else prev(); } }, {passive: true});
window.addEventListener("resize", () => { needResize = true; });
window.addEventListener("hashchange", () => { const k = BI[(location.hash || "").slice(1)]; if (k !== undefined && k !== cur){ started = true; go(k); } });

/* ═════════ frame loop; drops resolution on slow machines so motion stays fluid ═════════ */
let last = performance.now(), T = 0, slow = 0, frames = 0;
let needResize = false;
function frame(now){
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  if (needResize){ needResize = false; resize(); }
  T += dt * (S.calm ? 0.6 : 1);
  updateVoice(dt);
  worldUpdate(T, dt);
  camUpdate(T, dt);
  sheetsUpdate();
  render(T, dt, drawPuck);
  audioUpdate(); if (LIVE) liveFrame();
  const p = cur === 0 ? 0 : cur === BEATS.length - 1 ? 1 : !BEATS[cur].lines.length && !trackSecs() ? 0 : clamp(elapsed() / Math.max(1, trackSecs()), 0, 1);
  $("#pfill").style.width = (p * 100) + "%"; $("#pknob").style.left = (p * 100) + "%"; $("#pknob").style.setProperty("--lv", VX.e.toFixed(3));
  frames++; if (dt > 0.026) slow++;
  if (frames >= 90){ if (slow > 45 && R.dprMax > 1){ const was = R.dpr; R.dprMax = Math.max(1, R.dprMax - 0.5); if (Math.min(window.devicePixelRatio || 1, R.dprMax) !== was) needResize = true; } frames = 0; slow = 0; }
  requestAnimationFrame(frame);
}
window.__pp = { R, W, S, VX, CB, AU, PK, TG, BAL, WM, SH, SCN, T0, BEATS, HS };
function boot(){
  resize();
  buildWorld(); buildWormhole(); buildIntro(); buildScenes(); buildLiner(); if (LIVE) liveBuild();
  const hi = BI[(location.hash || "").slice(1)];
  if (hi > 0){ started = true; cur = hi; }
  enter(cur, cur, {instant: true});
  setHead(cur); paintUI(); balloonShow();
  if (cur > 0) narrate(BEATS[cur]);
  if (LIVE) liveStart();
  else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && !store.get("pp-motion")) setTimeout(() => toast("THIS DEVICE ASKS FOR LESS MOTION · PRESS M FOR CALM"), 900);
  requestAnimationFrame(frame);
}
