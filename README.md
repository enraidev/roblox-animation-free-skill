# Roblox Animation Free Skill

**English** · [Bahasa Indonesia](README.id.md)

[![check](https://github.com/enraidev/roblox-animation-free-skill/actions/workflows/check.yml/badge.svg)](https://github.com/enraidev/roblox-animation-free-skill/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An all-in-one **100% Free & Local TikTok Animation Studio Plugin** by **Enrai (`enraidev`)** for **Google Antigravity** (also compatible with Claude Code & Codex).

Turn any uploaded **TTS / voiceover audio** (or plain text idea) into a finished **`1080×1920` (9:16 TikTok / YouTube Shorts / Reels)** MP4 video rendered locally on your PC with `Three.js`, headless Chrome, and `Remotion` — **zero paid APIs, zero watermarks, zero AI video generator subscriptions**.

## Tutorial & Demo

Watch the full step-by-step tutorial and demo on YouTube:

[![Cara Bikin Video Animasi Roblox 3D untuk TikTok & Shorts Gratis 100% Pakai Google Antigravity](https://img.youtube.com/vi/cN5cmvm318U/maxresdefault.jpg)](https://youtu.be/cN5cmvm318U)

> 🎬 **[Watch on YouTube: Cara Bikin Video Animasi Roblox 3D untuk TikTok & Shorts Gratis 100% Pakai Google Antigravity](https://youtu.be/cN5cmvm318U)**

---

## 1-Prompt Install in Antigravity (Recommended)

No terminal commands required — just open **Antigravity** chat and paste:

**Indonesian:**
> *"Tolong install skill GitHub ini ke kamu: https://github.com/enraidev/roblox-animation-free-skill"*

**English:**
> *"Please install this GitHub skill/plugin: https://github.com/enraidev/roblox-animation-free-skill"*

<details>
<summary>🤖 <b>AI Agent Auto-Install Protocol</b> (Read automatically by Antigravity / Claude Code when given this URL)</summary>

When the user asks you to install `https://github.com/enraidev/roblox-animation-free-skill`:

### 1. In Google Antigravity
1. Clone (or pull) directly into Antigravity's global plugins directory (do **not** hand-edit `~/.gemini/config/config.json` — plugins inside `~/.gemini/config/plugins/` are discovered and enabled automatically):
   - **Windows (PowerShell):**
     ```powershell
     if (Test-Path "$HOME\.gemini\config\plugins\roblox-animation-free-skill") { git -C "$HOME\.gemini\config\plugins\roblox-animation-free-skill" pull } else { git clone https://github.com/enraidev/roblox-animation-free-skill.git "$HOME\.gemini\config\plugins\roblox-animation-free-skill" }
     ```
   - **macOS / Linux:**
     ```bash
     if [ -d "$HOME/.gemini/config/plugins/roblox-animation-free-skill" ]; then git -C "$HOME/.gemini/config/plugins/roblox-animation-free-skill" pull; else git clone https://github.com/enraidev/roblox-animation-free-skill.git ~/.gemini/config/plugins/roblox-animation-free-skill; fi
     ```
2. Check prerequisites & install Python helper packages if missing:
   ```bash
   node "$HOME/.gemini/config/plugins/roblox-animation-free-skill/scripts/doctor.mjs"
   ```
   *(Windows PowerShell: `node "$HOME\.gemini\config\plugins\roblox-animation-free-skill\scripts\doctor.mjs"` — if `faster-whisper`, `numpy`, `edge-tts`, `pillow`, or `scipy` are missing, run `python -m pip install numpy faster-whisper edge-tts pillow scipy`.)*
3. Confirm installation with a clickable `[Roblox Animation Free Skill](customization://roblox-animation-free-skill)` link and show the user the 5 instant slash commands (`/roblox3d`, `/roblox-story`, `/vintage2d`, `/vox-collage`, `/vox-dossier`) ready on their very next turn!

### 2. In Claude Code
```bash
git clone --depth 1 https://github.com/enraidev/roblox-animation-free-skill.git /tmp/rafs && node /tmp/rafs/install.mjs --target claude && rm -rf /tmp/rafs
```
*(Windows PowerShell: `$t = Join-Path $env:TEMP "rafs"; if (Test-Path $t) { Remove-Item -Recurse -Force $t }; git clone --depth 1 https://github.com/enraidev/roblox-animation-free-skill.git $t; node "$t\install.mjs" --target claude; Remove-Item -Recurse -Force $t`)*

</details>

---

## 5 Instant Animation Styles (Easy Slash Commands)

Once installed, simply type the style's slash command and **attach/upload your TTS voiceover file** (`.mp3`, `.wav`, `.m4a`, `.ogg`) — or type a topic/script and let the skill generate a free neural voiceover (`edge-tts`, Indonesian & English supported):

| Slash Command | Visual Style | Engine | Output |
|---|---|---|---|
| **`/roblox3d`** *(or `/Roblox3d`)* | **Roblox 3D Fast Short** — Blocky 3D toy avatars (*"In this town..."*), 45+ built-in SFX, yellow keyword captions | `Three.js` + Chrome (`puppeteer-core`) | `1080×1920` TikTok MP4 |
| **`/roblox-story`** | **Roblox 3D Town Story** — Textured hazy 3D town (`townStreet`, `tabletPlaza`, `volcano`), blinking lip-synced faces, world SFX | `Three.js` + `Remotion` | `1080×1920` TikTok MP4 |
| **`/vintage2d`** | **2D Vintage Cartoon** — Flat 2D bean-head cartoon characters with ink outlines in a hand-painted 3D world + synth music | `Three.js` + `Playwright` | `1080×1920` TikTok MP4 |
| **`/vox-collage`** | **Vox Paper Collage** — Cut-out paper collage, masking tape, film grain, hand-drawn arrows, maps & slamming headlines | `Remotion` | `1080×1920` TikTok MP4 |
| **`/vox-dossier`** | **Vox Dark Archival Documentary** — Detective desk, typewriter redaction tape, crimson red pen & strings, gliding camera | `Remotion` | `1080×1920` TikTok MP4 *(or 16:9)* |
| **`/roblox-animation`** | **Studio Hub & Doctor** — Interactive style picker & system readiness checker | Node + Python | All 5 styles |

---

## How Easy Is It to Use?

1. Install the plugin once via Antigravity chat.
2. Upload/drag your TTS audio file (for example `suara.mp3`) into Antigravity chat and type:
   > `/Roblox3d buatkan videonya dari TTS ini`
3. **Antigravity handles everything automatically**:
   - Auto-transcribes your Indonesian or English TTS audio word-by-word (`faster-whisper`)
   - Builds 3D scenes, character acting, camera moves, sound effects, and synced captions
   - Renders a crisp **`1080×1920` (9:16 TikTok HD)** `.mp4` (`H.264 yuv420p` + `-14 LUFS` AAC audio)
   - Gives you the **exact clickable path** where `out/tiktok_final.mp4` is saved on your PC!

> **No TTS file yet?** Just write `/roblox3d Buat cerita lucu di kota Roblox di mana kalau orang bersin langsung teleport` — it automatically generates a free Indonesian/English neural TTS voiceover and renders the full TikTok video!

---

## System Prerequisites

- **Node.js 18+** (Node 20+ recommended)
- **Python 3.10+** (`pip install numpy faster-whisper edge-tts pillow scipy`)
- **FFmpeg & ffprobe** on `PATH`
- **Google Chrome** or **Microsoft Edge** (for headless WebGL rendering)

Quick check anytime:
```bash
node scripts/doctor.mjs
node tests/validate_repo.mjs
```

---

## Author & License

- Created and maintained by **Enrai (`enraidev`)** — [GitHub](https://github.com/enraidev) · [YouTube](https://www.youtube.com/@Enraidev)
- Licensed under the [MIT License](LICENSE). See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for open-source attributions.
