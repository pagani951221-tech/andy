#!/usr/bin/env node
// 動畫渲染器：依 build/timeline.json 逐格繪製，交給 ffmpeg 編碼。
//   node src/render.js all                  渲染全片並合併音訊 → output/amis-harvest-festival.mp4
//   node src/render.js range <f0> <f1> <out.mp4>
//   node src/render.js sheet <out.png> <秒> <秒> …   （檢查用的縮圖表；可用 場景id:秒 表示場景內時間）
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, spawnSync } = require('child_process');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const ROOT = path.resolve(__dirname, '..');
for (const f of ['NotoSansTC-Regular', 'NotoSansTC-Bold', 'NotoSerifTC-Bold']) {
  const p = path.join(ROOT, 'build', 'fonts', f + '.otf');
  if (!fs.existsSync(p)) { console.error('缺少字型，請先執行 python3 tools/fonts.py'); process.exit(1); }
  GlobalFonts.registerFromPath(p);
}
const L = require('./lib');
const { W, H, C, clamp, prog, E, win, alpha, rr, txt, measure, band, poly } = L;
// PROJECT 環境變數指定影片專案目錄（預設是本目錄，也就是原本的豐年祭影片）
const PROJ = path.resolve(ROOT, process.env.PROJECT || '.');
const TL = JSON.parse(fs.readFileSync(path.join(PROJ, 'build', 'timeline.json'), 'utf8'));
const FPS = TL.fps;
const scenes = fs.existsSync(path.join(PROJ, 'scenes.js')) ? require(path.join(PROJ, 'scenes.js'))
  : Object.assign({}, require('./scenes/part1'), require('./scenes/part2'), require('./scenes/part3'));
if (scenes.__default) scenes.__default.TL = TL;

const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
const layerCanvas = createCanvas(W, H), layerCtx = layerCanvas.getContext('2d');

function sceneAt(T) { for (let i = TL.scenes.length - 1; i >= 0; i--) if (T >= TL.scenes[i].start - 1e-6) return TL.scenes[i]; return TL.scenes[0]; }

function helper(sc, t, T) {
  const n = sc.lines.length;
  const cue = i => (i < n ? sc.lines[Math.max(0, i)].start : sc.dur + 60);
  return {
    dur: sc.dur, T, n, cue,
    end: i => (i < n ? sc.lines[i].start + sc.lines[i].dur : sc.dur + 60),
    since: i => t - cue(i),
    // 第 i 句到第 j 句期間顯示（與前後鏡頭交叉淡化）
    seg: (i, j = i, f = 0.5) => win(t, i <= 0 ? -10 : cue(i) - f / 2, j + 1 < n ? cue(j + 1) + f / 2 : sc.dur + 60, f),
    // 把一個鏡頭畫在獨立圖層上再以透明度合成，淡入淡出時不會透出內部重疊
    layer: (a, fn) => {
      if (a <= 0.004) return;
      if (a >= 0.996) { ctx.save(); fn(ctx); ctx.restore(); return; }
      layerCtx.save(); layerCtx.clearRect(0, 0, W, H); fn(layerCtx); layerCtx.restore();
      ctx.save(); ctx.globalAlpha = a; ctx.drawImage(layerCanvas, 0, 0); ctx.restore();
    },
  };
}

function wipe(p, dir) {
  // 紅色斜邊轉場：dir=1 蓋上，dir=-1 揭開
  if (dir > 0 ? p <= 0 : p >= 1) return;
  const k = 320, span = W + k * 2 + 200;
  let x0, x1;
  if (dir > 0) { x0 = -k - 200; x1 = -k - 200 + span * p; } else { x0 = -k - 200 + span * p; x1 = W + k + 200; }
  const sl = (x, y) => [x + (H - y) * 0.28, y];
  poly(ctx, [sl(x0, 0), sl(x1, 0), sl(x1, H), sl(x0, H)], C.red);
  const edge = dir > 0 ? x1 : x0, sgn = dir > 0 ? -1 : 1;
  poly(ctx, [sl(edge, 0), sl(edge + sgn * 46, 0), sl(edge + sgn * 46, H), sl(edge, H)], C.gold);
  poly(ctx, [sl(edge + sgn * 46, 0), sl(edge + sgn * 70, 0), sl(edge + sgn * 70, H), sl(edge + sgn * 46, H)], C.black);
}

