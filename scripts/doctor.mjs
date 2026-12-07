#!/usr/bin/env node
// ============================================================================
// ROBLOX ANIMATION FREE SKILL — ENVIRONMENT DOCTOR (By Enrai / enraidev)
// Checks Node.js, Python, FFmpeg/ffprobe, Chrome/Edge, and Python TTS/Whisper packages.
// Usage: node scripts/doctor.mjs [--json]
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const isWin = process.platform === 'win32';
const jsonOut = process.argv.includes('--json');

function which(cmd) {
  const r = spawnSync(isWin ? 'where' : 'which', [cmd], { encoding: 'utf8', windowsHide: true });
  if (r.status === 0 && r.stdout) {
    return r.stdout.split(/\r?\n/).map(s => s.trim()).find(Boolean) || null;
  }
  return null;
}

function findPython() {
  if (process.env.PYTHON && which(process.env.PYTHON)) return process.env.PYTHON;
  for (const cand of isWin ? ['python', 'python3', 'py'] : ['python3', 'python']) {
    const p = which(cand);
    if (!p) continue;
    const v = spawnSync(cand, ['--version'], { encoding: 'utf8', windowsHide: true });
    if (v.status === 0) return cand;
  }
  return null;
}

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const localApp = process.env.LOCALAPPDATA || '';
  const cands = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    localApp && path.join(localApp, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of cands) {
    if (fs.existsSync(c)) return c;
  }
  return which('google-chrome') || which('chromium') || null;
}

const checks = [];
const nodeMajor = Number(process.versions.node.split('.')[0]);
checks.push({
  name: 'Node.js (>= 18)',
  ok: nodeMajor >= 18,
  detail: `v${process.versions.node}`,
  fix: isWin ? 'winget install OpenJS.NodeJS.LTS' : 'brew install node',
});

const py = findPython();
let pyDetail = 'not found';
let pyOk = false;
if (py) {
  const r = spawnSync(py, ['-c', 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (r.status === 0) {
    pyDetail = `${py} (${r.stdout.trim()})`;
    const [maj, min] = r.stdout.trim().split('.').map(Number);
    pyOk = maj > 3 || (maj === 3 && min >= 10);
  }
}
checks.push({
  name: 'Python (>= 3.10)',
  ok: pyOk,
  detail: pyDetail,
  fix: isWin ? 'winget install Python.Python.3.12' : 'brew install python@3.12',
});

const ffmpeg = which('ffmpeg');
const ffprobe = which('ffprobe');
checks.push({
  name: 'FFmpeg & ffprobe',
  ok: Boolean(ffmpeg && ffprobe),
  detail: ffmpeg && ffprobe ? ffmpeg : 'missing on PATH',
  fix: isWin ? 'winget install Gyan.FFmpeg' : 'brew install ffmpeg',
});

const chrome = findChrome();
checks.push({
  name: 'Chrome / Edge (Headless WebGL)',
  ok: Boolean(chrome),
  detail: chrome || 'not found (Playwright/Remotion can still download Chromium)',
  optional: true,
  fix: isWin ? 'winget install Google.Chrome' : 'brew install --cask google-chrome',
});

if (pyOk) {
  const pkgs = [
    ['numpy', 'numpy'],
    ['faster-whisper', 'faster_whisper'],
    ['edge-tts', 'edge_tts'],
    ['Pillow', 'PIL'],
    ['scipy', 'scipy'],
  ];
  for (const [pkg, mod] of pkgs) {
    const r = spawnSync(py, ['-c', `import ${mod}; print("ok")`], { encoding: 'utf8', windowsHide: true });
    checks.push({
      name: `Python package: ${pkg}`,
      ok: r.status === 0,
      optional: true,
      detail: r.status === 0 ? 'installed' : 'not installed yet (auto-installable via pip)',
      fix: `${py} -m pip install numpy faster-whisper edge-tts pillow scipy`,
    });
  }
}

const hardFail = checks.some(c => !c.ok && !c.optional);

if (jsonOut) {
  console.log(JSON.stringify({ ok: !hardFail, checks }, null, 2));
} else {
  console.log('=== Roblox Animation Free Skill — Studio Doctor (by Enrai / enraidev) ===');
  for (const c of checks) {
    const tag = c.ok ? '[OK]  ' : c.optional ? '[WARN]' : '[MISS]';
    console.log(`  ${tag} ${c.name}: ${c.detail}`);
    if (!c.ok && c.fix) console.log(`         Fix: ${c.fix}`);
  }
  console.log(hardFail ? '\nStatus: Core prerequisites missing (install items marked [MISS]).' : '\nStatus: READY for TikTok 9:16 animation rendering!');
}

process.exit(hardFail ? 1 : 0);
