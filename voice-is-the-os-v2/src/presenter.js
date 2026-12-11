/* ═════════ the presenter's screen ═════════
   Follows the show window (live.html or remix.html, same site, same browser) over a BroadcastChannel,
   and drives it: the clicker works in either window. Everything here is text set with textContent. */
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const mmss = s => (s < 0 ? "-" : "") + Math.floor(Math.abs(s) / 60) + ":" + String(Math.floor(Math.abs(s) % 60)).padStart(2, "0");
const strip = t => t.replace(/\[[^\]]*\]\s*/g, "");
let I = null, St = null, lastSeen = 0, chan = null;
try { chan = new BroadcastChannel("voice-is-the-os-live"); } catch (e) {}
const send = (c, o) => { if (chan) chan.postMessage(Object.assign({t: "cmd", c}, o || {})); };
const plan = () => I ? I.segs.reduce((a, s) => a + (s.target || 0), 0) : 0;
const planBefore = k => I ? I.segs.slice(0, k).reduce((a, s) => a + (s.target || 0), 0) : 0;

function clear(n){ while (n.firstChild) n.removeChild(n.firstChild); }
function bullets(list){ const ul = el("ul"); (list || []).forEach(x => ul.appendChild(el("li", "", x))); return ul; }

function renderInit(){
  $("#cut").textContent = I.cut === "remix" ? "Remix" : "Live";
  document.title = "Presenter · " + (I.cut === "remix" ? "Remix" : "Live");
  const run = $("#run"); clear(run);
  I.segs.forEach((s, k) => {
    const li = el("li"); li.dataset.k = k;
    li.appendChild(el("i", "", String(k + 1).padStart(2, "0")));
    const n = el("span", "", s.name); li.appendChild(n);
    const w = el("em", s.who === "you" ? "you" : "", (s.who === "you" ? "you " : "show ") + mmss(s.target || 0)); li.appendChild(w);
    li.addEventListener("click", () => jumpSeg(k));
    run.appendChild(li);
  });
  const ap = $("#apx"); clear(ap);
  I.apx.forEach((name, k) => { const b = el("button", "", (k + 1) + " · " + name.split(":")[0]); b.type = "button"; b.title = name; b.addEventListener("click", () => send("apx", {k})); ap.appendChild(b); });
  $("#tplan").textContent = "plan " + mmss(plan());
}
// a segment with no beats of its own is the hold at the end of the one before it
function jumpSeg(k){
  const s = I.segs[k];
  if (s.beats) return send("go", {id: s.beats[0]});
  const prev = I.segs[k - 1]; if (prev && prev.beats) send("go", {id: prev.beats[prev.beats.length - 1]});
}
function render(){
  if (!I || !St) return;
  const seg = St.seg >= 0 ? I.segs[St.seg] : null, beat = I.beats[St.cur] || {};
  const who = $("#who"), body = $("#body"); clear(body);
  const phase = St.phase;
  who.className = "who " + (phase === "show" ? "" : phase === "you" || phase === "end" ? "you" : phase === "wait" ? "wait" : phase);
  who.textContent = {cover: "On the cover", show: "Show is playing", you: "Your turn", end: "Your turn · last card", wait: "Click when ready", apx: "Appendix"}[phase] || phase;
  if (St.paused){ who.className = "who you"; who.textContent = "Paused · you have the floor"; }
  $("#act").textContent = seg ? (I.acts[seg.act] || "") : phase === "apx" ? "Appendix" : "";
  $("#segname").textContent = phase === "apx" ? I.apx[St.apx] : seg ? seg.name : phase === "cover" ? "Voice Is the OS" : "";
  if (phase === "cover"){
    body.appendChild(el("p", "", "Ready when you are. Next, the clicker or → starts the show."));
    const c = el("ul", "check");
    [["Sound", " Click the show screen once (or press F there for fullscreen). The Sound pill turns green."], ["Files", " Wait for READY at the top. After that the talk runs without Wi-Fi."], ["Screens", " Show window fullscreen on the projector, this window on your laptop."], ["Check", " Sound check plays the first line on the room speakers."]]
      .forEach(x => { const li = el("li"); li.appendChild(el("b", "", x[0])); li.appendChild(document.createTextNode(x[1])); c.appendChild(li); });
    body.appendChild(c);
  } else if (phase === "you" || phase === "end"){
    const notes = seg && seg.notes ? (Array.isArray(seg.notes) ? seg.notes : seg.notes[St.id] || []) : [];
    body.appendChild(bullets(notes));
    if (seg && seg.beats && St.phase === "you" && St.id !== "board"){ const i = seg.beats.indexOf(St.id); if (i >= 0 && i < seg.beats.length - 1) body.appendChild(el("p", "hint", "Next click shows " + (seg.beats[i + 1] === "board" ? "the QR code and the crew photos." : "the next takeaway."))); }
    if (St.id === "board") body.appendChild(el("p", "hint", "This is the end of the talk. Appendix tracks (below) are there for questions."));
  } else if (phase === "wait"){
    const nx = I.segs[St.seg + 1];
    body.appendChild(el("p", "", "The segment has finished. Click when you're ready" + (nx ? " for " + nx.name + "." : ".")));
  } else {
    if (St.paused) body.appendChild(el("p", "", "Paused mid-line. Pause (or K) again picks up from the same word."));
    // the show is playing: the words on air right now
    const id = St.line || (beat.lines || [])[0];
    if (id && id.startsWith("rx-") && I.rmx){
      const clip = I.rmx[id.slice(3)] || [], g = el("div", "say");
      clip.forEach((l, j) => { const on = j === St.utt; g.appendChild(el("span", "s " + l[0] + (on ? " on" : ""), l[0])); g.appendChild(el("span", "t" + (on ? " on" : ""), strip(l[1]))); });
      body.appendChild(g);
    } else if (id && I.lines[id]) body.appendChild(el("p", "", I.lines[id]));
    body.appendChild(el("p", "hint", phase === "apx" ? "Back returns to the end card from a track's first beat. End jumps there." : "Let it play. It moves on by itself" + (beat.hold ? " and stops at the end of this segment." : ".")));
  }
  // next up
  let nx = null;
  if (phase === "you" && seg && !seg.beats) nx = I.segs[St.seg + 1];
  else if (seg){ const i = seg.beats ? seg.beats.indexOf(St.id) : -1;
    if (i >= 0 && i < seg.beats.length - 1) nx = seg.key === "close" ? {name: seg.beats[i + 1] === "board" ? "The QR code and the crew photos" : "The next takeaway", who: "you"} : {name: seg.name + ", continued", who: seg.who};
    else nx = I.segs[St.seg + 1]; }
  else if (phase === "cover") nx = I.segs[0];
  $("#nextname").textContent = nx ? nx.name : "End of the talk";
  $("#nextwho").textContent = nx ? (nx.who === "you" ? "You speak" : "Show plays") + (nx.target ? " · about " + mmss(nx.target) : "") : "";
  $$("#run li").forEach(li => { const k = +li.dataset.k; li.classList.toggle("cur", k === St.seg); li.classList.toggle("done", St.seg >= 0 && k < St.seg); if (k === St.seg) li.scrollIntoView({block: "nearest"}); });
  $$("#apx button").forEach((b, k) => b.classList.toggle("cur", k === St.apx));
  // status pills
  const r = St.ready || [0, 0], rd = $("#ready");
  rd.textContent = r[1] && r[0] >= r[1] ? (St.miss ? "Ready · " + St.miss + " missing" : "Ready") : "Loading " + r[0] + "/" + r[1];
  rd.className = "pill " + (r[1] && r[0] >= r[1] ? (St.miss ? "bad" : "ok") : "warn");
  const sd = $("#snd"); sd.textContent = St.sound ? "Sound on" : "Sound off · click the show"; sd.className = "pill " + (St.sound ? "ok" : "warn");
  $("#nar").textContent = I.cut === "remix" ? "Eric + Daniel" : "Narrator · " + St.voice;
  $("#bblack").classList.toggle("on", !!St.black); $("#bpause").classList.toggle("on", !!St.paused); $("#bpause").textContent = St.paused ? "Resume" : "Pause";
  tick();
}
function tick(){
  const lk = $("#link"), live = Date.now() - lastSeen < 4000;
  lk.textContent = !St ? "Looking for the show…" : live ? "Connected" : "Show window not responding"; lk.className = "pill " + (!St ? "warn" : live ? "ok" : "bad");
  if (!I || !St) return;
  const now = Date.now(), seg = St.seg >= 0 ? I.segs[St.seg] : null;
  const tt = St.t0 ? (now - St.t0) / 1000 : 0, st = St.segT0 && seg ? (now - St.segT0) / 1000 : 0, tg = seg ? seg.target || 0 : 0;
  $("#tt").textContent = mmss(tt); $("#st").textContent = mmss(st);
  $("#splan").textContent = tg ? "about " + mmss(tg) : "";
  const over = tg && st > tg, late = tg && st > tg + 15;
  $("#sbox").className = late ? "late" : over ? "over" : ""; $("#sbar").className = "bar" + (late ? " late" : over ? " over" : "");
  $("#sbar i").style.width = (tg ? Math.min(100, st / tg * 100) : 0) + "%";
  $("#tbox").className = St.t0 && tt > plan() ? "late" : "";
  if (St.t0 && seg){
    const d = Math.round((St.segT0 - St.t0) / 1000 + Math.max(st, 0) - planBefore(St.seg) - Math.min(st, tg));
    $("#drift").textContent = Math.abs(d) < 5 ? "On time" : mmss(Math.abs(d)) + (d > 0 ? " behind plan" : " ahead of plan");
  } else $("#drift").textContent = "";
}
const $$ = s => Array.from(document.querySelectorAll(s));
if (chan) chan.onmessage = e => {
  const m = e.data; if (!m) return;
  if (m.t === "init"){ I = m; renderInit(); render(); }
  else if (m.t === "state"){ lastSeen = Date.now(); const first = !St; St = m; if (!I) send("hello"); else render(); if (first) render(); }
};
send("hello");
setInterval(() => { tick(); if (!St || Date.now() - lastSeen > 4000) send("hello"); }, 500);
setInterval(() => { if (!St){ const b = $("#body"); if (!b.firstChild){ b.appendChild(el("p", "", "Open the show in another window of this browser, from the same site:")); const o = el("div", "open"); [["Remix", "remix.html"], ["Live", "live.html"]].forEach(x => { const btn = el("button", "", "Open the " + x[0].toLowerCase() + " show"); btn.type = "button"; btn.addEventListener("click", () => window.open(x[1], "voice-is-the-os-show")); o.appendChild(btn); }); b.appendChild(o); } } }, 1500);
$("#bnext").addEventListener("click", () => send("next"));
$("#bprev").addEventListener("click", () => send("prev"));
$("#bblack").addEventListener("click", () => send("black"));
$("#bpause").addEventListener("click", () => send("pause"));
$("#bsound").addEventListener("click", () => send("sound"));
$("#bend").addEventListener("click", () => send("end"));
$("#breset").addEventListener("click", () => { if (confirm("Back to the cover and reset the timers?")) send("reset"); });
window.addEventListener("keydown", e => {
  const k = e.key;
  if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].indexOf(k) >= 0){ e.preventDefault(); send("next"); }
  else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].indexOf(k) >= 0){ e.preventDefault(); send("prev"); }
  else if (k === "b" || k === "B" || k === ".") send("black");
  else if (k === "k" || k === "K") send("pause");
  else if (k === "End") send("end");
  else if (k >= "1" && k <= "5") send("apx", {k: +k - 1});
});