function chapterCard(sc, t) {
  if (!sc.title || sc.index === 0) return;
  const a = win(t, 0.35, 2.75, 0.3);
  const num = String(sc.index).padStart(2, '0');
  if (a > 0) {
    const open = E.out(prog(t, 0.35, 0.45)) * (1 - E.in(prog(t, 2.45, 0.3)));
    const hh = 250 * open, cy = H / 2 - 20;
    ctx.save(); ctx.globalAlpha = 0.86 * clamp(a * 2); ctx.fillStyle = C.black; ctx.fillRect(0, cy - hh / 2, W, hh); ctx.restore();
    alpha(ctx, clamp(a * 2), () => { band(ctx, 0, cy - hh / 2 - 22, W, 22, { shift: t * 40 }); band(ctx, 0, cy + hh / 2, W, 22, { shift: -t * 40 }); });
    const ta = clamp((open - 0.6) / 0.4) * a, slide = (1 - E.out(prog(t, 0.6, 0.5))) * 60;
    const tw = measure(ctx, sc.title, 104, true, true), total = 150 + 50 + tw, x0 = W / 2 - total / 2;
    txt(ctx, num, x0 - slide, cy + 4, { size: 130, color: C.gold, align: 'left', a: ta, serif: true });
    alpha(ctx, ta, () => { ctx.fillStyle = C.red; ctx.fillRect(x0 + 168 - slide * 0.5, cy - 56, 6, 112); });
    txt(ctx, sc.title, x0 + 200 + slide, cy + 2, { size: 104, color: C.white, align: 'left', a: ta, serif: true });
  }
  // 左上角章節標籤
  const b = win(t, 2.9, sc.dur - 0.5, 0.4);
  if (b > 0) {
    const label = `${num}　${sc.title}`, w = measure(ctx, label, 30) + 56;
    alpha(ctx, b * 0.92, () => { rr(ctx, 44, 40, w, 56, 28); ctx.fillStyle = C.black; ctx.fill(); L.circle(ctx, 72, 68, 7, C.gold); });
    txt(ctx, label, 92, 69, { size: 30, color: C.white, align: 'left', a: b });
  }
}

function subtitle(sc, t) {
  for (const l of sc.lines) for (const s of l.subs) {
    const a = win(t, s.start - 0.05, s.end + 0.1, 0.12);
    if (a <= 0) continue;
    const size = 48, w = measure(ctx, s.text, size) + 72, y = H - 86;
    alpha(ctx, a * 0.62, () => { rr(ctx, W / 2 - w / 2, y - 42, w, 84, 20); ctx.fillStyle = '#000'; ctx.fill(); });
    txt(ctx, s.text, W / 2, y + 1, { size, color: C.white, a, stroke: 'rgba(0,0,0,0.55)', sw: 5 });
    return;
  }
}

function drawFrame(f) {
  const T = f / FPS, sc = sceneAt(T), t = T - sc.start;
  ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  const fn = scenes[sc.id] || scenes.__default;
  if (fn) { ctx.save(); fn(ctx, t, helper(sc, t, T), sc); ctx.restore(); }
  else txt(ctx, sc.id, W / 2, H / 2, { size: 120 });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (!scenes.__noChapterCard) chapterCard(sc, t);
  subtitle(sc, t);
  const last = sc.index === TL.scenes.length - 1, D = 0.5;
  if (sc.index > 0) wipe(E.io(prog(t, 0, D)), -1);
  if (!last) wipe(E.io(prog(t, sc.dur - D, D)), 1);
  if (sc.index === 0) alpha(ctx, 1 - prog(t, 0, 1.2), () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); });
  if (last) alpha(ctx, prog(t, sc.dur - 1.6, 1.4), () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); });
  ctx.restore();
}

