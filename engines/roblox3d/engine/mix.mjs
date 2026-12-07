// Final sound + mux: voice + sound effects (audio/cues.json) + music ducked under the voice, -14 LUFS.
//   node mix.mjs <videoDir> [--music <file>] [--music-db -21] [--no-music]
// Needs out/video_only.mp4 (and out/video_nocap.mp4 for the no-captions copy) from render.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const vd = path.resolve(args[0]);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const flag = n => args.includes('--' + n);
const sfxDir = path.join(HERE, 'sfx');
const pack = JSON.parse(fs.readFileSync(path.join(sfxDir, 'pack.json'), 'utf8'));
const { duration, cues } = JSON.parse(fs.readFileSync(path.join(vd, 'audio', 'cues.json'), 'utf8'));
const voice = path.join(vd, 'audio', 'voice.wav');
let music = opt('music', null);
if (!music && !flag('no-music')) {
  for (const md of [path.join(vd, 'music'), path.join(vd, '..', '..', 'music'), path.join(HERE, 'music')]) {
    if (fs.existsSync(md)) {
      const f = fs.readdirSync(md).find(x => /\.(m4a|mp3|wav|ogg|aac|flac)$/i.test(x));
      if (f) { music = path.join(md, f); break; }
    }
  }
}
const inputs = [], filters = [], mixIn = [];
let n = 0;
const add = f => { inputs.push('-i', f); return n++; };
if (fs.existsSync(voice)) { const i = add(voice); filters.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,volume=1.0,apad=whole_dur=${duration.toFixed(2)},asplit=2[voice][sc]`); mixIn.push('[voice]'); }
else console.log('no audio/voice.wav: mixing sound effects and music only');
if (music) {
  const i = add(music);
  const db = Number(opt('music-db', -21));
  // music off/on cues (s.music(false, t)) -> a volume gate with 60 ms ramps
  const sw = cues.filter(c => c.name === '__music_off' || c.name === '__music_on').sort((a, b) => a.t - b.t);
  const offs = []; let off = null;
  for (const c of sw) { if (c.name === '__music_off' && off == null) off = c.t; if (c.name === '__music_on' && off != null) { offs.push([off, c.t]); off = null; } }
  if (off != null) offs.push([off, duration + 1]);
  const gate = offs.length ? `,volume='1-min(1,${offs.map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join('+')})':eval=frame` : '';
  filters.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,atempo=1.08,atrim=0:${duration.toFixed(2)},volume=${db}dB${gate},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, duration - 1.2).toFixed(2)}:d=1.2[mraw]`);
  if (mixIn.includes('[voice]')) { filters.push('[mraw][sc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[music]'); }
  else filters.push('[mraw]anull[music]');
  mixIn.push('[music]');
} else if (mixIn.includes('[voice]')) filters.push('[sc]anullsink');
const missing = new Set();
cues.forEach((c, k) => {
  if (c.name.startsWith('__')) return;
  const f = path.join(sfxDir, c.name + '.wav');
  if (!fs.existsSync(f)) { missing.add(c.name); return; }
  const p = pack[c.name] || {}; const t = Math.max(0, c.t - (p.lead || 0));
  const i = add(f); const g = (p.gain || 0) + (c.gain || 0) - 6;
  const cut = c.dur ? `,atrim=0:${c.dur.toFixed(3)},afade=t=out:st=${Math.max(0, c.dur - 0.04).toFixed(3)}:d=0.04` : '';
  filters.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo${cut},adelay=${Math.round(t * 1000)}:all=1,volume=${g}dB[s${k}]`);
  mixIn.push(`[s${k}]`);
});
if (missing.size) console.log('missing sounds (skipped): ' + [...missing].join(', '));
filters.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0:dropout_transition=0,atrim=0:${duration.toFixed(2)},loudnorm=I=-14:TP=-1.5:LRA=11[aout]`);
const mixWav = path.join(vd, 'audio', 'mix.wav');
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[aout]', '-ar', '44100', mixWav], { stdio: 'inherit' });
for (const [vin, vout] of [['video_only.mp4', 'final.mp4'], ['video_nocap.mp4', 'final_nocaptions.mp4']]) {
  const vf = path.join(vd, 'out', vin); if (!fs.existsSync(vf)) continue;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', vf, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', path.join(vd, 'out', vout)], { stdio: 'inherit' });
  console.log('wrote out/' + vout);
}
const fin = path.join(vd, 'out', 'final.mp4');
if (fs.existsSync(fin)) {
  const tiktokOut = path.join(vd, 'out', 'tiktok_final.mp4');
  fs.copyFileSync(fin, tiktokOut);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', fin, '-vf', 'scale=720:1280', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'copy', path.join(vd, 'out', 'final_phone.mp4')]);
  console.log('wrote out/final_phone.mp4');
  console.log('TIKTOK_VIDEO_READY: ' + tiktokOut);
}
