# Roblox Animation Free Skill (Bahasa Indonesia)

[English](README.md) · **Bahasa Indonesia**

[![check](https://github.com/enraidev/roblox-animation-free-skill/actions/workflows/check.yml/badge.svg)](https://github.com/enraidev/roblox-animation-free-skill/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Plugin & kumpulan skill studio animasi **100% Gratis & Lokal** karya **Enrai (`enraidev`)** untuk **Google Antigravity** (juga mendukung Claude Code & Codex).

Ubah file **suara TTS / voiceover** apa pun (atau sekadar teks/ide cerita) langsung menjadi video jadi ukuran **TikTok / Shorts / Reels `1080×1920` (9:16)** yang di-render penuh di PC/laptop kamu memakai `Three.js`, headless Chrome, dan `Remotion` — **tanpa API berbayar, tanpa watermark, tanpa langganan AI video generator**.

## Tutorial & Demo

Tonton video tutorial lengkap dan demonya di YouTube:

[![Cara Bikin Video Animasi Roblox 3D untuk TikTok & Shorts Gratis 100% Pakai Google Antigravity](https://img.youtube.com/vi/cN5cmvm318U/maxresdefault.jpg)](https://youtu.be/cN5cmvm318U)

> 🎬 **[Tonton di YouTube: Cara Bikin Video Animasi Roblox 3D untuk TikTok & Shorts Gratis 100% Pakai Google Antigravity](https://youtu.be/cN5cmvm318U)**

---

## Cara Install Super Gampang di Antigravity (Cukup 1 Kalimat!)

Tidak perlu buka terminal manual — cukup buka chat **Antigravity**, lalu ketik:

> *"Tolong install skill GitHub ini ke kamu: https://github.com/enraidev/roblox-animation-free-skill"*

Antigravity akan otomatis meng-clone repo ini ke folder plugin Antigravity, mengecek kesiapan alat (`node`, `python`, `ffmpeg`), dan seluruh **5 gaya animasi** langsung aktif di pesan berikutnya!

<details>
<summary>🤖 <b>Protokol Auto-Install untuk AI Agent (Dibaca otomatis oleh Antigravity)</b></summary>

Saat user meminta memasang `https://github.com/enraidev/roblox-animation-free-skill`:

1. **Clone langsung ke folder global plugin Antigravity** (jangan mengedit `~/.gemini/config/config.json` secara manual karena plugin di `~/.gemini/config/plugins/` otomatis terdeteksi & aktif):
   - **Windows (PowerShell):**
     ```powershell
     if (Test-Path "$HOME\.gemini\config\plugins\roblox-animation-free-skill") { git -C "$HOME\.gemini\config\plugins\roblox-animation-free-skill" pull } else { git clone https://github.com/enraidev/roblox-animation-free-skill.git "$HOME\.gemini\config\plugins\roblox-animation-free-skill" }
     ```
   - **macOS / Linux:**
     ```bash
     if [ -d "$HOME/.gemini/config/plugins/roblox-animation-free-skill" ]; then git -C "$HOME/.gemini/config/plugins/roblox-animation-free-skill" pull; else git clone https://github.com/enraidev/roblox-animation-free-skill.git ~/.gemini/config/plugins/roblox-animation-free-skill; fi
     ```
2. **Jalankan pengecekan kesiapan PC (`doctor.mjs`)**:
   ```powershell
   node "$HOME\.gemini\config\plugins\roblox-animation-free-skill\scripts\doctor.mjs"
   ```
   *(Jika paket Python `faster-whisper`, `numpy`, `edge-tts`, `pillow`, atau `scipy` belum terpasang, jalankan `python -m pip install numpy faster-whisper edge-tts pillow scipy`.)*
3. **Konfirmasi ke user** dengan tautan `[Roblox Animation Free Skill](customization://roblox-animation-free-skill)` dan tampilkan daftar 5 slash command siap pakai (`/roblox3d`, `/roblox-story`, `/vintage2d`, `/vox-collage`, `/vox-dossier`).

</details>

---

## Daftar Slash Command Tiap Gaya / Style Animasi

Setelah terpasang, kamu tinggal ketik `/` diikuti nama gayanya, lalu **upload file suara TTS** kamu (`.mp3`, `.wav`, `.m4a`, `.ogg`):

| Perintah (Slash Command) | Gaya / Visual Animasi | Ukuran Output |
|---|---|---|
| **`/roblox3d`** *(atau `/Roblox3d`)* | **Roblox 3D Fast Short** — Karakter kotak 3D ala Roblox (*"Di kota ini..."*), 45+ efek suara (SFX), caption kata kuning otomatis | TikTok `1080×1920` (9:16) |
| **`/roblox-story`** | **Roblox 3D Town Story** — Kota 3D sinematik bertekstur (`townStreet`, `tabletPlaza`, `volcano`), wajah berkedip & gerak mulut ikut TTS | TikTok `1080×1920` (9:16) |
| **`/vintage2d`** | **Kartun 2D Vintage di Dunia 3D** — Karakter kartun 2D garis tinta di dunia 3D lukisan tangan + musik & caption | TikTok `1080×1920` (9:16) |
| **`/vox-collage`** | **Vox Paper Collage** — Explainer potongan kertas, selotip, film grain, panah gambar tangan, peta & headline | TikTok `1080×1920` (9:16) |
| **`/vox-dossier`** | **Vox Dark Documentary** — Meja arsip investigasi gelap, label mesin tik, benang merah detektif & peta menyala | TikTok `1080×1920` *(atau 16:9)* |
| **`/roblox-animation`** | **Menu Utama & Cek Sistem** — Pilih gaya interaktif atau cek kesiapan alat di PC | Semua 5 gaya |

---

## Contoh Pemakaian Sehari-hari (Tinggal Upload TTS!)

Misalnya kamu sudah punya file suara TTS (`tts-cerita.mp3`):

1. Upload/tarik `tts-cerita.mp3` ke chat Antigravity, lalu ketik:
   > `/Roblox3d`
   *(atau `/Roblox3d buatkan animasi dari suara TTS ini`)*
2. **Antigravity langsung mengerjakan semuanya otomatis tanpa ribet**:
   - Mentranskrip isi suara TTS Bahasa Indonesia / Inggris per kata secara otomatis (`faster-whisper`)
   - Menyusun adegan 3D, gerakan karakter, kamera, efek suara (SFX), dan teks caption yang pas dengan suara
   - Me-render video kualitas jernih ukuran **TikTok `1080×1920` (9:16)**
   - Setelah selesai, langsung memberikan **lokasi/path lengkap file videonya** (`out/tiktok_final.mp4`) di komputer kamu!

> **Belum punya file suara TTS?** Tenang! Cukup ketik `/roblox3d Buatkan cerita unik di kota Roblox kalau orang tepuk tangan semua membeku` — Antigravity otomatis membuatkan suara TTS gratis (`edge-tts` Bahasa Indonesia / Inggris) lalu langsung me-render videonya sampai jadi!

---

## Kebutuhan Alat Dasar di PC

Pastikan sudah terpasang di PC/laptop:
- **Git**, **Node.js 18+** (disarankan Node 20+), **Python 3.10+**, **FFmpeg**, dan **Google Chrome / Microsoft Edge**.

Contoh cepat pasang alat dasar di Windows (PowerShell):
```powershell
winget install Git.Git
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Gyan.FFmpeg
python -m pip install numpy faster-whisper edge-tts pillow scipy
```

---

## Pembuat & Lisensi

- Dibuat dan dikembangkan oleh **Enrai (`enraidev`)** — [GitHub](https://github.com/enraidev) · [YouTube](https://www.youtube.com/@Enraidev)
- Berlisensi **MIT** — lihat [`LICENSE`](LICENSE) dan [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
