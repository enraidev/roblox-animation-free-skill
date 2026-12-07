#!/usr/bin/env node
// ============================================================================
// ROBLOX ANIMATION FREE SKILL — UNIFIED PROJECT SCAFFOLDER (By Enrai / enraidev)
// Scaffolds a ready-to-render 1080x1920 (TikTok 9:16) animation project for any of the 5 styles:
//   - roblox3d      (/roblox3d)      Fast Blocky 3D "In This Town" Three.js + Chrome
//   - roblox-story  (/roblox-story)  Cinematic Blocky 3D Town Story Three.js + Remotion
//   - vintage2d     (/vintage2d)     2D Vintage Cartoon in Hand-Painted 3D World
//   - vox-collage   (/vox-collage)   Vox Paper-Collage Cutout Explainer (Remotion)
//   - vox-dossier   (/vox-dossier)   Vox Dark Archival Detective Dossier (Remotion)
//
// Usage:
//   node scripts/init_project.mjs --style roblox3d --dest ./my-tiktok-video [--slug my-story]
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const ENGINES = path.join(ROOT, 'engines');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[k] = v;
    }
  }
  return out;
}

const STYLE_ALIASES = {
  roblox3d: 'roblox3d',
  'roblox-3d': 'roblox3d',
  roblox: 'roblox3d',
  '3d': 'roblox3d',
  'roblox-story': 'roblox-story',
  robloxstory: 'roblox-story',
  blocky: 'roblox-story',
  'blocky-story': 'roblox-story',
  vintage2d: 'vintage2d',
  vintage: 'vintage2d',
  '2d-vintage': 'vintage2d',
  '2d': 'vintage2d',
  'vox-collage': 'vox-collage',
  vox: 'vox-collage',
  collage: 'vox-collage',
  'vox-dossier': 'vox-dossier',
  dossier: 'vox-dossier',
  documentary: 'vox-dossier',
};

const flags = parseArgs(process.argv.slice(2));
if (flags.help || !flags.style || !flags.dest) {
  console.log('Usage: node scripts/init_project.mjs --style <roblox3d|roblox-story|vintage2d|vox-collage|vox-dossier> --dest <dir> [--slug <name>] [--force]');
  process.exit(flags.help ? 0 : 1);
}

const style = STYLE_ALIASES[String(flags.style).toLowerCase()];
if (!style) {
  console.error(`Unknown --style "${flags.style}". Valid styles: roblox3d, roblox-story, vintage2d, vox-collage, vox-dossier`);
  process.exit(1);
}

const dest = path.resolve(flags.dest);
const slug = (flags.slug || path.basename(dest)).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'tiktok-video';

if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0 && flags.force !== 'true') {
  console.error(`Destination "${dest}" already exists and is not empty. Pass --force to overwrite or choose a new folder.`);
  process.exit(1);
}

function copyFiltered(src, dst) {
  fs.cpSync(src, dst, {
    recursive: true,
    force: true,
    filter: (s) => {
      const b = path.basename(s);
      return b !== 'node_modules' && b !== '__pycache__' && b !== '.venv' && b !== '.DS_Store';
    },
  });
}

fs.mkdirSync(dest, { recursive: true });

let nextSteps = [];
let outputMp4 = path.join(dest, 'out', 'tiktok_final.mp4');

