"""Word timestamps & auto-transcription for Vox Dossier (cross-platform faster-whisper).
usage: python align.py <audio.wav_or_mp3> <script.txt> <out.json> [lang]
Writes: [{"word": <w>, "start": <s>, "end": <e>}] (10ms resolution).
If <script.txt> does not exist yet (TTS-only upload), auto-transcribes and writes <script.txt> automatically!
"""
import difflib, json, os, re, subprocess, sys, tempfile, wave
import numpy as np
from faster_whisper import WhisperModel

wav, scr, out = sys.argv[1:4]
lang = sys.argv[4] if len(sys.argv) > 4 else os.environ.get("WHISPER_LANG", "auto")

fd, tmp = tempfile.mkstemp(suffix=".wav")
os.close(fd)
try:
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-ar", "16000", "-ac", "1", tmp], check=True)
    with wave.open(tmp) as wf:
        audio = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768.0
finally:
    if os.path.exists(tmp):
        os.remove(tmp)

model_name = "small.en" if lang == "en" else "small"
try:
    m = WhisperModel(model_name, device="cuda", compute_type="float16")
except Exception:
    m = WhisperModel(model_name, device="cpu", compute_type="int8")

segs, info = m.transcribe(audio, word_timestamps=True, language=None if lang == "auto" else lang)
heard = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]
if not heard:
    sys.exit("faster-whisper detected no spoken words in audio.")

norm = lambda s: re.sub(r"[^\w']", "", s.lower().replace("’", "'"), flags=re.UNICODE)
tokens = []
if os.path.exists(scr):
    tokens = [w for w in open(scr, encoding="utf-8").read().split() if norm(w)]

if not tokens:
    tokens = [w[0] for w in heard]
    os.makedirs(os.path.dirname(os.path.abspath(scr)) or ".", exist_ok=True)
    with open(scr, "w", encoding="utf-8") as sf:
        sf.write(" ".join(tokens) + "\n")
    res = [{"word": w[0], "start": round(w[1], 3), "end": round(w[2], 3)} for w in heard]
else:
    a, b = [norm(t) for t in tokens], [norm(w[0]) for w in heard]
    times = [None] * len(tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = [heard[blk.b + k][1], heard[blk.b + k][2]]
    known = [i for i, r in enumerate(times) if r]
    dur = len(audio) / 16000.0
    if not known:
        res = [{"word": w[0], "start": round(w[1], 3), "end": round(w[2], 3)} for w in heard]
    else:
        for i in range(len(times)):
            if times[i]:
                continue
            p = max([k for k in known if k < i], default=None)
            n = min([k for k in known if k > i], default=None)
            t0 = times[p][1] if p is not None else 0.0
            t1 = times[n][0] if n is not None else dur
            lo = p if p is not None else -1
            hi = n if n is not None else len(times)
            span = (t1 - t0) / (hi - lo - 1 + 1e-9)
            k = i - lo - 1
            times[i] = [t0 + span * k, t0 + span * (k + 1)]
        res = [{"word": t, "start": round(r[0], 3), "end": round(r[1], 3)} for t, r in zip(tokens, times)]

os.makedirs(os.path.dirname(os.path.abspath(out)) or ".", exist_ok=True)
with open(out, "w", encoding="utf-8") as of:
    json.dump(res, of, indent=1, ensure_ascii=False)
print(f"Aligned {len(res)} words (lang={info.language}) -> {out}")
