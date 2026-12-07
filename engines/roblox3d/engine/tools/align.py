"""Word timestamps & auto-transcription for TTS / narration (multilingual: ID, EN, auto).
python tools/align.py <video_dir> [--voice audio/raw.mp3] [--lang auto] [--model small] [--max-gap 0.55]

Upgraded by Enrai (enraidev) for Roblox Animation Free Skill:
1. Decodes any uploaded TTS / voiceover file (.mp3, .wav, .m4a, .ogg) to 44.1kHz mono audio/voice.wav
   and trims dead-air pauses longer than --max-gap.
2. Auto-transcribes script.txt automatically if script.txt does not exist yet (zero-config TTS upload!).
3. Aligns word timestamps with faster-whisper (supports Indonesian 'id', English 'en', or 'auto')
   and writes audio/words.json [{w, start, end}].
"""
import argparse, difflib, json, os, re, subprocess, sys, wave
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--voice', default='')
ap.add_argument('--lang', default=os.environ.get('WHISPER_LANG', 'auto'), help='auto, id, en, etc.')
ap.add_argument('--model', default=os.environ.get('WHISPER_MODEL', ''))
ap.add_argument('--max-gap', type=float, default=0.55)
ap.add_argument('--keep-gaps', action='store_true')
ap.add_argument('--tempo', type=float, default=1.0, help='gentle speed-up, same pitch (limit 1.10)')
o = ap.parse_args()

vd = os.path.abspath(o.video)
adir = os.path.join(vd, 'audio')
os.makedirs(adir, exist_ok=True)

src = o.voice and os.path.join(vd, o.voice) if o.voice and not os.path.isabs(o.voice) else o.voice
if not src:
    for c in ('raw.wav', 'raw.mp3', 'raw.m4a', 'raw.ogg', 'tts.mp3', 'tts.wav', 'voice_src.wav', 'voice.mp3'):
        for base in (adir, vd):
            cand = os.path.join(base, c)
            if os.path.exists(cand):
                src = cand
                break
        if src:
            break
if not src or not os.path.exists(src):
    sys.exit('no voice file found: pass --voice <path_to_tts_audio> or place audio/raw.mp3')

script_file = os.path.join(vd, 'script.txt')
tokens = []
if os.path.exists(script_file):
    raw_lines = [l for l in open(script_file, encoding='utf-8').read().splitlines() if not l.strip().startswith('#')]
    tokens = ' '.join(raw_lines).split()

norm = lambda s: re.sub(r"[^\w']", '', s.lower().replace('’', "'"), flags=re.UNICODE)

# --- 1. decode to mono 44.1k wav, shorten long pauses ------------------------------------------
tmp = os.path.join(adir, '_decoded.wav')
tempo = min(max(o.tempo, 0.9), 1.10)
subprocess.run(
    ['ffmpeg', '-y', '-v', 'error', '-i', src, '-ac', '1', '-ar', '44100']
    + (['-af', f'atempo={tempo}'] if tempo != 1 else [])
    + [tmp],
    check=True,
)
with wave.open(tmp) as w:
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

out = os.path.join(adir, 'voice.wav')
if not o.keep_gaps and len(x) > 0:
    hop = int(0.01 * sr)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)])
    thr = max(env.max() * 0.03, 0.004)
    loud = env > thr
    if np.any(loud):
        keep = np.ones(len(x), bool)
        i = 0
        first = int(np.argmax(loud)) * hop
        last = (len(loud) - int(np.argmax(loud[::-1]))) * hop
        keep[:max(0, first - int(0.15 * sr))] = False
        keep[min(len(x), last + int(0.3 * sr)):] = False
        while i < len(loud):
            if not loud[i]:
                j = i
                while j < len(loud) and not loud[j]:
                    j += 1
                gap = (j - i) * 0.01
                if gap > o.max_gap and i > 0 and j < len(loud):
                    cut = gap - o.max_gap
                    a = i * hop + int((gap - cut) / 2 * sr)
                    keep[a:a + int(cut * sr)] = False
                i = j
            else:
                i += 1
        y = x[keep]
    else:
        y = x
else:
    y = x

with wave.open(out, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
os.remove(tmp)
dur = len(y) / sr

# --- 2. whisper words (multilingual + auto-script when TTS uploaded without script.txt) --------
from faster_whisper import WhisperModel

model_name = o.model or ('small.en' if o.lang == 'en' else 'small')
try:
    m = WhisperModel(model_name, device='cuda', compute_type='float16')
except Exception:
    m = WhisperModel(model_name, device='cpu', compute_type='int8')

t16 = os.path.join(adir, '_16k.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-ac', '1', '-ar', '16000', t16], check=True)
with wave.open(t16) as w:
    a16 = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
os.remove(t16)

lang_arg = None if o.lang == 'auto' else o.lang
prompt_arg = ' '.join(tokens)[:800] if tokens else None
segs, info = m.transcribe(a16, word_timestamps=True, language=lang_arg, initial_prompt=prompt_arg)
hw = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]

if not hw:
    sys.exit('faster-whisper detected no spoken words in the audio file.')

if not tokens:
    # Auto-generate script.txt from uploaded TTS audio!
    tokens = [w[0] for w in hw]
    with open(script_file, 'w', encoding='utf-8') as sf:
        sf.write(' '.join(tokens) + '\n')
    words = [{'w': w[0], 'start': round(w[1], 3), 'end': round(w[2], 3)} for w in hw]
    known = list(range(len(words)))
    print(f'auto-transcribed script.txt ({info.language}, {len(words)} words)')
else:
    a = [norm(t) for t in tokens]
    b = [norm(w[0]) for w in hw]
    res = [None] * len(tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            res[blk.a + k] = [hw[blk.b + k][1], hw[blk.b + k][2]]
    known = [i for i, r in enumerate(res) if r]
    if not known:
        # Fallback to direct Whisper words if script was in a different language or placeholder
        tokens = [w[0] for w in hw]
        words = [{'w': w[0], 'start': round(w[1], 3), 'end': round(w[2], 3)} for w in hw]
        known = list(range(len(words)))
    else:
        for i in range(len(res)):
            if res[i]:
                continue
            p = max([k for k in known if k < i], default=None)
            n = min([k for k in known if k > i], default=None)
            t0 = res[p][1] if p is not None else 0.0
            t1 = res[n][0] if n is not None else dur
            lo = p if p is not None else -1
            hi = n if n is not None else len(res)
            span = (t1 - t0) / (hi - lo - 1 + 1e-9)
            k = i - lo - 1
            res[i] = [t0 + span * k, t0 + span * (k + 1)]
        for i in range(1, len(res)):
            res[i][0] = max(res[i][0], res[i - 1][1] - 0.02)
            res[i][1] = max(res[i][1], res[i][0] + 0.06)
        words = [{'w': t, 'start': round(r[0], 3), 'end': round(r[1], 3)} for t, r in zip(tokens, res)]

with open(os.path.join(adir, 'words.json'), 'w', encoding='utf-8') as wf:
    json.dump(words, wf, indent=0, ensure_ascii=False)

spoken = max(0.1, words[-1]['end'] - words[0]['start'])
wpm = len(words) / spoken * 60
print(f'voice.wav {dur:.2f} s, {len(words)} words, matched {len(known)}/{len(tokens)}, pace {wpm:.0f} wpm, lang={info.language}')
