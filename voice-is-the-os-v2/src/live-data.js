/* ═════════ the live cuts: ten minutes for a room ═════════
   "live":  the narrator plays each segment and stops; the presenter speaks in between.
   "remix": Eric (who was there) and Daniel (who wasn't) carry it; the presenter opens and closes.
   Every word the show says comes from the recap; the presenter's talking points are drafts to make their own. */
const LIVE_URL = "https://nativeeridian.github.io/claude-experiments/voice-is-the-os-v2/";
const LIVE_QR = /*QR*/"";
const RMX = /*RMX*/null; // remix only: each clip's lines and who speaks when
const LIVE_ACTS = ["", "How they won the room", "What it felt like", "What it means for us", "Takeaways"];
const LIVE_SEGS = [
  {key: "open", name: "Cold open", act: 0, who: "show", beats: ["badge", "case"], target: {live: 36, remix: 41}},
  {key: "why", name: "Why I went", act: 0, who: "you", target: {live: 40, remix: 30}, notes: {
    live: ["[Your name], [your role]. I was at the ElevenLabs Summit at Lincoln Center on November 11.",
      "Three parts: how they won the room, what it felt like to stand in it, and what it means for us.",
      "Hold the question it just asked: what does this mean where a regulator reads the transcripts?"],
    remix: ["[Your name], [your role]. I was at the ElevenLabs Summit at Lincoln Center on November 11.",
      "Two ElevenLabs voices tell it. Eric tells my story; Daniel asks what you'd ask, and he isn't buying all of it.",
      "Three parts: how they won the room, what it felt like, and what it means for us."]}},
  {key: "room", name: "The marketing masterclass", act: 1, who: "show", beats: {live: ["venue", "quote", "ambition", "play-3"], remix: ["venue", "quote"]}, target: {live: 44, remix: 33}},
  {key: "demo", name: "The keynote and the live demo", act: 1, who: "show", beats: {live: ["live-fear", "live-live", "live-proof"], remix: ["live-live", "live-proof"]}, target: {live: 46, remix: 56}},
  {key: "booth", name: "The booths where I tried it", act: 1, who: "show", beats: ["booths-try", "booths-banco", "booths-proof", "play-ahead"], target: {live: 56, remix: 58}},
  {key: "steal", name: "What we can steal", act: 1, who: "you", cuts: ["live"], target: {live: 40}, notes: {
    live: ["Four moves worth stealing: let the room make the argument, demo live, talk to the buyer, let people try it.",
      "At the Bancolombia booth I asked how to send money. It told me how. It didn't do it for me.",
      "That's the gap between answering and acting. The next wave of agents moves the money."]}},
  {key: "worm", name: "The merch line", act: 2, who: "show", beats: {live: ["portal", "phonograph", "answering-machine", "voice-agent", "twist"], remix: ["portal", "phonograph", "voice-agent", "merch", "merch-line"]}, target: {live: 68, remix: 99}},
  {key: "moves", name: "Where the friction moves", act: 2, who: "you", cuts: ["live"], target: {live: 30}, notes: {
    live: ["We stood in that line for an hour. Three spoken questions for every person.",
      "The newest machine made talking easier, and it made the line longer.",
      "Friction doesn't disappear. It moves. When we make something effortless, ask where the effort lands."]}},
  {key: "waste", name: "Waste on the way to useful", act: 3, who: "show", beats: {live: ["ramp-ai", "ramp-waste", "ramp-useful", "ramp-sandbox"], remix: ["ramp-ai", "ramp-waste", "ramp-sandbox"]}, target: {live: 54, remix: 47}},
  {key: "cost", name: "The hidden cost of AI", act: 3, who: "show", beats: {live: ["cost-hidden", "cost-demand", "cost-moves", "cost-bank"], remix: ["cost-hidden", "year-routine", "year-crisis", "year-surge"]}, target: {live: 75, remix: 73}},
  {key: "close", name: "Three takeaways", act: 4, who: "you", beats: ["close-1", "close-2", "close-3", "board"], target: {live: 75, remix: 95}, notes: {
    "close-1": ["Voice is the OS. You talk, it listens, and then it acts.", "The first wave of agents answered questions. The next wave does things."],
    "close-2": ["Waste on the way to useful. Some waste is the price of usefulness.", "A sanctioned sandbox gets us there, and it's far cheaper than the shadow AI that fills the gap."],
    "close-3": ["Budget for the 360. Automation doesn't remove work. It moves it.", "Plan for the hard calls, the demand spikes, and the people and reviewers behind the agent."],
    board: ["These are the people I was there with. Thank them.", "The full album is behind the QR code. What they launched is in the appendix if anyone asks."],
    "board-remix": ["Your cue is Daniel's line: \u201cThe one who actually stood in that line is right there.\u201d", "That was me. Thank the people in these photos.", "Point to the QR code for the full album. Launch details are in the appendix if anyone asks."]}}
];
// beats only the remix has, and the remix's headlines where the narrator's no longer fit
const LIVE_NEW = {
  merch: {tr: 12, label: "The merch booth", head: {kick: "THE MERCH BOOTH", h: "Three spoken questions", acc: "for every person."}},
  "merch-line": {tr: 12, label: "The bottleneck", head: {kick: "THE TWIST", h: "Friction doesn't disappear.", acc: "It moves."}},
  "year-routine": {tr: 6, label: "One customer's year", head: {kick: "ONE CUSTOMER'S YEAR", h: "The agent handles", acc: "every easy moment."}},
  "year-crisis": {tr: 6, label: "The first human conversation", head: {kick: "ONE CUSTOMER'S YEAR", h: "Don't let the first human conversation", acc: "be the worst one."}},
  "year-surge": {tr: 6, label: "The surge", head: {kick: "THE 360-DEGREE COST", h: "Budget for the whole system,", acc: "not just the bot."}}
};
const LIVE_HEAD = {remix: {
  "live-live": {kick: "10:00 AM \u00b7 OPENING KEYNOTE", h: "Mati Staniszewski, co-founder and CEO,", acc: "ran a real customer relationship live."},
  portal: {kick: "BETWEEN SESSIONS", h: "A line for free merch", acc: "that wrapped the whole floor."}
}};
// the close: three takeaways, then the QR code with the crew photos
const LIVE_TAKE = [
  {n: "01", t: "Voice is the OS.", s: "You talk, it listens, and then it acts.", c: "#ffbd2e",
    icon: '<path d="M16 30h66a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H46l-14 14V78H16a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10z"/><path class="ac" d="M30 46v18M40 40v30M50 48v14M60 42v26M70 50v10"/><path d="M104 56h28M124 46l10 10-10 10"/><circle cx="166" cy="56" r="22"/><path class="ac" d="M155 56l8 8 14-16"/>'},
  {n: "02", t: "Waste on the way to useful.", s: "A sanctioned sandbox is how you get to useful.", c: "#2cc6e4",
    icon: '<circle cx="30" cy="76" r="20"/><path d="M17 68l12 7-8 9 17-2M28 60l4 9"/><circle cx="74" cy="90" r="14"/><path d="M65 86l9 5 5-9"/><path class="ac dash" d="M90 70C112 40 126 36 142 46"/><path d="M142 38l48-14-26 50-8-20z"/><path d="M156 54l34-30"/>'},
  {n: "03", t: "Budget for the 360.", s: "Plan for what automation pushes downstream.", c: "#ff6748",
    icon: '<circle cx="100" cy="60" r="38"/><path class="ac" d="M138 60a38 38 0 0 1-6 21"/><path d="M126 76l6 8 8-8"/><text x="100" y="69" class="eq sm" text-anchor="middle">360</text>'}
];
// the appendix, for questions: whole tracks from the full album, by track number
const LIVE_APPENDIX = [
  {name: "The drop: 13 launches on 12 covers", tr: 7},
  {name: "From answering to acting", tr: 5},
  {name: "Which model answered?", tr: 9},
  {name: "Six takeaways for a risk committee", tr: 10},
  {name: "Two voices, found", tr: 11}
];
