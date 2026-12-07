---
name: roblox-animation
description: >-
  Roblox Animation Free Skill by Enrai (enraidev) — Master launcher, style selector, and setup doctor for all 5 free local TikTok 9:16 (1080x1920) animation styles: /roblox3d (Roblox 3D Fast), /roblox-story (Roblox 3D Town Story), /vintage2d (2D Vintage Cartoon), /vox-collage (Vox Paper Collage), and /vox-dossier (Vox Dark Archival Documentary). Use when the user invokes /roblox-animation, asks what styles are available, wants to test/setup the studio, or uploads a TTS audio without picking a specific style yet.
---

# `/roblox-animation` — Master Animation Studio & Style Router (by Enrai / `enraidev`)

Welcome hub for **Roblox Animation Free Skill** — 5 local, zero-paid-API TikTok `1080×1920` (9:16) animation engines controlled directly by slash commands.

## Resolving `<PLUGIN_ROOT>`
- `<SKILL_DIR>` is this skill's directory. If `<SKILL_DIR>/.plugin-root` exists, read `<PLUGIN_ROOT>` from it; otherwise `<PLUGIN_ROOT>` is `<SKILL_DIR>/../..`.

## Available Instant Style Commands

| Slash Command | Style / Visual Look | Best For |
|---|---|---|
| **`/roblox3d`** | Blocky 3D Roblox-style toy avatars (`Three.js` + Chrome), 45+ SFX, yellow-highlight captions | Fast *"In this town..."* / funny rule / short story TikToks (20–60s) |
| **`/roblox-story`** | Textured hazy 3D town (`Three.js` + `Remotion`), blinking lip-synced drawn faces, world SFX | Cinematic 1–2 min Roblox town storytelling |
| **`/vintage2d`** | Flat 2D cartoon characters with ink outlines in a hand-painted 3D world | Fun facts, storytelling, cartoon explainers |
| **`/vox-collage`** | Cut-out paper collage, masking tape, film grain, arrows, maps, slamming headlines | Educational explainers, curiosities, geography/science |
| **`/vox-dossier`** | Dark archival detective desk, typewriter redaction tape, red pen & strings, living maps | Mystery, true crime, history, investigative shorts |

## Routing Rules
1. **If the user asks to check or set up their computer**:
   Run `node "<PLUGIN_ROOT>/scripts/doctor.mjs"` and help install any missing prerequisites (`ffmpeg`, Python `faster-whisper numpy edge-tts pillow scipy`).
2. **If the user already named a style** (e.g., *"pakai gaya roblox 3d"*, *"kartun 2d"*, *"vox"*):
   Immediately read that style's `SKILL.md` (`../roblox3d/SKILL.md`, `../roblox-story/SKILL.md`, `../vintage2d/SKILL.md`, `../vox-collage/SKILL.md`, or `../vox-dossier/SKILL.md`) and run its **Autopilot Workflow** straight through to `out/tiktok_final.mp4`!
3. **If the user uploaded TTS audio (or gave a topic) without specifying a style**:
   Default to **`/roblox3d`** if they mentioned Roblox/3D, or ask one quick multiple-choice question letting them pick among the 5 styles above, then execute the chosen style's `SKILL.md` automatically and return the finished `1080×1920` TikTok MP4 path!
