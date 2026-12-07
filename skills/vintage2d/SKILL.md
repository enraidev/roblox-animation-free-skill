---
name: vintage2d
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — 2D Vintage Cartoon in a Hand-Painted 3D World TikTok 9:16 (1080x1920) generator (flat 2D bean-head characters with ink outlines, Three.js + Playwright, synthesized music & SFX, burned-in word-highlight captions). Use whenever the user invokes /vintage2d, uploads TTS audio for a 2D cartoon animation, or asks for a 2D vintage cartoon short.
---

# `/vintage2d` — 2D Vintage Cartoon in Painted 3D World (by Enrai / `enraidev`)

Turns any uploaded TTS voiceover (or script/idea) into a **TikTok / Shorts `1080×1920` (9:16)** animated cartoon: flat 2D cartoon characters drawn on canvas cards with thick-thin ink outlines inside a colorful hand-painted 3D world (`three.js` + Playwright), complete with synthesized music, SFX, and word-highlight captions.

## Resolving `<PLUGIN_ROOT>` & `<PROJECT_DIR>`
- `<SKILL_DIR>` is this skill's directory. If `<SKILL_DIR>/.plugin-root` exists, read `<PLUGIN_ROOT>` from it; otherwise `<PLUGIN_ROOT>` is `<SKILL_DIR>/../..`.
- `<PROJECT_DIR>`: `<workspace>/vintage2d-<slug>` (or `<HOME>/.gemini/antigravity/scratch/tiktok-videos/vintage2d-<slug>` if no workspace is open).

## Autopilot Workflow (TTS Uploaded → Finished TikTok 9:16 MP4)

### Step 1: Scaffold Project & Browser
```bash
node "<PLUGIN_ROOT>/scripts/init_project.mjs" --style vintage2d --dest "<PROJECT_DIR>"
cd "<PROJECT_DIR>" && npm install && npx playwright install chromium
```

### Step 2: Intake TTS Audio (or Generate Free Neural TTS)
```bash
python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style vintage2d --project "<PROJECT_DIR>" --audio "<PATH_TO_USER_TTS>" --lang auto
```
*(Or pass `--text "<script_or_txt>"` if the user only provided text/topic.)*
Read `<PROJECT_DIR>/intake_summary.json`, `<PROJECT_DIR>/tools/STANDARDS.md`, and skim the bundled worked example (`<PROJECT_DIR>/web/story.js`, `web/main.js`, `web/cast.js`).

### Step 3: Build `web/story.js` & `web/main.js`
1. Set `N = intake_summary.frames_30fps` (at 30 fps) in `<PROJECT_DIR>/web/story.js`.
2. Define `SHOTS` (one shot per sentence/idea), `camAt(f)` (`camFromKeys` smooth glides), `lightFor(f)` (`day`, `golden`, `dusk`, `night`, `dawn`), `dofAt(f)`, `worldAt(f)`, `actorsAt(f)` (modes `stand`/`march`/`bench`, expressions, arm poses), and `fxAt(f)`.
3. Build the story's 3D painted world primitives in `<PROJECT_DIR>/web/main.js` between `// ---------- world ----------` and `// ---------- cards ----------`.

### Step 4: QA Contact Sheet, Synthesize Music/SFX & Render TikTok MP4
1. Render stills / video via `<PROJECT_DIR>/render.mjs` and inspect a QA sheet (`python tools/sheet.py ...`) with `read_file` to verify framing and safe zones.
2. Update `<PROJECT_DIR>/audio/audio.py` cues to match the shot timings, then run inside `<PROJECT_DIR>/audio`:
   ```bash
   python audio.py
   python mix.py voice48.wav music.wav sfx.wav
   ```
3. Generate burned-in TikTok word-highlight captions and mux the final `1080×1920` MP4:
   ```bash
   cd "<PROJECT_DIR>"
   python tools/captions.py work/words.json work/captions.ass
   ffmpeg -y -i work/video_silent.mp4 -i audio/mix.wav -vf "subtitles=work/captions.ass" -map 0:v -map 1:a -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out/tiktok_final.mp4
   node "<PLUGIN_ROOT>/scripts/export_tiktok.mjs" --input "<PROJECT_DIR>/out/tiktok_final.mp4" --output "<PROJECT_DIR>/out/tiktok_final.mp4"
   ```

### Step 5: Report Output Video Path
Give the user the clickable link & full path to **`<PROJECT_DIR>/out/tiktok_final.mp4`**.
