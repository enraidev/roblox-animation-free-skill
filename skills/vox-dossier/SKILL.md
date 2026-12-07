---
name: vox-dossier
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — Vox Dark Archival Documentary (Vintage Dossier) TikTok 9:16 (1080x1920) & 16:9 generator in Remotion (dark detective desk, typewriter redaction labels, red pen circles & strings, living maps, continuous gliding camera). Use whenever the user invokes /vox-dossier, uploads TTS audio for a dark documentary/investigative mystery/history explainer, or asks for a Vintage Dossier video.
---

# `/vox-dossier` — Vox Dark Archival Documentary / Vintage Dossier (by Enrai / `enraidev`)

Builds a **TikTok / Shorts `1080×1920` (9:16)** (or `1920×1080` 16:9 on request) dark archival investigation documentary in `Remotion`: dark wooden desk (`#15120f`), aged paper prints, typewriter redaction-tape labels, crimson red pen circles/arrows/detective strings (`#b8262b`), living maps, and a continuous gliding camera synced to the user's TTS voiceover.

## Resolving `<PLUGIN_ROOT>` & `<PROJECT_DIR>`
- `<SKILL_DIR>` is this skill's directory. If `<SKILL_DIR>/.plugin-root` exists, read `<PLUGIN_ROOT>` from it; otherwise `<PLUGIN_ROOT>` is `<SKILL_DIR>/../..`.
- Reference guides for components, layout rules, and SFX live in `<PLUGIN_ROOT>/engines/vox-dossier/references/` (`dossier-creative-toolkit/SKILL.md`, `dossier-style/SKILL.md`, `dossier-pipeline/SKILL.md`).
- `<PROJECT_DIR>`: `<workspace>/vox-dossier-<slug>` (or `<HOME>/.gemini/antigravity/scratch/tiktok-videos/vox-dossier-<slug>` if no workspace is open).

## Autopilot Workflow (TTS Uploaded → Finished TikTok 9:16 MP4)

### Step 1: Scaffold Project & Dependencies
```bash
node "<PLUGIN_ROOT>/scripts/init_project.mjs" --style vox-dossier --dest "<PROJECT_DIR>" --slug "<SLUG>"
cd "<PROJECT_DIR>/engine" && npm install
python "<PROJECT_DIR>/tools/make_textures.py" "<PROJECT_DIR>/engine/public/textures"
python "<PROJECT_DIR>/tools/make_sfx_dossier.py" "<PROJECT_DIR>/assets/sfx"
```

### Step 2: Intake TTS Audio (or Generate Free Neural TTS)
```bash
python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style vox-dossier --project "<PROJECT_DIR>/videos/<SLUG>" --audio "<PATH_TO_USER_TTS>" --lang auto
```
*(Or pass `--text "<script_or_txt>"` if only text/topic was provided.)*
Read `<PROJECT_DIR>/videos/<SLUG>/intake_summary.json` and `<PROJECT_DIR>/videos/<SLUG>/words.json`.

### Step 3: Build `World.tsx` & Register TikTok `1080×1920` Composition
1. Read `<PLUGIN_ROOT>/engines/vox-dossier/references/dossier-creative-toolkit/SKILL.md` and `<PROJECT_DIR>/videos/<SLUG>/World.tsx` (the worked example).
2. Write the continuous desk layout & camera waypoints in `<PROJECT_DIR>/engine/src/videos/<SLUG>/World.tsx` synced to `words.json` timestamps (`timeline.json`), formatted for vertical **`1080×1920`** framing (unless the user explicitly requested `16:9`).
3. Register `<Composition id="<CompId>" component={World} width={1080} height={1920} fps={30} durationInFrames={...} />` in `<PROJECT_DIR>/engine/src/Root.tsx`.

### Step 4: QA Contact Sheet, Mix SFX & Render TikTok MP4
1. Mix voiceover + archival SFX (`typewriter`, `stamp`, `paper`, `pen`, `whoosh`) using `<PROJECT_DIR>/tools/mix.py`.
2. Render the composition in `<PROJECT_DIR>/engine`:
   ```bash
   npx remotion render src/index.ts <CompId> "../out/video_raw.mp4" --crf=18
   ```
3. Mux mixed audio (if rendered separately) and verify TikTok `1080×1920` delivery:
   ```bash
   node "<PLUGIN_ROOT>/scripts/export_tiktok.mjs" --input "<PROJECT_DIR>/out/video_raw.mp4" --output "<PROJECT_DIR>/out/tiktok_final.mp4"
   ```

### Step 5: Report Output Video Path
Give the user the clickable link & full path to **`<PROJECT_DIR>/out/tiktok_final.mp4`**.
