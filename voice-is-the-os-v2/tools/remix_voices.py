"""Voice the remix: one two-voice ElevenLabs dialogue per beat, from src/remix-script.json.

    ELEVENLABS_API_KEY=... python3 tools/remix_voices.py            # voices new or changed clips
    ELEVENLABS_API_KEY=... python3 tools/remix_voices.py --only twist --force

Writes audio/remix/<beat>.mp3 and audio/remix/manifest.json, which records each clip's length,
who speaks when (for the on-air indicator) and a hash of its script so unchanged clips are skipped.
The key is read from the environment only and is never written anywhere.
"""
import argparse, base64, hashlib, json, os, subprocess, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
API = 'https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps'


def key():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if not k: sys.exit('Set ELEVENLABS_API_KEY in the environment.')
    return k


def dialogue(inputs, model, fmt):
    body = json.dumps({'inputs': inputs, 'model_id': model}).encode()
    for attempt in range(5):
        req = urllib.request.Request(f'{API}?output_format={fmt}', data=body, method='POST',
                                     headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
        try:
            return json.loads(urllib.request.urlopen(req, timeout=300).read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code in (429, 500, 502, 503) and attempt < 4: time.sleep(2 ** attempt * 2); continue
            sys.exit(f'HTTP {e.code}: {msg}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*', help='beats to voice (default: all)')
    ap.add_argument('--force', action='store_true', help='voice even if the script is unchanged')
    a = ap.parse_args()
    script = json.load(open(os.path.join(ROOT, 'src', 'remix-script.json')))
    out = os.path.join(ROOT, 'audio', 'remix'); os.makedirs(out, exist_ok=True)
    mpath = os.path.join(out, 'manifest.json')
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    who = {v: k for k, v in script['voices'].items()}
    chars = 0
    for beat, lines in script['clips'].items():
        if a.only and beat not in a.only: continue
        inputs = [{'text': t, 'voice_id': script['voices'][spk]} for spk, t in lines]
        h = hashlib.sha256(json.dumps([inputs, script['model'], script['format']]).encode()).hexdigest()[:12]
        if not a.force and man.get(beat, {}).get('hash') == h and os.path.exists(os.path.join(out, beat + '.mp3')): continue
        d = dialogue(inputs, script['model'], script['format'])
        p = os.path.join(out, beat + '.mp3'); open(p, 'wb').write(base64.b64decode(d['audio_base64']))
        sec = float(subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
        segs = [[who.get(s['voice_id'], '?'), round(s['start_time_seconds'], 2), round(s['end_time_seconds'], 2)] for s in d.get('voice_segments', [])]
        man[beat] = {'hash': h, 'sec': round(sec, 2), 'segs': segs}
        chars += sum(len(t) for _, t in lines)
        print(f'{beat:14s} {sec:5.1f}s  {len(segs)} turns')
        json.dump(man, open(mpath, 'w'), indent=1)
    print('characters sent:', chars)


if __name__ == '__main__':
    main()
