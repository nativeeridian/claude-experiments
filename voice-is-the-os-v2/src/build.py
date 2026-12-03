"""Assemble the single-file page: head + story + core + renderer + worlds + beats + sound + player,
with the words and voice envelopes inlined. Writes ../index.html as a complete, standalone document.

    python3 build.py                       # share links point at the GitHub Pages copy
    python3 build.py --site-url https://example.pages.dev/
"""
import argparse, html, json, os

here = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--site-url', default='https://nativeeridian.github.io/claude-experiments/voice-is-the-os-v2/',
                help='where the page will live; used for the canonical link and the share card (keep the trailing slash)')
ap.add_argument('--env', default=os.path.join(here, 'voice-envelopes.json'), help='voice envelopes, one per narration line')
ap.add_argument('--out', default=os.path.join(here, '..', 'index.html'))
a = ap.parse_args()
url = a.site_url if a.site_url.endswith('/') else a.site_url + '/'

env = open(a.env).read().strip()
text = json.dumps(json.load(open(os.path.join(here, 'text.json'))), ensure_ascii=False)
FILES = ['story.js', 'core.js', 'render.js', 'world.js', 'wormhole.js', 'kit.js', 'side0.js', 'sideA.js', 'sideB.js', 'sideC.js', 'beats.js', 'audio.js', 'boot.js']
js = ''.join(open(os.path.join(here, f)).read() + '\n' for f in FILES)
assert '/*ENV*/null' in js and '/*TEXT*/null' in js
js = js.replace('/*ENV*/null', env, 1).replace('/*TEXT*/null', text, 1) + 'boot();\n'

# head.html is the page's own <title>, fonts, GSAP and styles, then its markup: split it so each half lands in the right place
src = open(os.path.join(here, 'head.html')).read()
cut = src.index('</style>') + len('</style>')
head_part, body_part = src[:cut], src[cut:]
head_part = head_part[head_part.index('</title>') + len('</title>'):] if head_part.lstrip().startswith('<title>') else head_part

DESC = 'A recap and marketing case study of the ElevenLabs Summit in New York (11.11.2026), read through a financial-services lens. Part album, part field notes.'
ALT = 'Voice is the OS. A recap of the ElevenLabs Summit, New York, November 11, 2026, over printed ribbons and a setting sun.'
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
       "img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; worker-src 'none'; "
       "base-uri 'none'; form-action 'none'; upgrade-insecure-requests")
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b0d1c'/%3E"
        "%3Crect x='7' y='6' width='3' height='20' fill='%23d7dcfb'/%3E%3Crect x='11' y='6' width='3' height='20' fill='%235d76ff'/%3E"
        "%3Crect x='15' y='6' width='3' height='20' fill='%232cc6e4'/%3E%3Crect x='19' y='6' width='3' height='20' fill='%23ff6748'/%3E"
        "%3Crect x='23' y='6' width='3' height='20' fill='%23ffbd2e'/%3E%3C/svg%3E")
e = lambda s: html.escape(s, quote=True)
meta = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0b0d1c">
<meta name="description" content="{e(DESC)}">
<meta name="author" content="Carson Boykin">
<link rel="canonical" href="{e(url)}">
<link rel="icon" href="{ICON}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Voice Is the OS">
<meta property="og:title" content="Voice Is the OS: ElevenLabs Summit NYC, recap + case study">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{e(url)}share-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Voice Is the OS">
<meta name="twitter:description" content="{e(DESC)}">
<meta name="twitter:image" content="{e(url)}share-card.jpg">
<title>Voice Is the OS · ElevenLabs Summit NYC</title>
'''
out = meta + head_part.strip() + '\n</head>\n<body>\n' + body_part.strip() + '\n<script>\n(function(){\n' + js + '})();\n</script>\n</body>\n</html>\n'
open(a.out, 'w').write(out)
print(os.path.relpath(a.out), len(out), 'bytes, share links at', url)
