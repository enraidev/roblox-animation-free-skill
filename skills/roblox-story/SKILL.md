---
name: roblox-story
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — Cinematic Roblox 3D Town Story TikTok 9:16 (1080x1920) generator using Three.js + Remotion with textured hazy 3D sets (townStreet, tabletPlaza, courtyard, kitchen, nightField, volcano), blinking lip-synced faces, 1-word captions, and full world SFX. Use whenever the user invokes /roblox-story, uploads TTS audio for a cinematic blocky town story, or asks for a 1-2 minute Roblox story animation.
---

# `/roblox-story` — Roblox 3D Cinematic Town Story Studio (by Enrai / `enraidev`)

Renders a rich **TikTok / Shorts `1080×1920` (9:16)** blocky 3D town story video in `Three.js` + `Remotion` — complete with textured 3D environments (`townStreet`, `tabletPlaza`, `courtyard`, `kitchen`, `nightField`, `volcano`), expressive drawn faces that blink and lip-sync to the TTS narration, crisp single-word captions, and bundled world SFX (rain, thunder, fire, crowds, risers, pops, whooshes).

## Resolving `<PLUGIN_ROOT>` & Project Folder
- `<SKILL_DIR>` is the directory containing this `SKILL.md`.
- If `<SKILL_DIR>/.plugin-root` exists, `<PLUGIN_ROOT>` is the path inside it; otherwise `<PLUGIN_ROOT>` is `<SKILL_DIR>/../..`.
- Detailed engine specifications live in `<PLUGIN_ROOT>/engines/roblox-story/references/` (`catalogue.md`, `story-format.md`, `qa-and-learning.md`, `troubleshooting.md`).
- Choose `<STUDIO_DIR>`:
  - Active workspace: `<workspace>/roblox-story-studio`
  - No workspace: `<HOME>/.gemini/antigravity/scratch/tiktok-videos/roblox-story-studio`

## Two Modes: Express TTS Autopilot (Default) vs Guided Story Mode

- **Express TTS Autopilot (DEFAULT when user uploads TTS audio or asks to build right away)**: Do NOT stop at manual approval gates — run straight from TTS intake to the rendered `1080×1920` TikTok MP4 and return the exact file path!
- **Guided Mode (only when user asks for story ideas first without audio/script)**: Offer 10 story ideas and let the user pick before generating TTS and rendering.

## Express TTS Autopilot Steps

### Step 1: Scaffold Studio & Install Dependencies
```bash
node "<PLUGIN_ROOT>/scripts/init_project.mjs" --style roblox-story --dest "<STUDIO_DIR>" --slug "<SLUG>"
cd "<STUDIO_DIR>" && npm install
```

### Step 2: Intake TTS Audio (or Generate Free Neural TTS)
```bash
python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style roblox-story --project "<STUDIO_DIR>/projects/<SLUG>" --audio "<PATH_TO_USER_TTS>" --lang auto
```
*(If only text/script was given, pass `--text "<script_or_txt>"` instead of `--audio`.)*
Read `<STUDIO_DIR>/projects/<SLUG>/intake_summary.json` and `<STUDIO_DIR>/projects/<SLUG>/words.json`.

### Step 3: Author Cast & `story.json`
1. Read `<PLUGIN_ROOT>/engines/roblox-story/references/catalogue.md` and `<PLUGIN_ROOT>/engines/roblox-story/references/story-format.md` to verify exact set names, camera recipes, props, moods, and effects.
2. Update `<STUDIO_DIR>/data/cast.json` with distinct, high-contrast character colors for the story's cast.
3. Write `<STUDIO_DIR>/projects/<SLUG>/story.json`:
   - Keep faces alive: lip-sync (`talk`) on the speaker, expressions matching each spoken beat, eyes looking at targets (`look`).
   - Real movement: walking characters travel across the ground (`to` / `path`), street crowds walk (`walk`), cameras track smoothly.
   - Add punctuation SFX + world SFX (`sfx` array on shots using files in `<STUDIO_DIR>/sfx/`).

### Step 4: Build Props, Storyboard QA & Mix Audio
```bash
cd "<STUDIO_DIR>"
npx tsx scripts/build-video.ts "projects/<SLUG>"
npx tsx scripts/storyboard.ts "projects/<SLUG>"
python scripts/mix_audio.py "projects/<SLUG>"
```
Render a quick storyboard preview if needed (`--sequence`), inspect with `read_file`, and fix any staging issues in `story.json`.

### Step 5: Render Final TikTok 9:16 (`1080×1920`) MP4
```bash
cd "<STUDIO_DIR>"
npx remotion render src/index.ts Final "out/<SLUG>_raw.mp4" --props="projects/<SLUG>/final.json" --gl=angle --concurrency=1 --timeout=180000
node "<PLUGIN_ROOT>/scripts/export_tiktok.mjs" --input "<STUDIO_DIR>/out/<SLUG>_raw.mp4" --output "<STUDIO_DIR>/out/tiktok_final.mp4"
```

### Step 6: Hand Back Video Path
Report the exact clickable path **`<STUDIO_DIR>/out/tiktok_final.mp4`** (`1080×1920` 9:16 TikTok master), duration, and file size to the user.
