---
name: vox-collage
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — Vox Paper-Collage Explainer TikTok 9:16 (1080x1920) generator (cut-outs, masking tape, film grain, hand-drawn arrows, maps, slamming headlines in Remotion + synthesized music & SFX). Use whenever the user invokes /vox-collage, uploads TTS audio for a Vox-style collage explainer, or asks for a paper-cutout explainer animation.
---

# `/vox-collage` — Vox Paper-Collage TikTok Explainer (by Enrai / `enraidev`)

Turns any uploaded TTS voiceover (or script/idea) into a **TikTok / Shorts `1080×1920` (9:16)** paper-collage explainer video in `Remotion`: textured paper backgrounds, film grain, masking tape, cut-out SVG illustrations, maps, hand-drawn arrows, slamming headlines, and synthesized music + paper/tape/pen SFX.

## Resolving `<PLUGIN_ROOT>` & `<PROJECT_DIR>`
- `<SKILL_DIR>` is this skill's directory. If `<SKILL_DIR>/.plugin-root` exists, read `<PLUGIN_ROOT>` from it; otherwise `<PLUGIN_ROOT>` is `<SKILL_DIR>/../..`.
- `<PROJECT_DIR>`: `<workspace>/vox-collage-<slug>` (or `<HOME>/.gemini/antigravity/scratch/tiktok-videos/vox-collage-<slug>` if no workspace is open).

## Autopilot Workflow (TTS Uploaded → Finished TikTok 9:16 MP4)

### Step 1: Scaffold Project
```bash
node "<PLUGIN_ROOT>/scripts/init_project.mjs" --style vox-collage --dest "<PROJECT_DIR>"
cd "<PROJECT_DIR>" && npm install
```

### Step 2: Intake TTS Audio (or Generate Free Neural TTS)
```bash
python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style vox-collage --project "<PROJECT_DIR>" --audio "<PATH_TO_USER_TTS>" --lang auto
```
*(Or pass `--text "<script_or_txt>"` if only text/topic was provided.)*
Read `<PROJECT_DIR>/intake_summary.json`, `<PROJECT_DIR>/tools/STANDARDS.md`, and inspect `<PROJECT_DIR>/src/window/` (`WindowShort.tsx`, `scenes.tsx`, `art.tsx`, `ui.tsx`) as the complete worked reference.

### Step 3: Build Collage Scenes in `src/<slug>/`
1. Copy `src/window` to `src/<slug>` (reusing `ui.tsx`).
2. Author `art.tsx` (custom SVG cutouts/diagrams) and `scenes.tsx` (one scene per sentence/beat, `2s–8s` each, keeping 9:16 art within safe vertical bounds `y: 140..1330` and splitting long headlines so they never overflow `1080px` width).
3. Update `SCENES` and `DURATION` (`Math.ceil(intake_summary.duration_sec)`) and register the `1080×1920` composition (`<CompId>`) in `src/Root.tsx`.

### Step 4: QA Stills, Sound Mix & Render TikTok MP4
1. Render QA stills (`node qa.mjs <CompId> work/qa ...` + `python tools/sheet.py work/qa work/sheet.jpg`), inspect `work/sheet.jpg` via `read_file`, and fix any text overflow or overlap.
2. Update `audio/audio.py` scene timestamps (pizzicato/pulse + paper, tape, pen, whoosh SFX) and run `python audio.py` + `python mix.py voice48.wav music.wav sfx.wav` inside `<PROJECT_DIR>/audio`.
3. Render and mux the final TikTok `1080×1920` MP4:
   ```bash
   cd "<PROJECT_DIR>"
   npx remotion render <CompId> work/video_silent.mp4 --muted --crf=16
   ffmpeg -y -i work/video_silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out/tiktok_final.mp4
   node "<PLUGIN_ROOT>/scripts/export_tiktok.mjs" --input "<PROJECT_DIR>/out/tiktok_final.mp4" --output "<PROJECT_DIR>/out/tiktok_final.mp4"
   ```

### Step 5: Report Output Video Path
Give the user the clickable link & full path to **`<PROJECT_DIR>/out/tiktok_final.mp4`**.
