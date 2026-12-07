"""Word timestamps & auto-transcription for narration/TTS (multilingual: auto, id, en).
usage: python align.py <narration.wav_or_mp3> <script.txt> <words.json> [lang]
Output: {"speech_end": <sec>, "words": [{"w": <word>, "t": <start>, "end": <end>}]}
If <script.txt> does not exist yet (e.g. user uploaded TTS audio only), it is auto-transcribed and written automatically!
"""
import difflib, json, os, re, shutil, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel


def get_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


wav, script_path, out = sys.argv[1:4]
lang = sys.argv[4] if len(sys.argv) > 4 else os.environ.get("WHISPER_LANG", "auto")

raw = subprocess.run(
    [get_ffmpeg(), "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
    capture_output=True,
    check=True,
).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0

model_name = "small.en" if lang == "en" else "small"
try:
    m = WhisperModel(model_name, device="cuda", compute_type="float16")
except Exception:
    m = WhisperModel(model_name, device="cpu", compute_type="int8")

segs, info = m.transcribe(
    audio,
    word_timestamps=True,
    vad_filter=False,
    language=None if lang == "auto" else lang,
)
heard = [w for s in segs for w in (s.words or []) if w.word.strip()]
norm = lambda s: re.sub(r"[^\w']", "", s.lower().replace("’", "'"), flags=re.UNICODE)

script = []
if os.path.exists(script_path):
    script = [w for w in open(script_path, encoding="utf-8").read().split() if norm(w)]

if not script:
    script = [w.word.strip() for w in heard]
    os.makedirs(os.path.dirname(os.path.abspath(script_path)) or ".", exist_ok=True)
    with open(script_path, "w", encoding="utf-8") as sf:
        sf.write(" ".join(script) + "\n")
    times = [(float(w.start), float(w.end)) for w in heard]
    missing = []
else:
    a, b = [norm(w) for w in script], [norm(w.word) for w in heard]
    times = [None] * len(script)
    for tag, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i1 - i0):
                times[i0 + k] = (float(heard[j0 + k].start), float(heard[j0 + k].end))
        elif tag == "replace" and i1 - i0 == j1 - j0:
            for k in range(i1 - i0):
                times[i0 + k] = (float(heard[j0 + k].start), float(heard[j0 + k].end))
    missing = [i for i, t in enumerate(times) if t is None]
    for i in missing:
        p = next((k for k in range(i - 1, -1, -1) if times[k]), None)
        n = next((k for k in range(i + 1, len(times)) if times[k] and k not in missing), None)
        t0 = times[p][1] if p is not None else 0.0
        t1 = times[n][0] if n is not None else len(audio) / 16000
        run = [k for k in missing if (p is None or k > p) and (n is None or k < n)]
        j = run.index(i)
        step = (t1 - t0) / max(1, len(run))
        times[i] = (t0 + j * step, t0 + (j + 1) * step)

win = 320
n = len(audio) // win
if n > 0:
    rms = np.sqrt((audio[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    loud = np.nonzero(20 * np.log10(rms) > -40)[0]
    speech_end = float((loud[-1] + 1) * win / 16000) if len(loud) else len(audio) / 16000
else:
    speech_end = len(audio) / 16000

os.makedirs(os.path.dirname(os.path.abspath(out)) or ".", exist_ok=True)
with open(out, "w", encoding="utf-8") as of:
    json.dump(
        {
            "speech_end": round(speech_end, 3),
            "words": [{"w": w, "t": round(t[0], 3), "end": round(t[1], 3)} for w, t in zip(script, times)],
        },
        of,
        indent=1,
        ensure_ascii=False,
    )
print(
    f"{len(script)} script words, {len(heard)} heard, {len(missing)} interpolated, lang={info.language}; speech ends at {speech_end:.2f} s"
)
