---
name: roblox3d
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — Fast Roblox 3D ("In This Town" blocky 3D toy avatar) TikTok 9:16 (1080x1920) video generator rendered 100% locally in Three.js + headless Chrome/Edge with word-synced captions and 45+ built-in sound effects (zero paid APIs). Use whenever the user invokes /roblox3d or /Roblox3d, uploads a TTS / voiceover audio file and asks for a Roblox 3D animation, or says "bikin animasi roblox 3d", "video roblox tiktok dari tts", or "in this town roblox".
---

# `/roblox3d` — Roblox 3D Fast TikTok Animation Studio (by Enrai / `enraidev`)

Builds a complete **TikTok / Shorts / Reels `1080×1920` (9:16)** blocky 3D Roblox-style animated video 100% locally using `Three.js` in headless Chrome/Edge (`puppeteer-core`) + word-by-word yellow-highlight captions + 45+ built-in `.wav` sound effects + `-14 LUFS` audio mix. **Zero paid APIs, zero external generators.**

## Resolving `<PLUGIN_ROOT>` & Target Project Folder
- `<SKILL_DIR>` is the directory containing this `SKILL.md`.
- If `<SKILL_DIR>/.plugin-root` exists, `<PLUGIN_ROOT>` is the path inside that file; otherwise `<PLUGIN_ROOT>` is two directories up (`<SKILL_DIR>/../..`).
- Choose `<PROJECT_DIR>`:
  - If an active workspace is open, create `<workspace>/roblox3d-<slug>`.
  - If no workspace is open, create `<HOME>/.gemini/antigravity/scratch/tiktok-videos/roblox3d-<slug>` (or `~/RobloxAnimationVideos/roblox3d-<slug>`).

## Autopilot Workflow (Default: TTS Audio Uploaded → Straight to Finished TikTok MP4!)

