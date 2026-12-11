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


def captions(d, who, lines, size=58):
    """Phrase-sized captions timed to the words: [[speaker, start seconds, text], ...]. Emotion tags are dropped."""
    al = d.get('alignment') or {}
    chars, starts = al.get('characters') or [], al.get('character_start_times_seconds') or []
    out = []
    for k, sg in enumerate(d.get('voice_segments', [])):
        spk = who.get(sg['voice_id'], '?')
        cs, ce = sg.get('character_start_index', 0), sg.get('character_end_index', 0)
        text, times = ''.join(chars[cs:ce]), starts[cs:ce]
        if not text:  # no alignment: spread the line evenly over its segment
            text = lines[sg.get('dialogue_input_index', k)][1]
            t0, t1 = sg['start_time_seconds'], sg['end_time_seconds']
            times = [t0 + (t1 - t0) * i / max(1, len(text)) for i in range(len(text))]
        words, i, depth = [], 0, 0
        while i < len(text):  # words with the time of their first letter, skipping [tags]
            c = text[i]
            if c == '[': depth += 1
            elif c == ']': depth = max(0, depth - 1)
            elif depth == 0 and not c.isspace():
                j = i
                while j < len(text) and not text[j].isspace() and text[j] != '[': j += 1
                words.append((text[i:j], times[i] if i < len(times) else sg['start_time_seconds'])); i = j; continue
            i += 1
        cur, t = '', None
        for w, wt in words:
            if cur and (len(cur) + 1 + len(w) > size or (len(cur) > 24 and cur[-1] in '.?!:;')):
                out.append([spk, round(t, 2), cur]); cur, t = '', None
            if t is None: t = max(wt, sg['start_time_seconds'])
            cur = (cur + ' ' + w).strip()
        if cur: out.append([spk, round(t, 2), cur])
    return out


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
        man[beat] = {'hash': h, 'sec': round(sec, 2), 'segs': segs, 'caps': captions(d, who, lines)}
        chars += sum(len(t) for _, t in lines)
        print(f'{beat:14s} {sec:5.1f}s  {len(segs)} turns')
        json.dump(man, open(mpath, 'w'), indent=1)
    for beat in list(man):  # clips cut from the script
        if beat not in script['clips']:
            man.pop(beat)
            p = os.path.join(out, beat + '.mp3')
            if os.path.exists(p): os.remove(p)
            json.dump(man, open(mpath, 'w'), indent=1); print('removed', beat)
    print('characters sent:', chars)


if __name__ == '__main__':
    main()
