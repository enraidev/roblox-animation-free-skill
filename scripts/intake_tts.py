"""Unified TTS & Voiceover Intake for Roblox Animation Free Skill (by Enrai / enraidev).

Handles BOTH workflows automatically for all 5 animation styles:
  A) User uploads a TTS / voiceover audio file (.mp3, .wav, .m4a, .ogg, .aac, .mp4):
     python scripts/intake_tts.py --style roblox3d --project ./my-video --audio ./uploaded_tts.mp3 [--script optional.txt] [--lang auto]

  B) User only gives text / script / topic (generates FREE Microsoft Edge Neural TTS — ID or EN):
     python scripts/intake_tts.py --style roblox3d --project ./my-video --text "Di kota ini, kalau kamu tepuk tangan, semua orang membeku!" [--voice id-ID-ArdiNeural]

Outputs into the project folder:
  - Normalized WAV / MP3 audio files at the exact path required by the chosen style
  - Auto-transcribed script.txt (if not provided)
  - Word-level timestamps JSON in the exact format expected by the chosen style:
      * roblox3d     -> audio/voice.wav + audio/words.json  [{"w", "start", "end"}]
      * roblox-story -> audio/narration.wav + words.json    {"speech_end", "words": [{"w", "t", "end"}]}
      * vintage2d    -> voice.mp3 + audio/voice48.wav + work/words.json [{"w", "s", "e"}]
      * vox-collage  -> voice.mp3 + audio/voice48.wav + work/words.json [{"w", "s", "e"}]
      * vox-dossier  -> voiceover-trimmed.wav + words.json  [{"word", "start", "end"}]
  - intake_summary.json with duration, 30fps frame count, language, WPM, and full transcript.
"""
import argparse, asyncio, difflib, json, os, re, shutil, subprocess, sys, tempfile, wave
import numpy as np


def detect_indonesian(text: str) -> bool:
    id_markers = {
        "yang", "dan", "di", "ke", "dari", "ini", "itu", "ada", "tidak", "bisa",
        "kalau", "karena", "untuk", "dengan", "semua", "orang", "kota", "dalam",
        "saat", "ketika", "tapi", "namun", "jadi", "akan", "sudah", "mereka", "kamu",
    }
    toks = re.findall(r"[a-zA-Z]+", text.lower())
    hits = sum(1 for t in toks if t in id_markers)
    return hits >= 2


