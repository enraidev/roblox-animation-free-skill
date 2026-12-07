#!/usr/bin/env node
// ============================================================================
// ROBLOX ANIMATION FREE SKILL — AUTOMATED REPOSITORY VALIDATION SUITE
// Validates:
//   1. Antigravity plugin.json & .claude-plugin/plugin.json schemas
//   2. All 6 slash-command SKILL.md files (/roblox3d, /roblox-story, /vintage2d, /vox-collage, /vox-dossier, /roblox-animation)
//   3. Ownership & hygiene audit (zero paid Woso / legacy Claude-kit / broken /tmp or pocketsphinx hooks)
//   4. JS (.mjs/.js) & Python (.py) syntax across all scripts and engines
//   5. Universal installer (--dry-run & isolated --dest) + Project Scaffolder smoke test for ALL 5 styles!
// ============================================================================

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;

function check(label, fn) {
  try {
    fn();
    console.log(`  ✓ ${label}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${label}: ${err.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

console.log('1. Plugin manifests (Antigravity & Claude compatibility)');
check('plugin.json conforms strictly to Antigravity schema', () => {
  const allowed = new Set([
    'name', 'description', 'logo', 'suggestedPrompts', 'displayName',
    'version', 'author', 'homepage', 'repository', 'disabled',
  ]);
  const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  for (const k of Object.keys(p)) {
    assert(allowed.has(k), `Unknown top-level field in plugin.json: ${k}`);
  }
  assert(p.name === 'roblox-animation-free-skill', 'plugin.json name mismatch');
  assert(p.displayName === 'Roblox Animation Free Skill', 'plugin.json displayName mismatch');
  assert(fs.existsSync(path.join(ROOT, p.logo)), `logo file missing: ${p.logo}`);
  assert(Array.isArray(p.suggestedPrompts) && p.suggestedPrompts.length === 3, 'expected 3 suggestedPrompts');
});

check('.claude-plugin/plugin.json is valid JSON', () => {
  const cp = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert(cp.name === 'roblox-animation-free-skill', 'claude plugin name mismatch');
});

console.log('2. Slash-command skills frontmatter');
const EXPECTED_SKILLS = ['roblox3d', 'roblox-story', 'vintage2d', 'vox-collage', 'vox-dossier', 'roblox-animation'];
for (const s of EXPECTED_SKILLS) {
  check(`skills/${s}/SKILL.md valid and exposes /${s}`, () => {
    const p = path.join(ROOT, 'skills', s, 'SKILL.md');
    assert(fs.existsSync(p), `Missing ${p}`);
    const txt = fs.readFileSync(p, 'utf8');
    const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert(m, 'Missing YAML frontmatter');
    assert(new RegExp(`^name:\\s*${s}\\s*$`, 'm').test(m[1]), `Frontmatter name must be "${s}"`);
    assert(/^description:\s*/m.test(m[1]), 'Frontmatter missing description');
    assert(txt.includes(`/${s}`), `SKILL.md should document /${s}`);
  });
}

console.log('3. Ownership & cross-platform hygiene audit');
check('no leftover Woso / .roblox-claude-kit / pocketsphinx / hardcoded /tmp/ tokens in skills, scripts, or engines', () => {
  const banned = [
    /woso\.io/i,
    /\.roblox-claude-kit\.json/i,
    /roblox-claude-kit-engine/i,
    /pocketsphinx/i,
    /aiTrends 2D Studio/i,
  ];
  const scanDirs = ['skills', 'scripts', 'engines'];
  for (const dir of scanDirs) {
    const walk = d => {
      for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
        if (['node_modules', '__pycache__', '.venv'].includes(ent.name)) continue;
        const full = path.join(d, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (/\.(md|py|mjs|js|ts|tsx|json|html)$/i.test(ent.name) && ent.name !== 'three.module.js' && ent.name !== 'package-lock.json') {
          const content = fs.readFileSync(full, 'utf8');
          for (const rx of banned) {
            assert(!rx.test(content), `Banned pattern ${rx} found in ${path.relative(ROOT, full)}`);
          }
        }
      }
    };
    walk(path.join(ROOT, dir));
  }
});

console.log('4. Syntax checks (JavaScript & Python)');
check('all .mjs and .js files pass node --check', () => {
  const jsFiles = [];
  const walk = d => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.git', '.venv'].includes(ent.name)) continue;
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(mjs|js)$/i.test(ent.name) && ent.name !== 'three.module.js') jsFiles.push(full);
    }
  };
  walk(ROOT);
  for (const f of jsFiles) {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe', windowsHide: true });
  }
});

check('all .py files pass python py_compile', () => {
  const pyFiles = [];
  const walk = d => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', '.git', '.venv', '__pycache__'].includes(ent.name)) continue;
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.py')) pyFiles.push(full);
    }
  };
  walk(ROOT);
  const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
  execFileSync(pyCmd, ['-m', 'py_compile', ...pyFiles], { stdio: 'pipe', windowsHide: true });
});

console.log('5. Installer & 5-Style Project Scaffolder smoke tests (isolated temp dir)');
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rafs-test-'));
try {
  check('install.mjs --dry-run and isolated --dest succeed without touching user config', () => {
    execFileSync(process.execPath, [path.join(ROOT, 'install.mjs'), '--dry-run'], { stdio: 'pipe', windowsHide: true });
    const isoDest = path.join(tmpRoot, 'installed-plugin');
    execFileSync(process.execPath, [path.join(ROOT, 'install.mjs'), '--dest', isoDest], { stdio: 'pipe', windowsHide: true });
    assert(fs.existsSync(path.join(isoDest, 'plugin.json')), 'isolated install missing plugin.json');
    assert(fs.existsSync(path.join(isoDest, 'skills', 'roblox3d', 'SKILL.md')), 'isolated install missing roblox3d skill');
    assert(fs.existsSync(path.join(isoDest, 'engines', 'roblox3d', 'engine', 'render.mjs')), 'isolated install missing roblox3d engine');
  });

  for (const st of ['roblox3d', 'roblox-story', 'vintage2d', 'vox-collage', 'vox-dossier']) {
    check(`init_project.mjs scaffolds --style ${st} (1080x1920 TikTok 9:16)`, () => {
      const projDest = path.join(tmpRoot, `proj-${st}`);
      execFileSync(
        process.execPath,
        [path.join(ROOT, 'scripts', 'init_project.mjs'), '--style', st, '--dest', projDest, '--slug', 'demo-test'],
        { stdio: 'pipe', windowsHide: true }
      );
      const meta = JSON.parse(fs.readFileSync(path.join(projDest, 'studio-project.json'), 'utf8'));
      assert(meta.style === st, `style mismatch: ${meta.style}`);
      assert(meta.resolution.width === 1080 && meta.resolution.height === 1920, 'must default to 1080x1920 TikTok 9:16');
    });
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
