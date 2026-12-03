"use strict";
/* ═════════ the album: every beat, in order. All words are v1's. ═════════ */
const TEXT = /*TEXT*/null;
const TL = [
  {no: "00", name: "Voice Is the OS", side: "INTRO", artist: "A recap and case study of the ElevenLabs Summit in New York"},
  {no: "01", name: "The room is the product", side: "SIDE A · THE SHOW", artist: "David Geffen Hall · Lincoln Center · home of the New York Philharmonic"},
  {no: "02", name: "No safety net", side: "SIDE A · THE SHOW", artist: "Mati Staniszewski · Co-founder & CEO, ElevenLabs · Keynote · 10:00 AM"},
  {no: "03", name: "Try it yourself", side: "SIDE A · THE SHOW", artist: "The exhibit floor · Bancolombia and partners"},
  {no: "04", name: "The playbook", side: "SIDE A · THE SHOW", artist: "What ElevenLabs sold, and how it sold it"},
  {no: "05", name: "From answering to acting", side: "SIDE B · THE DAY", artist: "Customers Bank · Banco Inter · Nasdaq · with ElevenLabs · 10:45 AM"},
  {no: "06", name: "The 360-degree cost", side: "SIDE B · THE DAY", artist: "AWS · McKinsey · ElevenLabs · 11:55 AM"},
  {no: "07", name: "The drop", side: "SIDE B · THE DAY", artist: "Thirteen launches and upgrades, pressed onto twelve covers"},
  {no: "08", name: "Waste on the way to useful", side: "SIDE B · THE DAY", artist: "Eric Glyman, Ramp, with Mati Staniszewski · 4:30 PM"},
  {no: "09", name: "Which model answered?", side: "SIDE C · SO WHAT", artist: "So what"},
  {no: "10", name: "What I'm taking away", side: "SIDE C · SO WHAT", artist: "So what"},
  {no: "∞", name: "Two voices, found", side: "SIDE D · HIDDEN TRACK", artist: "Impact Program · 4:00 PM"},
  {no: "W", name: "The friction in frictionless", side: "BONUS TRACK", artist: "A century of talking machines · one hour in line"},
  {no: "—", name: "Liner notes", side: "LINER NOTES", artist: "Credits and sources"}
];
const KK = t => TL[t].side.split(" · ")[0] + " · " + TL[t].no + " · " + TL[t].name.toUpperCase();
const LOCK = t => ({type: "lock"});
// the twelve covers from v1's Drop, with their stickers and liner notes
const STICK = {"Live": {l: "LIVE NOW", c: "live"}, "Early access": {l: "EARLY ACCESS", c: "ea"}, "Preview": {l: "PREVIEW", c: "pre"}, "Roadmap": {l: "ROADMAP", c: "road"}, "Signed": {l: "SIGNED", c: "sign"}};
const COVERS = [
  {key: "realtime", t: "Eleven Realtime", status: "Live", bg: "#ff5a3c", fg: "#160f2a", ac: "#ffffff", m: "s2s",
    short: "Speech in, speech out. A new model family built for fast voice agents.",
    facts: "A new family of speech-to-speech models for voice agents, built for speed: about 570 ms to first audio, per its launch listing.",
    read: "Speech-to-speech skips the text step compliance teams review. Make sure a full transcript still exists for every call."},
  {key: "scribe", t: "Scribe v3", status: "Live", bg: "#ffd23f", fg: "#121530", ac: "#3a55ff", m: "scribe",
    short: "Speech-to-text with fewer errors, live speaker labels and a medical edition.",
    facts: "About 27% fewer word errors than v2 across 102 languages, per ElevenLabs. Scribe v3 Live labels speakers in real time and predicts turns, so agents stop cutting people off. A Medical edition handles clinical vocabulary.",
    read: "Transcription accuracy is a compliance control. A misheard account number is a complaint waiting to happen."},
  {key: "v4", t: "Eleven v4", status: "Live", bg: "#6a3cff", fg: "#ffffff", ac: "#ffd23f", m: "waves",
    short: "The most emotive text-to-speech model ElevenLabs has shipped.",
    facts: "ElevenLabs' most emotive text-to-speech model, released in late September and on show throughout the summit.",
    read: "More human voices are great for the experience. They also make clear, early disclosure that the caller is talking to an AI non-negotiable."},
  {key: "engine", t: "Interaction Engine", status: "Preview", bg: "#121530", fg: "#ffffff", ac: "#2cc8e6", m: "router",
    short: "The conductor: turn-taking, interruptions, and which model speaks when.",
    facts: "Runs the conversation under the hood: turn-taking, interruptions, and choosing which model handles each step. Simple tasks go to cheaper models, hard ones to frontier models.",
    read: "The one I'd watch most closely. Great economics, and it means one call can be answered by several models. Ask for per-turn model lineage before you ask for a demo."},
  {key: "elevenai", t: "ElevenAI", status: "Early access", bg: "#f4efe6", fg: "#121530", ac: "#ff5a3c", m: "checklist",
    short: "Meeting notes, dictation and follow-ups in one work app.",
    facts: "A work app that records meetings, in person too, tells attendees they're being recorded, and writes notes and action items. Dictation in 90+ languages into any app. Agents can take the follow-ups, like drafting the email. Built on Scribe v3.",
    read: "In a broker-dealer, a meeting recorder is a recordkeeping system. Decide what counts as a business record before someone installs it."},
  {key: "memory", t: "Memory", status: "Roadmap", bg: "#19b3c9", fg: "#0b1d26", ac: "#ffffff", m: "cards",
    short: "Agents that recognize returning customers and keep structured notes.",
    facts: "ElevenAgents will recognize returning customers and turn each conversation into structured notes. The CRM stays the system of record. No launch date yet.",
    read: "Records management with a friendlier name. Retention schedules, deletion requests and consent have to be designed in, and keeping the CRM as the source of truth makes that easier."},
  {key: "routines", t: "Routines", status: "Roadmap", bg: "#b8e04a", fg: "#13210a", ac: "#ffffff", m: "loop",
    short: "Multi-step work before, during and after a call.",
    facts: "Multi-step automations before, during and after a call, connected to business systems. No launch date yet.",
    read: "This is where answering becomes acting. Every routine needs an owner, a scoped entitlement and a log a second-line reviewer can read."},
  {key: "custom", t: "Custom Models", status: "Roadmap", bg: "#ff6fae", fg: "#1a0e1f", ac: "#ffffff", m: "dial",
    short: "Fine-tune voices and open models on your own conversations.",
    facts: "Fine-tune selected open-source LLMs and ElevenLabs voice models on your own deployment data, working directly with ElevenLabs researchers. Selected enterprises first, in the coming months.",
    read: "The biggest unlock for banks and the heaviest lift for model risk. Settle consent for training on customer calls before anything else."},
  {key: "partners", t: "Partners + Marketplace", status: "Live", bg: "#2f46e8", fg: "#ffffff", ac: "#ffd23f", m: "grid",
    short: "550+ partners in 44 countries, plus a marketplace of industry apps.",
    facts: "A partner program with 550+ organizations in 44 countries, and a Marketplace of partner-built industry apps. Buying through the Marketplace is planned for next year.",
    read: "Third-party risk just gained a fourth party. Know who built the app your agent runs, and who supports it at 2 a.m."},
  {key: "nvidia", t: "NVIDIA Expansion", status: "Live", bg: "#0d0f14", fg: "#e9ecf8", ac: "#2cc8e6", m: "chip",
    short: "A new model inside ElevenAgents, and a push into sovereign, on-prem deployments.",
    facts: "Nemotron 3.5 Super VL is live inside ElevenAgents. ElevenLabs is also adding NVIDIA capacity aimed at large deployments with strict security and data-residency needs, including an on-prem agent for Poland's national e-Health platform. On stage, NVIDIA's Kari Briski and ElevenLabs' Alex Holt covered models, infrastructure and sovereignty at scale.",
    read: "Capacity built for data residency tells you who they're selling to next: regulated, sovereign and on-prem buyers. The NVIDIA session title said it outright: sovereignty at scale."},
  {key: "mckinsey", t: "McKinsey Alliance", status: "Signed", bg: "#ff9f1c", fg: "#1b1206", ac: "#ffffff", m: "rings",
    short: "Agents plus a transformation practice, sold together.",
    facts: "An alliance pairing ElevenAgents with McKinsey's transformation practice and QuantumBlack, AI by McKinsey.",
    read: "A sign the buyer is moving from the innovation lab to the operating committee. That's when governance stops being optional."},
  {key: "impact", t: "Impact Program", status: "Live", bg: "#c81d3a", fg: "#ffffff", ac: "#ffd23f", m: "mic",
    short: "Free voice restoration, now with veterans, songwriters and NYU Langone.",
    facts: "Free, lifetime voice restoration for people with permanent voice loss. New at the summit: the Wounded Warrior Project, free ElevenMusic for songwriters through SONA, and NYU Langone's Rusk Rehabilitation.",
    read: "The best argument for this technology, and the best argument for strong consent and verification around it."}
];
const MOVES = [
  ["Let the room make the argument.", "A company selling lifelike voice launched in the home of the New York Philharmonic."],
  ["Demo live.", "Real product, real time, no recordings. It's the riskiest kind of demo and the only kind that proves reliability."],
  ["Talk to the buyer, not the builder.", "Plain language and outcomes, so the room could hold executives, not just engineers."],
  ["Let people try it.", "Partner booths with live agents, like Bancolombia's. Proof beats claims, as long as you're honest about the scope."]
];
const TAKE = [
  ["Govern voice agents as a channel.", "Hold them to the same bar as a branch or the app: disclosures, complaints handling, QA sampling and accessibility."],
  ["Retire voice as a credential.", "Keep voice as the interface. Verify identity with factors a clone can't copy."],
  ["Start where acting has hard limits.", "Pick high-volume flows with firm thresholds and a fast human handoff, then widen the scope on evidence."],
  ["Demand per-turn lineage.", "Transcript, model, version, action and reason, exportable for every call."],
  ["Treat memory and training data as records.", "Design retention, consent and deletion on day one, not after the first exam finding."],
  ["Budget for the 360.", "Plan for what automation pushes downstream: the hard calls, the demand spikes, and the people and reviewers behind the agent."]
];
const B = (tr, id, label, lines, head, o) => Object.assign({tr, id, label, lines, head}, o || {});
const BEATS = [
  // 00 · the cover
  B(0, "title", "Title", [], {type: "title"}),
  B(0, "badge", "Voice is the OS", ["intro-0"], {kick: "A RECAP AND CASE STUDY", h: "Voice is the OS.", sub: "The ElevenLabs Summit · David Geffen Hall, Lincoln Center · New York · November 11, 2026"}, {hl: true}),
  B(0, "case", "The case", ["intro-1"], {kick: "PART RECAP, PART CASE STUDY", h: "Read with one question in mind:", acc: "what does all of this mean if you work somewhere a regulator reads the transcripts?"}, {hl: true}),
  B(0, "numbers", "By the numbers", [], {kick: "SUMMIT · NEW YORK · 11·11"}, {open: true, wait: 8000}),
  // 01 · the room is the product
  B(1, "arrival", "Into Lincoln Center", ["room-0"], {type: "lock"}, {hl: true}),
  B(1, "venue", "The venue", ["room-1"], {h: "Instead it held the summit at Lincoln Center, in David Geffen Hall,", acc: "the home of the New York Philharmonic.", sub: "ElevenLabs could have rented a convention center or a hotel ballroom."}),
  B(1, "demo", "The first demo", ["room-2"], {h: "The venue was the first demo,", acc: "and nobody had to say so.", sub: "A building engineered for the best sound in the city."}),
  B(1, "seats", "2,000 of 2,200", ["room-3"], {stat: 2000, of: "/2,200", sub: "Attendees, in a concert hall with about 2,200 seats.", fill: true}),
  B(1, "panels", "Shaped after sound", ["room-4"], {h: "Even its wood panels are shaped after sound waves.", sub: "For a company that sells sound, that isn't a backdrop. It's an argument."}),
  B(1, "quote", "The line", ["room-5"], {type: "quote", h: "You don't tell people your voices sound real.", h2: "You book the room where sound gets judged."}, {hl: true}),
  B(1, "ambition", "Ambition", ["room-6"], {h: "Launches you want people to remember", acc: "happen in concert halls.", sub: "It also says something about ambition. Developer conferences happen in hotel ballrooms."}),
  // 02 · no safety net
  B(2, "live-in", "No safety net", ["live-0"], {type: "lock"}, {hl: true}),
  B(2, "live-fear", "The fear", ["live-1"], {h: "These systems are probabilistic.", acc: "Audiences aren't.", sub: "Anyone who has run an AI demo knows the fear."}),
  B(2, "live-live", "Live, and flawless", ["live-2"], {h: "Mati ran it live anyway,", acc: "and it was flawless.", sub: "There was no sizzle reel and no recording with a confident voiceover."}),
  B(2, "live-proof", "Proof, not editing", ["live-3"], {type: "quote", h: "Live is the only demo that proves reliability.", h2: "A recording only proves editing."}, {hl: true}),
  B(2, "live-words", "Plain language", ["live-4"], {h: "The story came in outcomes a CFO or a head of customer experience", acc: "could repeat on Monday.", sub: "Just as telling was the language. It wasn't overtly technical."}),
  B(2, "live-quote", "Mati's line", ["live-5"], {type: "quote", h: "If AI is going to work for us, and alongside us,", h2: "it will need to interact naturally and intuitively with people in many different settings.", cite: "Mati Staniszewski, at the summit"}, {hl: true}),
  B(2, "live-stage", "A bigger stage", ["live-6"], {h: "The company developers made famous was speaking past them,", acc: "to the executives who sign enterprise contracts.", sub: "This felt like ElevenLabs arriving on a bigger stage."}),
  // 03 · try it yourself
  B(3, "booths-in", "Try it yourself", ["booths-0"], {type: "lock"}, {hl: true}),
  B(3, "booths-try", "If you don't believe us", ["booths-1"], {h: "If you don't believe us,", acc: "try it.", sub: "Partners set up small booths with their own agents running live, and you could walk up and talk to them."}),
  B(3, "booths-banco", "Bancolombia's booth", ["booths-2"], {kick: "BANCOLOMBIA · CUSTOMER SUPPORT FAQ", h: "It was impressive,", acc: "and it was honest about where it is.", sub: "You put on the headphones, held a button to talk, and asked it about the bank."}),
  B(3, "booths-send", "How can I send money?", ["booths-3"], {h: "Built to tell you how,", acc: "not to do it for you.", sub: "The ambition to go agentic is clear but not there yet."}),
  B(3, "booths-reg", "The regulator in the room", ["booths-4"], {h: "In regulated finance, the regulator is in the room", acc: "even at a trade-show booth.", sub: "The demo screen noted that the bank is supervised by Colombia's Financial Superintendency."}),
  B(3, "booths-proof", "Belief and proof", ["booths-5"], {type: "quote", h: "A keynote creates belief.", h2: "A booth creates proof."}, {hl: true}),
  B(3, "booths-vouch", "Brand on the line", ["booths-6"], {h: "A customer vouching for the product", acc: "with its own brand on the line.", sub: "From a marketing seat, the booths were the smartest money spent."}),
  B(3, "booths-listen", "The listening room", ["booths-7"], {kick: "THE LISTENING ROOM", h: "It didn't pitch anything.", acc: "It let the voices do the work.", sub: "New Yorkers' stories, captioned on a screen built like a giant speaker."}),
  // 04 · the playbook
  B(4, "play-in", "The playbook", ["playbook-0"], {type: "lock"}, {hl: true}),
  B(4, "play-layer", "The interaction layer", ["playbook-1"], {kick: "THE THESIS", h: "The interaction layer:", acc: "the software between people and every model they talk to.", sub: "It listens, decides whose turn it is, picks which model should do the thinking, and answers."}),
  B(4, "play-quote", "Critical infrastructure", ["playbook-2"], {type: "quote", h: "Within a few years, conversational agents will become critical infrastructure for every enterprise,", h2: "as essential as cloud or payments.", cite: "Mati Staniszewski, opening keynote"}, {hl: true}),
  B(4, "play-pay", "Payments-grade", ["playbook-3"], {h: "Payments-grade infrastructure comes with", acc: "payments-grade expectations.", sub: "Payments is the most supervised plumbing we run."}),
  B(4, "play-moves", "Four moves", ["playbook-4"], {h: "How they sold it is", acc: "the part worth stealing.", sub: "Four moves."}),
  B(4, "play-1", "Move 1 · The room", ["playbook-5"], {kick: "MOVE 1 OF 4", h: MOVES[0][0], sub: MOVES[0][1]}),
  B(4, "play-2", "Move 2 · Demo live", ["playbook-6"], {kick: "MOVE 2 OF 4", h: MOVES[1][0], sub: MOVES[1][1]}),
  B(4, "play-3", "Move 3 · The buyer", ["playbook-7"], {kick: "MOVE 3 OF 4", h: MOVES[2][0], sub: MOVES[2][1]}),
  B(4, "play-4", "Move 4 · Try it", ["playbook-8"], {kick: "MOVE 4 OF 4", h: MOVES[3][0], sub: MOVES[3][1]}),
  B(4, "play-ahead", "Ship into it", ["playbook-9"], {h: "Great marketing buys attention,", acc: "and now ElevenLabs has to ship into it.", sub: "The story still runs ahead of the product. Much of what was announced is preview or roadmap."}),
  // 05 · from answering to acting
  B(5, "fin-in", "From answering to acting", ["finance-0"], {type: "lock"}, {hl: true}),
  B(5, "fin-stat", "2M+ a month", ["finance-1"], {kick: "BANCO INTER", stat: 2000000, plus: "+", of: "/mo", sub: "Customer service interactions at Banco Inter, in Portuguese, English and Spanish."}),
  B(5, "fin-wave", "The next wave", ["finance-2"], {kick: "10:45 AM · PANEL", h: "The first wave of voice agents answered questions.", acc: "The next wave does things.", sub: "It checks the balance, and then it moves the money."}),
  B(5, "fin-verb", "One verb", ["finance-3"], {h: "That one verb changes", acc: "the risk profile completely.", sub: "An agent that answers is a content problem. An agent that acts is a controls problem."}),
  B(5, "fin-quote", "Customers Bank", ["finance-4"], {type: "quote", h: "Full self-service for the ones that don't want to interact with humans,", h2: "and human beings powered by agents for the people that value the interaction.", cite: "Carlos Coto, Customers Bank, describing its ElevenLabs rollout"}, {hl: true}),
  B(5, "fin-handoff", "The handoff", ["finance-5"], {h: "The human handoff is part of the product.", acc: "Design it first, measure it, and make it fast.", sub: "That's the framing I'd hand to any regulated team."}),
  // 06 · the 360-degree cost
  B(6, "cost-in", "The 360-degree cost", ["scale-0"], {type: "lock"}, {hl: true}),
  B(6, "cost-hidden", "Hidden costs", ["scale-1"], {kick: "11:55 AM · PANEL", h: "The hidden costs of AI.", acc: "He called it the 360-degree cost.", sub: "“What it takes to scale AI across the enterprise” · Matt Yanchyshyn, AWS"}),
  B(6, "cost-demand", "When demand explodes", ["scale-2"], {h: "What happens", acc: "when demand explodes?", sub: "If you automate one step, who handles the next one your support team inherits?"}),
  B(6, "cost-moves", "It moves", ["scale-3"], {type: "quote", h: "Automation doesn't remove work.", h2: "It moves it, and sometimes it multiplies it."}, {hl: true}),
  B(6, "cost-bank", "The whole system", ["scale-4"], {h: "Budget for the whole system,", acc: "not just the bot.", sub: "The agent scales instantly. The back office, the reviewers and the complaint handlers don't."}),
  B(6, "cost-stat", "90%+ at AWS", ["scale-5"], {kick: "AWS", stat: 90, plus: "%+", sub: "AI utilization at AWS, sustained for years, as Matt Yanchyshyn described it."}),
  B(6, "cost-tools", "The right tools", ["scale-6"], {type: "quote", h: "Choose the right tools,", h2: "and obsess over the rest.", cite: "The AWS philosophy, as Matt Yanchyshyn put it"}, {hl: true}),
  B(6, "cost-purpose", "Purpose", ["scale-7"], {h: "Adoption comes from purpose,", acc: "not from any particular tool.", sub: "There's no shortage of shiny tools."}),
  B(6, "cost-spec", "Product engineers", ["scale-8"], {kick: "PRODUCT ENGINEERS", h: "Generate product in a spec-driven way,", acc: "not to generate stuff.", sub: "Real skill in building the harness: the specs, tests and guardrails around the AI."}),
  B(6, "cost-audit", "An auditor can read it", ["scale-9"], {h: "A spec is something", acc: "an auditor can read.", sub: "The shortest path to AI that passes review."}),
  B(6, "cost-talent", "A talent revolution", ["scale-10"], {kick: "YAEL TAQQU · MCKINSEY", h: "A technology revolution,", acc: "and a talent revolution.", sub: "Most leaders arrive with the boldness. The humility has to be learned."}),
  B(6, "cost-bold", "Bold and humble", ["scale-11"], {type: "quote", h: "Bold enough to ship.", h2: "Humble enough to scope it."}, {hl: true}),
  B(6, "cost-posture", "The posture", ["scale-12"], {h: "Bold enough to put a live agent in front of strangers,", acc: "humble enough to keep it to the questions it can answer well.", sub: "That's the posture regulated industries need right now."}),
  // 07 · the drop
  B(7, "drop-in", "The drop", ["drop-0"], {type: "lock"}, {hl: true}),
  B(7, "drop-covers", "Twelve covers", ["drop-1"], {kick: "13 LAUNCHES · 12 COVERS", h: "Thumb through", acc: "the releases.", sub: "ElevenLabs counted thirteen launches and upgrades. I've pressed them onto twelve covers."}),
  B(7, "drop-sticker", "Watch the sticker", ["drop-2"], {h: "It's a timeline,", acc: "and it tells you when to start the governance work: now.", sub: "Watch the sticker on each one."}),
  B(7, "drop-nvidia", "Sovereignty", ["drop-3"], {kick: "NVIDIA · SOVEREIGNTY AT SCALE", h: "For anyone in a regulated or government-adjacent business,", acc: "that last word is the one to watch."}),
  ...COVERS.map((c, k) => B(7, "cover-" + c.key, "Cover " + String(k + 1).padStart(2, "0") + " · " + c.t, [], {type: "cover", c: k}, {open: true, wait: 9500, cover: k})),
  // 08 · waste on the way to useful
  B(8, "ramp-in", "Waste on the way to useful", ["ramp-0"], {type: "lock"}, {hl: true}),
  B(8, "ramp-ai", "An AI-first company", ["ramp-1"], {kick: "4:30 PM · CLOSING SESSION", h: "How a company actually", acc: "captures the potential of AI.", sub: "Eric Glyman, Ramp, in conversation with Mati Staniszewski."}),
  B(8, "ramp-waste", "The price of useful", ["ramp-2"], {h: "Some AI waste is", acc: "the price of AI usefulness.", sub: "The mistake is getting stuck in that phase instead of moving past it to purpose."}),
  B(8, "ramp-useful", "Waste to useful", ["ramp-3"], {type: "quote", h: "You have to waste some AI", h2: "to get to useful AI."}, {hl: true}),
  B(8, "ramp-sandbox", "A sanctioned sandbox", ["ramp-4"], {h: "A sanctioned sandbox is far cheaper", acc: "than the shadow AI that fills the gap.", sub: "In a bank, “waste” is a hard word to say out loud."}),
  B(8, "ramp-2023", "2 + 2 = 11", ["ramp-5"], {kick: "2023", stat: "2 + 2 = 11", sub: "What a chatbot might have told you in 2023, in Eric Glyman's example."}),
  B(8, "ramp-math", "Unsolved math", ["ramp-6"], {h: "Today, models are solving math problems", acc: "no mathematician had ever solved.", sub: "This year an internal OpenAI model disproved an 80-year-old Erdős conjecture, and outside mathematicians checked the proof."}),
  B(8, "ramp-keepup", "No time to stand still", ["ramp-7"], {h: "An exciting time to be building,", acc: "and no time to stand still.", sub: "Controls that assume the technology stands still will be out of date before they're signed."}),
  // 09 · which model answered?
  B(9, "lin-in", "Which model answered?", ["lineage-0"], {type: "lock"}, {hl: true}),
  B(9, "lin-engine", "The Interaction Engine", ["lineage-1"], {kick: "THE INTERACTION ENGINE", h: "Something cheap to triage,", acc: "something frontier-grade for the hard part.", sub: "The most important thing ElevenLabs previewed, and the least flashy."}),
  B(9, "lin-said", "“The AI said it”", ["lineage-2"], {h: "In a bank, “the AI said it”", acc: "is not an answer.", sub: "For every turn: which model spoke, which version, what it was given, and why the router picked it."}),
  B(9, "lin-inventory", "The model inventory", ["lineage-3"], {type: "quote", h: "One customer call can now be answered by several models.", h2: "Each of them belongs in the model inventory."}, {hl: true}),
  B(9, "lin-export", "Before Memory", ["lineage-4"], {h: "If I were ElevenLabs,", acc: "I'd ship that before Memory.", sub: "The vendor that makes lineage a standard export, per call and per turn, becomes the easiest one in the room to approve."}),
  // 10 · what I'm taking away
  B(10, "take-in", "What I'm taking away", ["takeaways-0"], {type: "lock"}, {hl: true}),
  B(10, "take-six", "Six things", ["takeaways-1"], {h: "Six things I'd put in front of any risk committee", acc: "looking at voice agents this year."}),
  ...TAKE.map((t, k) => B(10, "take-" + (k + 1), "Takeaway " + (k + 1), ["takeaways-" + (k + 2)], {kick: "TAKEAWAY " + (k + 1) + " OF 6", h: t[0], sub: t[1]}, {take: k, hl: true})),
  // ∞ · two voices, found
  B(11, "enc-in", "Two voices, found", ["encore-0"], {type: "lock"}, {hl: true}),
  B(11, "enc-stage", "The Impact Program", ["encore-1"], {kick: "4:00 PM · IMPACT PROGRAM", h: "Two artists took the stage and performed new songs", acc: "in voices made with ElevenLabs.", sub: "The moment that stayed with me had nothing to do with banking."}),
  B(11, "enc-voices", "Two voices", ["encore-2"], {h: "Greg Kellner rebuilt his singing voice from old recordings.", acc: "Abdi Omar never had a spoken voice at all.", sub: "With ElevenLabs he designed the voice he had always wanted, then made music with it."}),
  B(11, "enc-quote", "Deserve to be heard", ["encore-3"], {type: "quote", h: "It is what we could make possible for millions of other people", h2: "who deserve to be heard.", cite: "Abdi Omar, writing on LinkedIn after the summit"}, {hl: true}),
  B(11, "enc-program", "The program, widened", ["encore-4"], {kick: "THE IMPACT PROGRAM, WIDENED", h: "Free, lifetime voice restoration", acc: "for people with permanent voice loss.", sub: "Plus free ElevenMusic for songwriters, the Wounded Warrior Project, and a path for patients at NYU Langone's Rusk Rehabilitation."}),
  B(11, "enc-forge", "Forgeable, and found", ["encore-5"], {h: "The same technology that makes a voice forgeable", acc: "gave one man his singing voice back, and gave another a voice for the very first time."}, {hl: true}),
  B(11, "enc-good", "Keep the good part", ["encore-6"], {h: "Both things are true.", acc: "Get the controls right, so that we get to keep the good part.", sub: "That's exactly why the industries I care about need to get the controls right."}, {hl: true}),
  // W · the wormhole (bonus)
  B(12, "portal", "Into the wormhole", ["w-in"], {kick: "BONUS TRACK · THE WORMHOLE", h: "The friction in", acc: "frictionless.", sub: "A century of talking machines · one hour in line"}, {hl: true, lag: true}),
  B(12, "phonograph", "1877 · Anticipation", ["w-phonograph"], {type: "era", kick: "1877 · PHONOGRAPH", h: "Anticipation", sub: "In the line: Free merch. We got in line."}, {hl: true, lag: true, stop: 0}),
  B(12, "answering-machine", "1990s · Resignation", ["w-answering"], {type: "era", kick: "1990s · ANSWERING MACHINE", h: "Resignation", sub: "In the line: Sessions came and went while we waited."}, {hl: true, lag: true, stop: 1, fly: ["telephone", "radio", "transistor", "walkman"]}),
  B(12, "voice-agent", "2026 · Realization", ["w-agent"], {type: "era", kick: "2026 · VOICE AGENT, OVER HEADPHONES", h: "Realization", sub: "In the line: Three spoken questions for every person. That's why."}, {hl: true, lag: true, stop: 2, fly: ["ipod", "phone"]}),
  B(12, "twist", "The twist", ["w-out"], {kick: "THE TWIST", h: "Friction doesn't disappear.", acc: "It moves.", sub: "Every machine in this tunnel was built to make talking easier. The newest one did. It also made an hour-long line."}, {hl: true, lag: true, open: true}),
  // liner notes
  B(13, "liner", "Liner notes", [], {kick: "LINER NOTES", h: "Recorded live at", acc: "David Geffen Hall.", sub: "Written by Carson Boykin after the ElevenLabs Summit at Lincoln Center on November 11, 2026."}, {open: true, wait: 20000})
];
const BI = {}; BEATS.forEach((b, i) => BI[b.id] = i);
// the machines' lines are their own voices; everything else is read by the narrator you pick
const MACH = {"w-phonograph": 1, "w-answering": 1, "w-agent": 1};
