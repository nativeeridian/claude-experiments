# claude-experiments

## Voice Is the OS

A recap and marketing case study of the ElevenLabs Summit in New York (11.11.2026), read through a financial-services lens. Built as an "album": a scroll-drawn signal ribbon, a now-playing bar, a carousel of release covers, photos from the room, and narration you can play.

- Page: [`voice-is-the-os/index.html`](voice-is-the-os/index.html)
- Bonus track (behind the ∞ on the hidden track): [`voice-is-the-os/bonus/index.html`](voice-is-the-os/bonus/index.html). Its wormhole voices come from `python3 voice-is-the-os/tools/wormhole_voices.py --help` (ElevenLabs Voice Design; writes `voice-is-the-os/bonus/audio/`). The essay isn't narrated yet.
- Live (once GitHub Pages is on): https://nativeeridian.github.io/claude-experiments/voice-is-the-os/
- Narration: `python3 voice-is-the-os/tools/narrate.py --help` (ElevenLabs; writes `voice-is-the-os/audio/`)

## Voice Is the OS, v2: Print and Planes

The same recap and case study with the same words, rebuilt as a narrated show you click through. Every track gets its own world made of flat printed planes, the photos from the room appear as halftone prints, and you can pick from three narrators. v1 above is unchanged.

- Page: [`voice-is-the-os-v2/index.html`](voice-is-the-os-v2/index.html), one self-contained file with `audio/` and `photos/` beside it
- Live (GitHub Pages, once merged): https://nativeeridian.github.io/claude-experiments/voice-is-the-os-v2/
- Source: `voice-is-the-os-v2/src/`. Rebuild the page with `python3 voice-is-the-os-v2/src/build.py`. Add `--site-url https://your-domain/` so the share card and canonical link point at wherever it's deployed. `voice-envelopes.json` holds each narration line's loudness envelope, measured from the files in `audio/`; the page uses it to animate the voice.
- Cloudflare Pages: connect this repo with no build command and `voice-is-the-os-v2` as the build output directory, or upload that folder directly. `_headers` adds security and cache headers there.
