"""Measure each remix clip's loudness so the page can move with the voices.

    python3 tools/remix_envelopes.py      # writes src/remix-envelopes.json

Same features as the narration envelopes in src/voice-envelopes.json: a loudness curve and a
brightness curve at 50 frames per second plus syllable onsets, normalised against track 01's
narration so the remix moves the scene as much as the narrator does. Needs ffmpeg and numpy.
"""
import json, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR, HOP, WIN = 16000, 320, 640
ALPH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def feats(path):
    x = decode(path); n = 1 + max(0, (len(x) - WIN) // HOP)
    F = x[np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]] * np.hanning(WIN)[None, :]
    rms = np.sqrt((F ** 2).mean(axis=1) + 1e-12)
    spec = np.abs(np.fft.rfft(F, axis=1)) ** 2; fq = np.fft.rfftfreq(WIN, 1 / SR)
    hi = spec[:, (fq > 2500) & (fq < 7000)].sum(1) / (spec.sum(1) + 1e-12)
    return rms, hi, len(x)


def smooth(v, att, rel, dt=HOP / SR):
    a1, a2 = 1 - np.exp(-dt / att), 1 - np.exp(-dt / rel); out, y = np.zeros_like(v), 0.0
    for i, x in enumerate(v): y += (x - y) * (a1 if x > y else a2); out[i] = y
    return out


enc = lambda v: ''.join(ALPH[k] for k in np.clip(np.round(v * 63), 0, 63).astype(int))


def pack(rms, hi, n, ref):
    e = smooth(np.sqrt(np.clip(rms / ref, 0, 1)), 0.035, 0.22)
    h = smooth(np.clip(hi * 2.2, 0, 1) * (e > 0.15), 0.03, 0.18)
    d = np.diff(e, prepend=0); on, last = [], -1
    for i in range(1, len(d) - 1):
        t = i * HOP / SR
        if d[i] > 0.035 and d[i] >= d[i - 1] and d[i] >= d[i + 1] and t - last > 0.14: on.append(round(t, 2)); last = t
    return {'e': enc(e), 'h': enc(h), 'on': on, 'sec': round(n / SR, 2)}


def main():
    ref = np.percentile(np.concatenate([feats(os.path.join(ROOT, 'audio', 'chris', f'room-{i}.mp3'))[0] for i in range(7)]), 97)
    clips = json.load(open(os.path.join(ROOT, 'src', 'remix-script.json')))['clips']
    out = {}
    for beat in clips:
        p = os.path.join(ROOT, 'audio', 'remix', beat + '.mp3')
        if os.path.exists(p): out['rx-' + beat] = pack(*feats(p), ref)
    dst = os.path.join(ROOT, 'src', 'remix-envelopes.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    print(len(out), 'clips,', os.path.getsize(dst) // 1024, 'KB')


if __name__ == '__main__':
    main()
