# python -I tools/words.py voice.mp3 work/words.json [lang] [prompt] -> word timestamps [{"w","s","e"}] for captions.py
# Default lang is "auto" (multilingual faster-whisper 'small' on CPU or 'large-v3' on CUDA), supporting Indonesian ('id'), English ('en'), etc.
import glob, json, os, site, subprocess, sys
import numpy as np

for sp in site.getsitepackages():
    for d in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
        try:
            os.add_dll_directory(d)
            os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
        except (AttributeError, OSError):
            pass
from faster_whisper import WhisperModel

lang = sys.argv[3] if len(sys.argv) > 3 else os.environ.get("WHISPER_LANG", "auto")
if lang == "en":
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
else:
    try:
        m = WhisperModel("large-v3", device="cuda", compute_type="float16")
    except Exception:
        m = WhisperModel("small", device="cpu", compute_type="int8")

pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
    capture_output=True,
    check=True,
).stdout
prompt = sys.argv[4] if len(sys.argv) > 4 else None
segs, info = m.transcribe(
    np.frombuffer(pcm, np.float32),
    word_timestamps=True,
    beam_size=5,
    language=None if lang == "auto" else lang,
    task="transcribe",
    initial_prompt=prompt,
    condition_on_previous_text=False,
)
if lang == "auto":
    print("language:", info.language, round(info.language_probability, 2))
words = []
for s in segs:
    for w in (s.words or []):
        t = w.word.strip()
        if not t:
            continue
        if t.startswith("-") and words:
            words[-1]["w"] += t
            words[-1]["e"] = round(float(w.end), 3)
        else:
            words.append({"w": t, "s": round(float(w.start), 3), "e": round(float(w.end), 3)})
os.makedirs(os.path.dirname(os.path.abspath(sys.argv[2])) or ".", exist_ok=True)
with open(sys.argv[2], "w", encoding="utf-8") as wf:
    json.dump(words, wf, indent=0, ensure_ascii=False)
script_out = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "script_transcribed.txt")
if not os.path.exists(script_out):
    with open(script_out, "w", encoding="utf-8") as sf:
        sf.write(" ".join(x["w"] for x in words) + "\n")
print(" ".join(f"{x['w']}[{x['s']:.2f}]" for x in words))
