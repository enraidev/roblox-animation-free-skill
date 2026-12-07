#!/usr/bin/env node
// ============================================================================
// ROBLOX ANIMATION FREE SKILL — UNIVERSAL INSTALLER (By Enrai / enraidev)
// Installs all 6 skills & 5 local animation engines for Antigravity, Claude Code, or Codex.
//
// Usage:
//   node install.mjs [--target antigravity|claude|codex|all] [--dest <custom-dir>] [--dry-run]
// ============================================================================

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOME = os.homedir();

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      flags[k] = v;
    }
  }
  return flags;
}

const flags = parseArgs(process.argv.slice(2));
if (flags.help) {
  console.log('Usage: node install.mjs [--target antigravity|claude|codex|all] [--dest <dir>] [--dry-run]');
  process.exit(0);
}

const target = String(flags.target || 'antigravity').toLowerCase();
const dryRun = flags['dry-run'] === 'true';

const BUNDLE_ITEMS = [
  'plugin.json',
  '.claude-plugin',
  'assets',
  'skills',
  'engines',
  'scripts',
  'README.md',
  'README.id.md',
  'LICENSE',
  'THIRD-PARTY-NOTICES.md',
];

function copyPluginBundle(destDir) {
  if (dryRun) return BUNDLE_ITEMS.map(x => path.join(destDir, x));
  fs.mkdirSync(destDir, { recursive: true });
  for (const item of BUNDLE_ITEMS) {
    const src = path.join(ROOT, item);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(destDir, item), {
        recursive: true,
        force: true,
        filter: s => {
          const b = path.basename(s);
          return b !== 'node_modules' && b !== '__pycache__' && b !== '.venv';
        },
      });
    }
  }
  return BUNDLE_ITEMS;
}

function copySkillsInto(skillsRoot, bundleCopyDest) {
  if (!dryRun) {
    copyPluginBundle(bundleCopyDest);
    fs.mkdirSync(skillsRoot, { recursive: true });
    for (const skillName of fs.readdirSync(path.join(ROOT, 'skills'))) {
      const src = path.join(ROOT, 'skills', skillName);
      if (fs.statSync(src).isDirectory()) {
        const dst = path.join(skillsRoot, skillName);
        fs.cpSync(src, dst, { recursive: true, force: true });
        fs.writeFileSync(path.join(dst, '.plugin-root'), bundleCopyDest, 'utf8');
      }
    }
  }
}

const installed = [];
const SLASH_LIST = '/roblox3d, /roblox-story, /vintage2d, /vox-collage, /vox-dossier, /roblox-animation';

if (flags.dest) {
  const customDest = path.resolve(flags.dest);
  copyPluginBundle(customDest);
  installed.push({ platform: `Custom (${target})`, path: customDest, command: SLASH_LIST });
} else {
  if (target === 'antigravity' || target === 'all') {
    const dest = path.join(HOME, '.gemini', 'config', 'plugins', 'roblox-animation-free-skill');
    copyPluginBundle(dest);
    installed.push({
      platform: 'Antigravity (Plugin)',
      path: dest,
      command: SLASH_LIST,
      ui: 'customization://roblox-animation-free-skill',
    });
  }
  if (target === 'claude' || target === 'all') {
    const store = path.join(HOME, '.claude', 'plugins', 'roblox-animation-free-skill');
    const skillsDir = path.join(HOME, '.claude', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Claude Code (Skills + Engines)', path: skillsDir, command: SLASH_LIST });
  }
  if (target === 'codex') {
    const store = path.join(HOME, '.codex', 'plugins', 'roblox-animation-free-skill');
    const skillsDir = path.join(HOME, '.codex', 'skills');
    copySkillsInto(skillsDir, store);
    installed.push({ platform: 'Codex (Skills + Engines)', path: skillsDir, command: SLASH_LIST });
  }
}

if (!installed.length) {
  console.error(`Unknown --target "${target}". Expected: antigravity, claude, codex, or all.`);
  process.exit(1);
}

console.log(dryRun ? '=== ROBLOX ANIMATION FREE SKILL (DRY-RUN) ===' : '=== ROBLOX ANIMATION FREE SKILL INSTALLED ===');
for (const entry of installed) {
  console.log(`  ✓ ${entry.platform}`);
  console.log(`    Path     : ${entry.path}`);
  console.log(`    Commands : ${entry.command}`);
  if (entry.ui) console.log(`    Manage   : ${entry.ui}`);
}

if (!dryRun) {
  const doctorPath = path.join(ROOT, 'scripts', 'doctor.mjs');
  if (fs.existsSync(doctorPath)) {
    console.log('');
    spawnSync(process.execPath, [doctorPath], { stdio: 'inherit', windowsHide: true });
  }
}