When the user invokes `/roblox3d` (or `/Roblox3d`) and attaches/gives a TTS audio file (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.mp4`) — **DO NOT stop to ask unnecessary questions**. Execute straight through to the finished `1080×1920` TikTok MP4 and hand back the exact file path:

### Step 1: Check Prerequisites & Scaffold Project
1. Run `node "<PLUGIN_ROOT>/scripts/doctor.mjs"`. If Python packages (`numpy`, `faster-whisper`, `edge-tts`, `pillow`) are missing, install them once (`python -m pip install numpy faster-whisper edge-tts pillow`).
2. Scaffold the project:
   ```bash
   node "<PLUGIN_ROOT>/scripts/init_project.mjs" --style roblox3d --dest "<PROJECT_DIR>"
   cd "<PROJECT_DIR>/engine" && npm install
   ```

### Step 2: Intake TTS Audio (or Generate Free Neural TTS if Text/Topic Only)
- **If user uploaded/provided a TTS audio file** (even WITHOUT a written script!):
  ```bash
  python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style roblox3d --project "<PROJECT_DIR>" --audio "<PATH_TO_USER_TTS>" --lang auto
  ```
  *(If the user also gave the script text, pass `--script "<script_file_or_text>"` so word matching is 100% exact.)*
- **If user only gave a script or topic (no audio file)**:
  Write a punchy 20–45s story script (`script.txt`, wrap key highlight words in `*stars*`) in the user's requested language (Indonesian or English), then generate free neural TTS (`id-ID-ArdiNeural` / `id-ID-GadisNeural` for Indonesian, `en-US-AndrewNeural` for English):
  ```bash
  python "<PLUGIN_ROOT>/scripts/intake_tts.py" --style roblox3d --project "<PROJECT_DIR>" --text "<PROJECT_DIR>/script.txt"
  ```
- Read `<PROJECT_DIR>/intake_summary.json` to see the full transcript, duration, language, and word indices (`words_preview`).

### Step 3: Customize Hero & Write `shots.js` Synced to the Transcript
1. Customize `<PROJECT_DIR>/characters/hero.json` to fit the protagonist:
   - `hair`: `short | messy | spiky | bob | long | bun | cap | cap_back | tophat | bald | buzz | ponytail`
   - `face`: `kid | hero | girl | plain | mustache | villain`
   - `sleeves`: `short | long`
   - `extras`: array of `glasses`, `tie:#hex`, `sash:#hex`, `badge:#hex`, `backpack:#hex`, `bowtie:#hex`, `apron:#hex`, `collar:#hex`
   - Colors: `skin`, `shirt`, `pants`, `hair_color`, optional `logo` / `stripe` hex.
2. Read `<PROJECT_DIR>/shots.js` (the worked example) and rewrite `<PROJECT_DIR>/shots.js` so every sentence/beat of `intake_summary.json` has a clear, lively 3D shot (`1.5s–4.5s` per shot):
   - **Sets (`s.set(name, { light })`)**: `plaza`, `classroom`, `gym`, `schoolyard`, `townhall`, `auditorium` (`light`: `day`, `sunset`, `night`, `indoor`).
   - **Presets (`K.char(name, preset, overrides)`)**: `kid`, `girl`, `bully`, `teacher`, `mayor`, `coach`, `dad`, `mom`, `judge`, plus `s.crowd(prefix, opts)`.
   - **Props (`K.prop(kind)`)**: `pigeon`, `ball`, `paper`, `trophy`, `gavel`, `marker`, `micStand`, `sign`, `book`.
   - **Expressions (`s.expr(ch, expr, t)`)**: `normal`, `neutral`, `happy`, `smile`, `laugh`, `shock`, `surprised`, `scream`, `angry`, `furious`, `scared`, `sly`, `smug`, `worried`, `sad`, `cry`, `bored`, `sleepy`, `side`, `side_l`, `wink`, `grin`, `focus`, `up`, `down`, `proud`, `strain`, `dizzy`, `frozen`.
   - **Gestures (`s.do(ch, gesture, t, dur)`)**: `wave`, `wave_l`, `point`, `point_l`, `point_up`, `cheer`, `shock`, `hands_head`, `facepalm`, `shrug`, `think`, `hips`, `cross`, `raise_hand`, `present`, `hold`, `write`, `draw_up`, `rub_hands`, `ready_clap`, `peek`, `panic`, `nod`, `headshake`, `look_around`, `bow`, `duck`, `dodge`, `throw`, `slam`, `jump`, `celebrate`, `trophy`, `sneaky`, `stretch`, `yawn`, `clap`, `applaud`, `freeze_mid`.
   - **Actions & Camera**: `s.put(ch, [x, z] | spotName, { ry, expr, do })`, `s.walk(ch, to, t0, t1)`, `s.run(...)`, `s.talk(ch, t0, t1)`, `s.look(ch, target, t)`, `s.freeze(who, t, { until })`, `s.cam({ target, dist, h, angle, orbit, push, lens })` or `{ from: [x,y,z], to: [x,y,z], lens }`, `s.title(text, t)`, `s.stamp(text, t)`.
   - **Built-in SFX (`s.sfx(name, t, gain)`)**: `alarm`, `applause`, `aww`, `boing`, `bonk`, `boom`, `buzzer`, `cashier`, `chat`, `cheer`, `clap`, `click`, `clink`, `coin`, `confetti`, `crickets`, `crowd`, `ding`, `door`, `footsteps`, `freeze`, `gasp`, `glitch`, `hammer`, `jet`, `kids_laugh`, `marker`, `meow`, `paper`, `pigeon`, `place`, `poof`, `pop`, `rimshot`, `rise`, `rocket`, `rope`, `sneeze`, `snort`, `sparkle`, `splat`, `stomp`, `teleport`, `thud`, `whoosh`, `wind`, `window`, `zombie`.
   - Anchor shots using word indices from `intake_summary.json` (or `K.find(word, from)`).

### Step 4: Fast Visual QA Preview
```bash
node "<PROJECT_DIR>/engine/render.mjs" "<PROJECT_DIR>" preview
```
- View `<PROJECT_DIR>/contact.jpg` with `read_file` and check the printed QA report (`clip`, `overlap`, `framing`, `blocked`, `dark`). Fix any flagged shot in `shots.js` before final render.

### Step 5: Render Final TikTok 9:16 (`1080×1920`) Video & Mix Audio
```bash
node "<PROJECT_DIR>/engine/render.mjs" "<PROJECT_DIR>" final
node "<PROJECT_DIR>/engine/mix.mjs" "<PROJECT_DIR>"
node "<PLUGIN_ROOT>/scripts/export_tiktok.mjs" --input "<PROJECT_DIR>/out/final.mp4" --output "<PROJECT_DIR>/out/tiktok_final.mp4"
```

### Step 6: Report Exact Output Video Location to the User
Always finish by giving the user:
1. Clickable file link & full path to the TikTok 9:16 master: **`<PROJECT_DIR>/out/tiktok_final.mp4`** (`1080×1920`, H.264 + AAC `-14 LUFS`, ready to upload straight to TikTok / Reels / YouTube Shorts).
2. Lightweight mobile preview path: `<PROJECT_DIR>/out/final_phone.mp4` (`720×1280`).
3. Short note that they can ask for any tweak in plain words (e.g., *"ganti baju karakter jadi merah"*, *"shot ke-2 lebih dekat"*, *"tambah efek suara boom"*).