function parseTime(a) {
  if (a.includes(':')) { const [id, s] = a.split(':'); const sc = TL.scenes.find(x => x.id === id); if (!sc) throw new Error('unknown scene ' + id); return sc.start + (s.endsWith('%') ? sc.dur * parseFloat(s) / 100 : parseFloat(s)); }
  return parseFloat(a);
}

async function renderRange(f0, f1, out) {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', process.env.X264_PRESET || 'slow', '-tune', 'animation', '-crf', process.env.X264_CRF || '27', '-pix_fmt', 'yuv420p', '-g', String(FPS * 5), '-threads', '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  for (let f = f0; f < f1; f++) {
    drawFrame(f);
    if (!ff.stdin.write(canvas.data())) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done;
}

async function renderAll(force) {
  const segDir = path.join(PROJ, 'build', 'seg'); fs.mkdirSync(segDir, { recursive: true });
  const CH = 450, jobs = [];
  for (let f = 0; f < TL.frames; f += CH) jobs.push([f, Math.min(TL.frames, f + CH), path.join(segDir, `seg_${String(f).padStart(6, '0')}.mp4`)]);
  const workers = Math.max(1, Math.min(4, os.cpus().length));
  let next = 0, finished = 0; const t0 = Date.now();
  await Promise.all([...Array(workers)].map(async () => {
    while (next < jobs.length) {
      const [f0, f1, out] = jobs[next++];
      if (force || !fs.existsSync(out)) {
        const tmp = out.replace(/\.mp4$/, '.part.mp4');
        await new Promise((res, rej) => { const p = spawn(process.execPath, [__filename, 'range', f0, f1, tmp], { stdio: 'inherit' }); p.on('close', c => (c === 0 ? res() : rej(new Error(`segment ${f0} failed`)))); });
        fs.renameSync(tmp, out);
      }
      finished++; console.log(`[${finished}/${jobs.length}] ${path.basename(out)}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  const list = path.join(segDir, 'list.txt'); fs.writeFileSync(list, jobs.map(j => `file '${j[2]}'`).join('\n'));
  fs.mkdirSync(path.join(PROJ, 'output'), { recursive: true });
  const out = path.join(PROJ, 'output', TL.output || 'amis-harvest-festival.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(PROJ, 'build', 'mix.wav'),
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-t', String(TL.total), '-movflags', '+faststart', out], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status);
  console.log('wrote', out);
}

(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'range') await renderRange(+args[0], +args[1], args[2]);
  else if (cmd === 'all') await renderAll(args.includes('--force'));
  else if (cmd === 'sheet') {
    const out = args[0], times = args.slice(1).map(parseTime), cols = times.length > 1 ? 2 : 1, rows = Math.ceil(times.length / cols);
    const cw = times.length > 1 ? 960 : 1920, chh = cw * H / W, sheet = createCanvas(cw * cols, chh * rows), sx = sheet.getContext('2d');
    times.forEach((T, i) => {
      drawFrame(Math.round(T * FPS));
      const x = (i % cols) * cw, y = Math.floor(i / cols) * chh; sx.drawImage(canvas, x, y, cw, chh);
      const sc = sceneAt(T); sx.fillStyle = 'rgba(0,0,0,0.6)'; sx.fillRect(x + cw - 250, y, 250, 30); sx.fillStyle = '#fff'; sx.font = '20px sans-serif'; sx.fillText(`${sc.id} ${(T - sc.start).toFixed(1)}s / ${T.toFixed(1)}`, x + cw - 242, y + 22);
    });
    fs.writeFileSync(out, sheet.toBuffer('image/png'));
  } else { console.log('用法：node src/render.js all | range f0 f1 out.mp4 | sheet out.png <秒…>'); }
})();
