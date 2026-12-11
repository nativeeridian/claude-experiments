"""Assemble the pages from one set of sources:

    index.html      the full album: head + story + core + renderer + worlds + beats + sound + player
    live.html       the ten-minute cut for a room: the narrator plays a segment, the presenter speaks
    remix.html      the same cut carried by two voices, Eric and Daniel; the presenter opens and closes
    presenter.html  the presenter's screen for live.html and remix.html (notes, timers, next up)

    python3 build.py                       # share links point at the GitHub Pages copy
    python3 build.py --site-url https://example.pages.dev/
"""
import argparse, html, json, os

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
ap = argparse.ArgumentParser()
ap.add_argument('--site-url', default='https://nativeeridian.github.io/claude-experiments/voice-is-the-os-v2/',
                help='where the full album lives; used for the canonical link and the share card (keep the trailing slash)')
ap.add_argument('--env', default=os.path.join(here, 'voice-envelopes.json'), help='voice envelopes, one per narration line')
a = ap.parse_args()
url = a.site_url if a.site_url.endswith('/') else a.site_url + '/'
read = lambda *p: open(os.path.join(here, *p), encoding='utf-8').read()

text = json.dumps(json.load(open(os.path.join(here, 'text.json'))), ensure_ascii=False)
FILES = ['story.js', 'core.js', 'render.js', 'world.js', 'wormhole.js', 'kit.js', 'side0.js', 'sideA.js', 'sideB.js', 'sideC.js', 'beats.js', 'audio.js', 'boot.js']
LIVE_FILES = FILES[:10] + ['live-scenes.js'] + FILES[10:11] + ['live-data.js', 'live.js'] + FILES[11:]

DESC = 'A recap and marketing case study of the ElevenLabs Summit in New York (11.11.2026), read through a financial-services lens. Part album, part field notes.'
ALT = 'Voice is the OS. A recap of the ElevenLabs Summit, New York, November 11, 2026, over printed ribbons and a setting sun.'
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b0d1c'/%3E"
        "%3Crect x='7' y='6' width='3' height='20' fill='%23d7dcfb'/%3E%3Crect x='11' y='6' width='3' height='20' fill='%235d76ff'/%3E"
        "%3Crect x='15' y='6' width='3' height='20' fill='%232cc6e4'/%3E%3Crect x='19' y='6' width='3' height='20' fill='%23ff6748'/%3E"
        "%3Crect x='23' y='6' width='3' height='20' fill='%23ffbd2e'/%3E%3C/svg%3E")
e = lambda s: html.escape(s, quote=True)


def csp(media_blob=False, cdn=True):
    return ("default-src 'self'; script-src 'self' 'unsafe-inline'" + (" https://cdnjs.cloudflare.com" if cdn else "") + "; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
            "img-src 'self' data:; media-src 'self'" + (" blob:" if media_blob else "") + "; connect-src 'self'; object-src 'none'; worker-src 'none'; "
            "base-uri 'none'; form-action 'none'; upgrade-insecure-requests")


def head(title, policy, extra=''):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{policy}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0b0d1c">
<meta name="description" content="{e(DESC)}">
<meta name="author" content="Carson Boykin">
<link rel="canonical" href="{e(url)}">
<link rel="icon" href="{ICON}">{extra}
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
<title>{e(title)}</title>
'''


def show(out, title, files, live=None):
    env = json.load(open(a.env))
    if live == 'remix': env['any'].update(json.load(open(os.path.join(here, 'remix-envelopes.json'))))
    js = ''.join(read(f) + '\n' for f in files)
    assert '/*ENV*/null' in js and '/*TEXT*/null' in js and '/*LIVE*/false' in js
    js = js.replace('/*ENV*/null', json.dumps(env, separators=(',', ':')), 1).replace('/*TEXT*/null', text, 1)
    if live:
        js = js.replace('/*LIVE*/false', json.dumps(live), 1).replace('/*QR*/""', json.dumps(read('qr.svg').strip()), 1)
        if live == 'remix':
            man = json.load(open(os.path.join(root, 'audio', 'remix', 'manifest.json')))
            rmx = {'clips': json.load(open(os.path.join(here, 'remix-script.json')))['clips'], 'man': {k: {'sec': v['sec'], 'segs': v['segs'], 'caps': v.get('caps', [])} for k, v in man.items()}}
            js = js.replace('/*RMX*/null', json.dumps(rmx, ensure_ascii=False, separators=(',', ':')), 1)
    js += 'boot();\n'
    src = read('head.html')
    cut = src.index('</style>') + len('</style>')
    head_part, body_part = src[:cut], src[cut:]
    if head_part.lstrip().startswith('<title>'): head_part = head_part[head_part.index('</title>') + len('</title>'):]
    page = head(title, csp(media_blob=bool(live))) + head_part.strip() + '\n</head>\n<body>\n' + body_part.strip() + '\n<script>\n(function(){\n' + js + '})();\n</script>\n</body>\n</html>\n'
    open(os.path.join(root, out), 'w', encoding='utf-8').write(page)
    print(out, len(page), 'bytes')


show('index.html', 'Voice Is the OS · ElevenLabs Summit NYC', FILES)
show('live.html', 'Voice Is the OS · Live', LIVE_FILES, 'live')
show('remix.html', 'Voice Is the OS · Remix', LIVE_FILES, 'remix')
pres = head('Presenter · Voice Is the OS', csp(cdn=False), '\n<meta name="robots" content="noindex">') + read('presenter.html').strip() + '\n<script>\n(function(){\n' + read('presenter.js') + '})();\n</script>\n</body>\n</html>\n'
open(os.path.join(root, 'presenter.html'), 'w', encoding='utf-8').write(pres)
print('presenter.html', len(pres), 'bytes · share links at', url)
