/* ═════════ sound: an ambient bed under the narrator, small effects on the moves ═════════ */
// Both beds and every effect were generated with ElevenLabs (Music and Sound Effects), instrumental only.
// The bed loops with a crossfade, sits well under the voice, dips further while someone is speaking,
// and rises a little between lines. Nothing plays until the first click or key press.
const TRACKS = {
  glass: {url: "audio/music/glass.mp3", a: 8, b: 111, x: 4, norm: 1, name: "GLASS"},
  pulse: {url: "audio/music/pulse.mp3", a: 3, b: 100, x: 4, norm: 1.26, name: "PULSE"}
};
const MUSIC = ["glass", "pulse", "off"];
const SFXG = {whoosh: 0.2, whoosh2: 0.3, land: 0.55, snap: 0.45, riser: 0.11, glitch: 0.24, lights: 0.2, tick: 0.28, tune: 0.26, fall: 0.15};
const AU = {ctx: null, master: null, duck: null, fx: null, bus: null, bufs: {}, loading: {}, timer: 0, token: null, srcs: [], lastDuck: -1,
  track: LIVE ? "pulse" : MUSIC.indexOf(store.get("pp-music")) >= 0 ? store.get("pp-music") : "glass", fxOn: store.get("pp-sfx") !== "off"};
function audioInit(){
  if (AU.ctx){ if (AU.ctx.state === "suspended") AU.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { AU.ctx = new AC(); } catch (e) { return; }
  const c = AU.ctx;
  AU.master = c.createGain(); AU.master.gain.value = 1; AU.master.connect(c.destination);
  AU.duck = c.createGain(); AU.duck.gain.value = 0.0001; AU.duck.connect(AU.master);
  AU.fx = c.createGain(); AU.fx.gain.value = 1; AU.fx.connect(AU.master);
  Object.keys(SFXG).forEach(k => load("audio/sfx/" + k + ".mp3").then(b => { AU.bufs[k] = b; }, () => {}));
  if (AU.track !== "off") startMusic(AU.track);
}
function load(url){
  if (AU.loading[url]) return AU.loading[url];
  return (AU.loading[url] = (LPRE[url] ? Promise.resolve(LPRE[url].slice(0)) : fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }))
    .then(b => new Promise((res, rej) => AU.ctx.decodeAudioData(b, res, rej))));
}
function stopMusic(fade){
  clearTimeout(AU.timer); AU.token = null;
  if (!AU.bus || !AU.ctx) return;
  const bus = AU.bus, srcs = AU.srcs, now = AU.ctx.currentTime;
  bus.gain.cancelScheduledValues(now); bus.gain.setValueAtTime(bus.gain.value, now); bus.gain.linearRampToValueAtTime(0, now + fade);
  setTimeout(() => { srcs.forEach(s => { try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} }, fade * 1000 + 200);
  AU.bus = null; AU.srcs = [];
}
function startMusic(k){
  stopMusic(1.4);
  if (!AU.ctx || k === "off") return;
  const tr = TRACKS[k], token = AU.token = {};
  load(tr.url).then(buf => {
    if (AU.token !== token) return;
    const c = AU.ctx, bus = c.createGain(), now = c.currentTime;
    bus.gain.setValueAtTime(0, now); bus.gain.linearRampToValueAtTime(tr.norm, now + 2.5); bus.connect(AU.duck);
    AU.bus = bus; AU.srcs = [];
    let t = now + 0.05, first = true;
    const sched = () => {
      if (AU.token !== token) return;
      const s = c.createBufferSource(), g = c.createGain(), off = first ? 0 : tr.a, len = Math.min(buf.duration, tr.b) - off;
      s.buffer = buf; s.connect(g); g.connect(bus);
      g.gain.setValueAtTime(first ? 1 : 0, t); if (!first) g.gain.linearRampToValueAtTime(1, t + tr.x);
      g.gain.setValueAtTime(1, t + len - tr.x); g.gain.linearRampToValueAtTime(0, t + len);
      s.start(t, off, len); s.stop(t + len + 0.1);
      AU.srcs.push(s); if (AU.srcs.length > 3) AU.srcs.shift();
      first = false; t = t + len - tr.x;
      AU.timer = setTimeout(sched, Math.max(1000, (t - c.currentTime - 6) * 1000));
    };
    sched();
  }, () => toast("MUSIC COULDN'T LOAD"));
}
function setMusic(k){
  AU.track = k; if (!LIVE) store.set("pp-music", k);
  if (AU.ctx) startMusic(k);
  toast(k === "off" ? "MUSIC · OFF" : "MUSIC · " + TRACKS[k].name + (AU.ctx ? "" : " · CLICK TO START SOUND"));
  paintUI();
}
const cycleMusic = () => setMusic(MUSIC[(MUSIC.indexOf(AU.track) + 1) % MUSIC.length]);
function setFx(on){ AU.fxOn = on; store.set("pp-sfx", on ? "on" : "off"); toast("SOUND EFFECTS · " + (on ? "ON" : "OFF")); paintUI(); }
function sfx(name, gain, delay, rate){
  if (!AU.ctx || !AU.fxOn) return;
  const b = AU.bufs[name]; if (!b) return;
  const s = AU.ctx.createBufferSource(), g = AU.ctx.createGain();
  s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = (gain == null ? 1 : gain) * SFXG[name];
  s.connect(g); g.connect(AU.fx); s.start(AU.ctx.currentTime + Math.max(0, delay || 0));
}
// the bed's level: lower while the narrator speaks (and lower still on loud syllables), up between lines
function audioUpdate(){
  if (!AU.ctx || !AU.duck) return;
  const speaking = !!playing && !aud.paused, live = MODES[S.mode] === "OFF", open = cur === 0 || BEATS[cur].open;
  const base = speaking ? 0.085 * (1 - 0.3 * VX.e) : LIVE ? (cur === 0 ? 0.24 : 0.05) : open ? 0.24 : live ? 0.1 : 0.17;
  const tgt = Math.max(0.0001, base);
  if (Math.abs(tgt - AU.lastDuck) > 0.003){ AU.duck.gain.setTargetAtTime(tgt, AU.ctx.currentTime, speaking ? 0.15 : 0.7); AU.lastDuck = tgt; }
}
// the six machines that fly past: a second and a half of each, faded, like tuning across a dial
function loadVoices(){
  AU.vload = true;
  WFLY.forEach(m => load("audio/wormhole/" + m.k + ".mp3").then(b => { AU.bufs["v-" + m.k] = b; }, () => {}));
}
function voiceSnip(k){
  const b = AU.bufs["v-" + k]; if (!b || !AU.ctx || !AU.fxOn) return;
  const c = AU.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime;
  s.buffer = b; s.connect(g); g.connect(AU.fx);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.06); g.gain.setValueAtTime(0.42, t + 1.0); g.gain.linearRampToValueAtTime(0, t + 1.8);
  s.start(t, 0, 1.9);
}
document.addEventListener("visibilitychange", () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else AU.ctx.resume(); });
["pointerdown", "keydown", "touchend"].forEach(ev => window.addEventListener(ev, audioInit, {capture: true}));