if (style === 'roblox3d') {
  copyFiltered(path.join(ENGINES, 'roblox3d', 'engine'), path.join(dest, 'engine'));
  copyFiltered(path.join(ENGINES, 'roblox3d', 'examples', 'clap_town'), dest);
  fs.mkdirSync(path.join(dest, 'characters'), { recursive: true });
  fs.cpSync(path.join(ENGINES, 'roblox3d', 'engine', 'characters', 'hero.json'), path.join(dest, 'characters', 'hero.json'), { force: true });
  fs.mkdirSync(path.join(dest, 'audio'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'preview'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'out'), { recursive: true });

  nextSteps = [
    `cd "${path.join(dest, 'engine')}" && npm install`,
    `python "${path.join(ROOT, 'scripts', 'intake_tts.py')}" --style roblox3d --project "${dest}" --audio "<path-to-tts.mp3>"`,
    `# Edit "${path.join(dest, 'shots.js')}" (and characters/hero.json) to match the TTS transcript`,
    `node "${path.join(dest, 'engine', 'render.mjs')}" "${dest}" preview`,
    `node "${path.join(dest, 'engine', 'render.mjs')}" "${dest}" final`,
    `node "${path.join(dest, 'engine', 'mix.mjs')}" "${dest}"`,
  ];
} else if (style === 'roblox-story') {
  copyFiltered(path.join(ENGINES, 'roblox-story', 'template'), dest);
  const projDir = path.join(dest, 'projects', slug);
  if (fs.existsSync(path.join(dest, 'projects', 'example')) && !fs.existsSync(projDir)) {
    copyFiltered(path.join(dest, 'projects', 'example'), projDir);
  } else {
    fs.mkdirSync(path.join(projDir, 'audio'), { recursive: true });
  }
  fs.mkdirSync(path.join(dest, 'out'), { recursive: true });
  outputMp4 = path.join(dest, 'out', `${slug}_tiktok.mp4`);
  nextSteps = [
    `cd "${dest}" && npm install`,
    `python "${path.join(ROOT, 'scripts', 'intake_tts.py')}" --style roblox-story --project "${projDir}" --audio "<path-to-tts.mp3>"`,
    `# Write "${path.join(projDir, 'story.json')}" & "${path.join(dest, 'data', 'cast.json')}" for the story`,
    `cd "${dest}" && npx tsx scripts/build-video.ts projects/${slug}`,
    `cd "${dest}" && python scripts/mix_audio.py projects/${slug}`,
    `cd "${dest}" && npx remotion render src/index.ts Final "out/${slug}_tiktok.mp4" --props="projects/${slug}/final.json" --gl=angle`,
  ];
} else if (style === 'vintage2d' || style === 'vox-collage') {
  const kitSrc = path.join(ENGINES, style, 'kit');
  const sharedSrc = path.join(ENGINES, 'shared-tools');
  copyFiltered(kitSrc, dest);
  fs.mkdirSync(path.join(dest, 'tools'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'audio'), { recursive: true });
  const sharedFiles = ['tts.py', 'words.py', 'captions.py', 'srt.py', 'thumbnail.mjs', 'sheet.py', 'align.py', 'paper.py', 'textures.py', 'STANDARDS.md'];
  for (const f of sharedFiles) {
    const p = path.join(sharedSrc, f);
    if (fs.existsSync(p)) fs.cpSync(p, path.join(dest, 'tools', f), { force: true });
  }
  for (const f of ['dsp.py', 'instruments.py', 'mix.py']) {
    const p = path.join(sharedSrc, f);
    if (fs.existsSync(p)) fs.cpSync(p, path.join(dest, 'audio', f), { force: true });
  }
  for (const d of ['work', 'out', 'thumb', 'stills']) {
    fs.mkdirSync(path.join(dest, d), { recursive: true });
  }
  nextSteps = [
    `cd "${dest}" && npm install`,
    `python "${path.join(ROOT, 'scripts', 'intake_tts.py')}" --style ${style} --project "${dest}" --audio "<path-to-tts.mp3>"`,
    style === 'vintage2d'
      ? `# Edit web/story.js + web/main.js -> node render.mjs -> mix audio + burn captions -> out/tiktok_final.mp4`
      : `# Edit src/<slug>/scenes.tsx + Root.tsx -> npx remotion render -> mux audio -> out/tiktok_final.mp4`,
  ];
} else if (style === 'vox-dossier') {
  copyFiltered(path.join(ENGINES, 'vox-dossier', 'engine'), path.join(dest, 'engine'));
  copyFiltered(path.join(ENGINES, 'vox-dossier', 'tools'), path.join(dest, 'tools'));
  const vidDir = path.join(dest, 'videos', slug);
  copyFiltered(path.join(ENGINES, 'vox-dossier', 'example'), vidDir);
  fs.mkdirSync(path.join(dest, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'out'), { recursive: true });
  nextSteps = [
    `cd "${path.join(dest, 'engine')}" && npm install`,
    `python "${path.join(ROOT, 'scripts', 'intake_tts.py')}" --style vox-dossier --project "${vidDir}" --audio "<path-to-tts.mp3>"`,
    `# Edit World.tsx & register 1080x1920 TikTok composition in engine/src/Root.tsx -> npx remotion render -> out/tiktok_final.mp4`,
  ];
}

fs.writeFileSync(
  path.join(dest, 'studio-project.json'),
  JSON.stringify(
    {
      plugin: 'roblox-animation-free-skill',
      author: 'Enrai (enraidev)',
      style,
      slug,
      format: '9:16',
      resolution: { width: 1080, height: 1920 },
      fps: 30,
      outputMp4,
    },
    null,
    2
  )
);

console.log(`=== Project Scaffolded (${style} — TikTok 9:16 1080x1920) ===`);
console.log(`  Folder     : ${dest}`);
console.log(`  Slug       : ${slug}`);
console.log(`  Target MP4 : ${outputMp4}`);
console.log('  Next Steps :');
for (const step of nextSteps) {
  console.log(`    ${step}`);
}
