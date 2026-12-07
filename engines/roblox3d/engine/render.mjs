// Renders a video folder with the Three.js engine in headless Chrome.
//   node render.mjs <videoDir> preview [--shots 1,4]      -> <videoDir>/preview/*.jpg + contact.jpg + qa.json
//   node render.mjs <videoDir> still <t> [<t> ...]         -> <videoDir>/preview/still_<t>.jpg (full size)
//   node render.mjs <videoDir> final [--fps 30]            -> <videoDir>/out/video_only.mp4 (+ captions burned)
//   node render.mjs <videoDir> qa                          -> <videoDir>/qa.json only
// The page (web/index.html) exposes window.K: load(), frame(t, opts) -> jpeg dataURL, qa() -> report.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
if (args.length < 2) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 6).join('\n')); process.exit(1); }
const videoDir = path.resolve(args[0]);
const mode = args[1];
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const flag = name => args.includes('--' + name);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.txt': 'text/plain', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f;
      if (u.startsWith('/video/')) f = path.join(videoDir, u.slice(7));
      else if (u.startsWith('/three/')) f = path.join(HERE, 'node_modules', 'three', u.slice(7));
      else if (u.startsWith('/assets/')) f = path.join(HERE, 'assets', u.slice(8));
      else if (u.startsWith('/chars/')) {
        const relChar = u.slice(7);
        const cands = [
          path.join(videoDir, 'characters', relChar),
          path.join(videoDir, '..', '..', 'characters', relChar),
          path.join(HERE, 'characters', relChar),
        ];
        f = cands.find(p => fs.existsSync(p)) || cands[0];
      }
      else f = path.join(HERE, 'web', u === '/' ? 'index.html' : u);
      fs.readFile(f, (err, data) => {
        if (err) { rsp.writeHead(404); rsp.end('nf ' + u); return; }
        rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        rsp.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const home = process.env.USERPROFILE || process.env.HOME || '';
  const cfgPath = path.join(home, '.roblox-animation-free-skill.json');
  try { const c = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); if (c.chrome && fs.existsSync(c.chrome)) return c.chrome; } catch {}
  const localApp = process.env.LOCALAPPDATA || '';
  const cands = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    localApp && path.join(localApp, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('No Chrome or Edge found: install Google Chrome / Microsoft Edge, or set CHROME_PATH environment variable.');
}

const PREVIEW = { w: 360, h: 640 };
const FULL = { w: 1080, h: 1920 };

async function main() {
  const srv = await serve();
  const port = srv.address().port;
  const size = mode === 'final' || mode === 'still' ? FULL : PREVIEW;
  const browser = await puppeteer.launch({
    executablePath: findChrome(), headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11', '--enable-webgl', '--no-sandbox',
      `--window-size=${size.w},${size.h}`],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: size.w, height: size.h, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', m => { const t = m.text(); logs.push(t); if (m.type() === 'error' || t.startsWith('[K]')) console.log('page:', t); });
  page.on('pageerror', e => { console.log('PAGE ERROR:', e.message); });
  await page.goto(`http://127.0.0.1:${port}/index.html?w=${size.w}&h=${size.h}`, { waitUntil: 'load' });
  const info = await page.evaluate(() => window.K.load());
  console.log(`loaded: ${info.shots} shots, ${info.duration.toFixed(2)} s, words ${info.words}, voice ${info.voice ? 'yes' : 'estimated'}, GPU ${info.gpu}`);

  fs.mkdirSync(path.join(videoDir, 'preview'), { recursive: true });
  fs.mkdirSync(path.join(videoDir, 'out'), { recursive: true });
  fs.mkdirSync(path.join(videoDir, 'audio'), { recursive: true });
  const meta = await page.evaluate(() => ({ cues: window.K.cues(), captions: window.K.captions(), shots: window.K.shots() }));
  fs.writeFileSync(path.join(videoDir, 'audio', 'cues.json'), JSON.stringify({ duration: info.duration, cues: meta.cues }, null, 1));
  fs.writeFileSync(path.join(videoDir, 'captions.json'), JSON.stringify(meta.captions, null, 1));
  fs.writeFileSync(path.join(videoDir, 'shots.json'), JSON.stringify(meta.shots, null, 1));
  const t0 = Date.now();

  if (mode === 'preview' || mode === 'qa') {
    const only = opt('shots') ? opt('shots').split(',').map(Number) : null;
    const rep = await page.evaluate(o => window.K.qa(o), { only });
    fs.writeFileSync(path.join(videoDir, 'qa.json'), JSON.stringify(rep, null, 1));
    if (mode === 'preview') {
      const files = [];
      for (const s of rep.shots) {
        if (only && !only.includes(s.id)) continue;
        for (const t of s.samples) {
          const url = await page.evaluate((t) => window.K.frame(t, { label: true }), t);
          const f = path.join(videoDir, 'preview', `s${String(s.id).padStart(2, '0')}_${t.toFixed(2)}.jpg`);
          fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
          files.push(f);
        }
      }
      // contact sheet: 9 tiles per row
      const list = path.join(videoDir, 'preview', 'list.txt');
      fs.writeFileSync(list, files.map(f => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
      const rows = Math.ceil(files.length / 9);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list,
        '-vf', `scale=180:320,tile=9x${rows}:padding=4:color=white`, '-frames:v', '1',
        path.join(videoDir, only ? 'contact_part.jpg' : 'contact.jpg')]);
    }
    printQa(rep);
  } else if (mode === 'still') {
    for (const ts of args.slice(2).filter(a => !a.startsWith('--')).map(Number)) {
      const url = await page.evaluate((t) => window.K.frame(t, { label: false }), ts);
      fs.writeFileSync(path.join(videoDir, 'preview', `still_${ts.toFixed(2)}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
  } else if (mode === 'final') {
    const fps = Number(opt('fps', 30));
    const dur = info.duration;
    const n = Math.ceil(dur * fps);
    const outV = path.join(videoDir, 'out', flag('nocaptions') ? 'video_nocap.mp4' : 'video_only.mp4');
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', outV], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const url = await page.evaluate((t, cap) => window.K.frame(t, { label: false, captions: cap, quality: 0.93 }), i / fps, !flag('nocaptions'));
      const ok = ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'));
      if (!ok) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) process.stdout.write(`\rframe ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log(`\nwrote ${outV}`);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await browser.close();
  srv.close();
}

function printQa(rep) {
  console.log(`QA: ${rep.problems.length} problem(s)`);
  for (const p of rep.problems.slice(0, 60)) console.log(`  shot ${p.shot} @${p.t.toFixed(2)}s  ${p.kind}: ${p.msg}`);
}

main().catch(e => { console.error(e); process.exit(1); });
