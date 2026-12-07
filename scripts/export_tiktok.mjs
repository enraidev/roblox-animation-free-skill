#!/usr/bin/env node
// ============================================================================
// ROBLOX ANIMATION FREE SKILL — TIKTOK 9:16 (1080x1920) MASTER VERIFIER & PACKER
// Verifies or normalizes any rendered MP4 into a TikTok-ready 1080x1920 H.264
// yuv420p + AAC 192k + faststart MP4 and prints the exact file path for the user.
//
// Usage:
//   node scripts/export_tiktok.mjs --input <rendered.mp4> [--output <out/tiktok_final.mp4>]
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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

const flags = parseArgs(process.argv.slice(2));
if (flags.help || !flags.input) {
  console.log('Usage: node scripts/export_tiktok.mjs --input <rendered.mp4> [--output <tiktok_final.mp4>]');
  process.exit(flags.help ? 0 : 1);
}

const inputPath = path.resolve(flags.input);
if (!fs.existsSync(inputPath)) {
  console.error(`Input video not found: ${inputPath}`);
  process.exit(1);
}

const outputPath = path.resolve(flags.output || path.join(path.dirname(inputPath), 'tiktok_final.mp4'));
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const probeRaw = execFileSync(
  'ffprobe',
  ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,pix_fmt:format=duration,size', '-of', 'json', inputPath],
  { encoding: 'utf8', windowsHide: true }
);
const probe = JSON.parse(probeRaw);
const vStream = (probe.streams || []).find(s => s.codec_type === 'video');
const aStream = (probe.streams || []).find(s => s.codec_type === 'audio');

if (!vStream) {
  console.error(`No video stream found in ${inputPath}`);
  process.exit(1);
}

const isExactTikTok =
  Number(vStream.width) === 1080 &&
  Number(vStream.height) === 1920 &&
  vStream.codec_name === 'h264' &&
  vStream.pix_fmt === 'yuv420p';

const tmpOut = outputPath + '.tmp.mp4';
if (isExactTikTok && inputPath !== outputPath) {
  execFileSync(
    'ffmpeg',
    ['-y', '-v', 'error', '-i', inputPath, '-c', 'copy', '-movflags', '+faststart', tmpOut],
    { stdio: 'inherit', windowsHide: true }
  );
  fs.renameSync(tmpOut, outputPath);
} else if (!isExactTikTok) {
  execFileSync(
    'ffmpeg',
    [
      '-y', '-v', 'error',
      '-i', inputPath,
      '-vf', 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,setsar=1',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      ...(aStream ? ['-c:a', 'aac', '-b:a', '192k'] : []),
      '-movflags', '+faststart',
      tmpOut,
    ],
    { stdio: 'inherit', windowsHide: true }
  );
  fs.renameSync(tmpOut, outputPath);
}

const finalStat = fs.statSync(outputPath);
const durSec = Number(probe.format?.duration || 0).toFixed(2);
const sizeMb = (finalStat.size / (1024 * 1024)).toFixed(2);

console.log('=== TIKTOK 9:16 VIDEO READY ===');
console.log(`  File Path  : ${outputPath}`);
console.log(`  Resolution : 1080x1920 (9:16 Vertical TikTok / Shorts / Reels)`);
console.log(`  Duration   : ${durSec} s`);
console.log(`  File Size  : ${sizeMb} MB`);