async def generate_edge_tts(text: str, out_mp3: str, voice: str, rate: str = "+0%"):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    bounds = []
    with open(out_mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                w = ch["text"].strip()
                if w:
                    s = ch["offset"] / 1e7
                    e = (ch["offset"] + ch["duration"]) / 1e7
                    bounds.append((w, round(s, 3), round(e, 3)))
    return bounds


def trim_dead_air(src_audio: str, dst_wav_44k: str, max_gap: float = 0.55, keep_gaps: bool = False) -> float:
    fd, tmp = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    try:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src_audio, "-ac", "1", "-ar", "44100", tmp], check=True)
        with wave.open(tmp) as wf:
            sr = wf.getframerate()
            x = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768.0
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)

    if not keep_gaps and len(x) > 0:
        hop = int(0.01 * sr)
        env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x), hop)])
        thr = max(float(env.max()) * 0.03, 0.004)
        loud = env > thr
        if np.any(loud):
            keep = np.ones(len(x), bool)
            first = int(np.argmax(loud)) * hop
            last = (len(loud) - int(np.argmax(loud[::-1]))) * hop
            keep[:max(0, first - int(0.12 * sr))] = False
            keep[min(len(x), last + int(0.28 * sr)):] = False
            i = 0
            while i < len(loud):
                if not loud[i]:
                    j = i
                    while j < len(loud) and not loud[j]:
                        j += 1
                    gap = (j - i) * 0.01
                    if gap > max_gap and i > 0 and j < len(loud):
                        cut = gap - max_gap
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

    os.makedirs(os.path.dirname(os.path.abspath(dst_wav_44k)) or ".", exist_ok=True)
    with wave.open(dst_wav_44k, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    return len(y) / float(sr)


def transcribe_or_align(wav_path: str, script_tokens: list[str], lang: str, model_override: str = ""):
    from faster_whisper import WhisperModel

    model_name = model_override or ("small.en" if lang == "en" else "small")
    try:
        m = WhisperModel(model_name, device="cuda", compute_type="float16")
    except Exception:
        m = WhisperModel(model_name, device="cpu", compute_type="int8")

    fd, t16 = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    try:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav_path, "-ac", "1", "-ar", "16000", t16], check=True)
        with wave.open(t16) as wf:
            a16 = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768.0
    finally:
        if os.path.exists(t16):
            os.remove(t16)

    dur = len(a16) / 16000.0
    prompt_arg = " ".join(script_tokens)[:800] if script_tokens else None
    segs, info = m.transcribe(
        a16,
        word_timestamps=True,
        language=None if lang == "auto" else lang,
        initial_prompt=prompt_arg,
    )
    hw = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]
    if not hw:
        sys.exit("No spoken words detected in the uploaded TTS audio.")

    norm = lambda s: re.sub(r"[^\w']", "", s.lower().replace("’", "'"), flags=re.UNICODE)
    if not script_tokens:
        words = [(w[0], round(w[1], 3), round(w[2], 3)) for w in hw]
        return words, info.language, dur

    a = [norm(t) for t in script_tokens]
    b = [norm(w[0]) for w in hw]
    res = [None] * len(script_tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            res[blk.a + k] = [hw[blk.b + k][1], hw[blk.b + k][2]]
    known = [i for i, r in enumerate(res) if r]
    if not known:
        words = [(w[0], round(w[1], 3), round(w[2], 3)) for w in hw]
        return words, info.language, dur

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
    words = [(t, round(r[0], 3), round(r[1], 3)) for t, r in zip(script_tokens, res)]
    return words, info.language, dur


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--style", required=True, help="roblox3d | roblox-story | vintage2d | vox-collage | vox-dossier")
    ap.add_argument("--project", required=True, help="Target project folder")
    ap.add_argument("--audio", default="", help="Uploaded TTS / voiceover file (.mp3/.wav/.m4a/.ogg)")
    ap.add_argument("--text", default="", help="Narration text or path to .txt (generates free Edge TTS if --audio omitted)")
    ap.add_argument("--script", default="", help="Optional exact script text/file to align against --audio")
    ap.add_argument("--lang", default="auto", help="auto | id | en | ...")
    ap.add_argument("--voice", default="", help="Edge-TTS voice (default: id-ID-ArdiNeural for ID, en-US-AndrewNeural for EN)")
    ap.add_argument("--keep-gaps", action="store_true", help="Do not trim long pauses > 0.55s")
    o = ap.parse_args()

    proj = os.path.abspath(o.project)
    os.makedirs(proj, exist_ok=True)
    style = o.style.lower().strip()

    script_text = ""
    if o.script:
        script_text = open(o.script, encoding="utf-8").read() if os.path.exists(o.script) else o.script
    elif o.text and o.audio:
        script_text = open(o.text, encoding="utf-8").read() if os.path.exists(o.text) else o.text

    adir = os.path.join(proj, "audio")
    os.makedirs(adir, exist_ok=True)

    edge_bounds = None
    detected_lang = o.lang

    if o.audio:
        src_audio = os.path.abspath(o.audio)
        if not os.path.exists(src_audio):
            sys.exit(f"Audio file not found: {src_audio}")
    elif o.text:
        raw_txt = open(o.text, encoding="utf-8").read() if os.path.exists(o.text) else o.text
        clean_lines = [l.strip() for l in raw_txt.splitlines() if l.strip() and not l.strip().startswith("#")]
        script_text = " ".join(clean_lines)
        plain_tts = script_text.replace("*", "")
        is_id = (o.lang == "id") or (o.lang == "auto" and detect_indonesian(plain_tts))
        detected_lang = "id" if is_id else ("en" if o.lang == "auto" else o.lang)
        voice = o.voice or ("id-ID-ArdiNeural" if is_id else "en-US-AndrewNeural")
        src_audio = os.path.join(adir, "generated_tts.mp3")
        edge_bounds = asyncio.run(generate_edge_tts(plain_tts, src_audio, voice))
        print(f"Generated free neural TTS ({voice}) -> {src_audio}")
    else:
        sys.exit("Pass either --audio <uploaded_tts_file> or --text <script_text_or_file>.")

    voice_wav = os.path.join(adir, "voice.wav")
    keep_gaps = o.keep_gaps or (style in ("vintage2d", "vox-collage")) or (edge_bounds is not None)
    dur = trim_dead_air(src_audio, voice_wav, keep_gaps=keep_gaps)

    tokens = [w for w in script_text.splitlines() if not w.strip().startswith("#")]
    tokens = " ".join(tokens).split() if tokens else []

    if edge_bounds and keep_gaps:
        words = edge_bounds
        if not tokens:
            tokens = [w[0] for w in words]
    else:
        words, detected_lang, _ = transcribe_or_align(voice_wav, tokens, o.lang)
        if not tokens:
            tokens = [w[0] for w in words]

    full_transcript = " ".join(w[0] for w in words)
    with open(os.path.join(proj, "script.txt"), "w", encoding="utf-8") as sf:
        sf.write(full_transcript + "\n")

    # Write style-specific audio & word-timestamp files
    if style in ("roblox3d", "roblox-3d", "roblox"):
        with open(os.path.join(adir, "words.json"), "w", encoding="utf-8") as wf:
            json.dump([{"w": w, "start": s, "end": e} for w, s, e in words], wf, indent=0, ensure_ascii=False)
    elif style in ("roblox-story", "blocky"):
        nar_wav = os.path.join(adir, "narration.wav")
        shutil.copyfile(voice_wav, nar_wav)
        speech_end = words[-1][2] if words else dur
        with open(os.path.join(proj, "words.json"), "w", encoding="utf-8") as wf:
            json.dump(
                {
                    "speech_end": round(speech_end, 3),
                    "words": [{"w": w.replace("*", ""), "t": s, "end": e} for w, s, e in words],
                },
                wf,
                indent=1,
                ensure_ascii=False,
            )
    elif style in ("vintage2d", "vintage", "vox-collage", "vox"):
        v_mp3 = os.path.join(proj, "voice.mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", voice_wav, "-b:a", "192k", v_mp3], check=True)
        v48 = os.path.join(adir, "voice48.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", voice_wav, "-ar", "48000", "-ac", "2", v48], check=True)
        os.makedirs(os.path.join(proj, "work"), exist_ok=True)
        with open(os.path.join(proj, "work", "words.json"), "w", encoding="utf-8") as wf:
            json.dump([{"w": w.replace("*", ""), "s": s, "e": e} for w, s, e in words], wf, indent=0, ensure_ascii=False)
    elif style in ("vox-dossier", "dossier"):
        v_trim = os.path.join(proj, "voiceover-trimmed.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", voice_wav, "-ar", "48000", "-ac", "1", v_trim], check=True)
        with open(os.path.join(proj, "words.json"), "w", encoding="utf-8") as wf:
            json.dump([{"word": w.replace("*", ""), "start": s, "end": e} for w, s, e in words], wf, indent=1, ensure_ascii=False)

    spoken_span = max(0.1, words[-1][2] - words[0][1]) if words else max(0.1, dur)
    wpm = round(len(words) / spoken_span * 60)
    summary = {
        "style": style,
        "project": proj,
        "duration_sec": round(dur, 3),
        "frames_30fps": int(round(dur * 30)),
        "word_count": len(words),
        "wpm": wpm,
        "language": detected_lang,
        "transcript": full_transcript,
        "words_preview": [{"i": idx, "w": w[0], "start": w[1], "end": w[2]} for idx, w in enumerate(words)],
    }
    sum_path = os.path.join(proj, "intake_summary.json")
    with open(sum_path, "w", encoding="utf-8") as sf:
        json.dump(summary, sf, indent=2, ensure_ascii=False)

    print(f"=== TTS INTAKE READY ({style}) ===")
    print(f"  Duration   : {dur:.2f} s ({summary['frames_30fps']} frames @ 30fps)")
    print(f"  Words      : {len(words)} words ({wpm} WPM, lang={detected_lang})")
    print(f"  Transcript : {full_transcript}")
    print(f"  Summary    : {sum_path}")


if __name__ == "__main__":
    main()
