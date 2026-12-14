// YouTube 縮圖（1280×720）：node report/thumbnail.js
const path = require('path'), fs = require('fs');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const ROOT = path.resolve(__dirname, '..');
for (const f of ['NotoSansTC-Regular', 'NotoSansTC-Bold', 'NotoSerifTC-Bold']) GlobalFonts.registerFromPath(path.join(ROOT, 'build', 'fonts', f + '.otf'));
const L = require('../src/lib');
const { W, H, C, txt, band, rr, tag, sky, stars, mountain, ground, ell, danceCircle, fire, nightTint, sun } = L;
const c = createCanvas(W, H), ctx = c.getContext('2d');
const t = 3.3, T = 3.3;
// 夜晚的豐年祭舞圈，放在右半邊
sky(ctx, ['#0B1630', '#1B2D55', '#3B3F6E', '#6A4A6E'], 760); stars(ctx, t, 160, 9, 560);
mountain(ctx, 600, 200, '#1A2A48', 1.7); mountain(ctx, 650, 130, '#121F38', 3.9); ground(ctx, 700, '#2A3230', 8, 3);
ell(ctx, 1380, 900, 620, 190, '#4A4236');
danceCircle(ctx, 1380, 880, 470, 16, T, { ky: 0.3, s: 1.15, rot: 0.05, sing: 1, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i }) });
nightTint(ctx, 0.35, '#1A2A5C');
sun(ctx, 1660, 170, 70, '#FFF6D8', 2.4); fire(ctx, 1380, 890, 1.15, t, { glow: 1.3 });
// 左側漸層，讓文字清楚
const g = ctx.createLinearGradient(0, 0, 1250, 0); g.addColorStop(0, 'rgba(8,12,28,0.92)'); g.addColorStop(0.6, 'rgba(8,12,28,0.65)'); g.addColorStop(1, 'rgba(8,12,28,0)');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
// 文字
tag(ctx, '通識課報告', 250, 190, { size: 58, bg: C.gold, fg: C.black, padX: 40, padY: 18 });
txt(ctx, '阿美族', 110, 400, { size: 190, color: C.white, serif: true, align: 'left', stroke: 'rgba(0,0,0,0.6)', sw: 16 });
txt(ctx, '豐年祭', 110, 620, { size: 230, color: '#FFD25E', serif: true, align: 'left', stroke: 'rgba(60,10,10,0.75)', sw: 18 });
band(ctx, 110, 760, 760, 30, { shift: 0 });
txt(ctx, 'Ilisin・起源 ・ 流程 ・ 年齡階級 ・ 飲食', 112, 860, { size: 52, color: C.cream, align: 'left' });
// 1920×1080 縮成 1280×720
const out = createCanvas(1280, 720); out.getContext('2d').drawImage(c, 0, 0, 1280, 720);
const p = path.join(__dirname, 'output', 'thumbnail.png'); fs.writeFileSync(p, out.toBuffer('image/png'));
console.log(p, fs.statSync(p).size);
