// 報告影片的版面：左邊插圖、右邊重點卡；段落開頭有段落卡；開場與結尾是全畫面。
// 每一句可以用 art 指定插圖、用 p 指定正在講的重點，插圖與重點都由講稿資料控制。
const L = require('../src/lib');
const { W, H, C, clamp, lerp, prog, E, win, rng, mix, alpha, rr, circle, ell, line, poly, txt, measure, pop, card, tag, band,
  sky, skyMix, sun, cloud, stars, mountain, sea, ground, field, house, palm, fire, person, danceLine, danceCircle, taiwan,
  fish, note, jar, betel, bagIcon, wave, feather, nightTint, check } = L;

const { createCanvas } = require('@napi-rs/canvas');
const CX = 575;            // 插圖的視覺中心（右邊留給重點卡）
const CARD = { x: 1150, y: 110, w: 720, h: 830 };
const NUMS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

// ---------------------------------------------------------------- 小工具
function wrap(ctx, s, size, maxW, bold = false) {
  const out = []; let cur = '';
  for (const ch of s) { if (cur && measure(ctx, cur + ch, size, bold) > maxW) { out.push(cur); cur = ch.trim() ? ch : ''; } else cur += ch; }
  if (cur) out.push(cur); return out;
}
function landscape(ctx, t, o = {}) {
  const { tone = 'day', seaOn = false, far = '#8DBAC2', mid = '#5E9A8E', near = '#3F7F63', grd = '#86BA62', sunX = 1000, sunY = 190, horizon = 640 } = o;
  sky(ctx, L.SKY[tone] || tone, horizon + 60);
  if (tone === 'night') { stars(ctx, t, 140, 9, horizon - 40); circle(ctx, sunX, sunY, 56, '#FFF6D8'); }
  else { sun(ctx, sunX, sunY, 54); cloud(ctx, 260 + t * 6, 170, 1.1, 0.85); cloud(ctx, 860 + t * 4, 120, 0.8, 0.6); }
  mountain(ctx, horizon - 40, 190, far, 1.7); mountain(ctx, horizon, 130, mid, 3.9);
  if (seaOn) sea(ctx, horizon, horizon + 120, t, '#63BBD2', '#2A8EB0', 0.55);
  ground(ctx, horizon + (seaOn ? 110 : 60), grd, 8, 3);
}
function beat(T, k = 1) { return Math.abs(Math.sin(Math.PI * T / L.BEAT * k)); }
function heart(ctx, x, y, s, col = C.red) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-40, -8, -18, -36, 0, -14); ctx.bezierCurveTo(18, -36, 40, -8, 0, 22); ctx.fill(); ctx.restore(); }
function orbs(ctx, t, n, dir, a, seed = 3, x0 = 120, x1 = 1060) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = lerp(x0, x1, r()), sp = 0.07 + r() * 0.05, ph = (t * sp + r()) % 1, y = dir > 0 ? lerp(60, 560, ph) : lerp(640, 40, ph), x = bx + Math.sin(t * 0.8 + i * 1.7) * 40;
    alpha(ctx, a * Math.sin(ph * Math.PI), () => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, 'rgba(255,240,190,0.9)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); ctx.restore(); circle(ctx, x, y, 7, '#FFFBE8'); });
  }
}
function paperBg(ctx, t, tone = C.cream) {
  ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = C.red; ctx.lineWidth = 3;
  const u = 150, off = (t * 6) % u;
  for (let y = -u; y < H + u; y += u) for (let x = -u; x < W + u; x += u) { const cx = x + off + ((y / u) % 2 ? u / 2 : 0); ctx.beginPath(); ctx.moveTo(cx, y - 46); ctx.lineTo(cx + 46, y); ctx.lineTo(cx, y + 46); ctx.lineTo(cx - 46, y); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
function shelter(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [-260, -90, 90, 260].forEach(dx => line(ctx, dx, 0, dx, -250, '#B88C4A', 16));
  poly(ctx, [[-320, -240], [320, -240], [270, -340], [-270, -340]], C.straw);
  for (let i = -5; i <= 5; i++) line(ctx, i * 54, -242, i * 46, -338, C.strawDark, 4);
  line(ctx, -322, -240, 322, -240, '#8A5A33', 12); band(ctx, -250, -236, 500, 20);
  ctx.restore();
}

// ---------------------------------------------------------------- 食物圖示
const FOOD = [
  (c, x, y, s, t) => { // 糯米糕
    for (let k = 0; k < 3; k++) { c.save(); c.translate(x - 50 + k * 50, y - (k % 2) * 8); c.rotate(-0.2 + k * 0.2); rr(c, -26, -40, 52, 80, 14); c.fillStyle = '#5E9C3F'; c.fill(); rr(c, -18, -28, 36, 56, 10); c.fillStyle = '#FFFDF4'; c.fill(); line(c, -26, 0, 26, 0, '#C9A26B', 4); c.restore(); }
  },
  (c, x, y, s, t) => { // 山野蔬菜
    ell(c, x, y + 26, 92, 26, '#D9CBB2'); ell(c, x, y + 20, 86, 22, '#FFFFFF');
    const r = rng(7); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28 + Math.sin(t * 1.5 + i) * 0.04, len = 60 + r() * 30, ex = x + Math.cos(a) * len, ey = y + 14 + Math.sin(a) * len; line(c, x, y + 14, ex, ey, '#4E8F4A', 4); c.save(); c.translate(ex, ey); c.rotate(a + Math.PI / 2); ell(c, 0, 0, 11, 22, i % 2 ? '#74B25C' : '#5FA24E'); c.restore(); }
  },
  (c, x, y, s, t) => { // 石頭火鍋
    c.fillStyle = '#9C6A3C'; c.beginPath(); c.ellipse(x, y - 6, 92, 70, 0, 0, Math.PI); c.fill(); ell(c, x, y - 6, 92, 24, '#7C5129'); ell(c, x, y - 6, 80, 18, '#E9F0E4');
    const r = rng(3); for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.25) % 1; alpha(c, (1 - ph) * 0.6, () => circle(c, x - 40 + i * 26, y - 20 - ph * 90, 12 + ph * 16, '#FFFFFF')); }
    const ph = (t * 0.5) % 1; circle(c, x + 30, lerp(y - 150, y - 12, E.in(clamp(ph * 1.4))), 18, '#6E6460'); circle(c, x + 30, lerp(y - 150, y - 12, E.in(clamp(ph * 1.4))), 12, '#E8743B');
    for (let i = 0; i < 6; i++) { const a = r() * 6; ell(c, x + Math.cos(a) * 50, y - 10 + Math.sin(a) * 8, 7, 4, '#B9E0A0'); }
  },
  (c, x, y, s, t) => { // 豬肉與山豬肉
    ell(c, x, y + 26, 92, 26, '#D9CBB2'); ell(c, x, y + 20, 86, 22, '#FFFFFF');
    for (let k = 0; k < 5; k++) { c.save(); c.translate(x - 64 + k * 32, y + 6 - (k % 2) * 8); c.rotate(-0.3); rr(c, -26, -14, 52, 28, 9); c.fillStyle = '#E9A0A0'; c.fill(); rr(c, -26, -14, 52, 8, 4); c.fillStyle = '#FBE9DC'; c.fill(); c.restore(); }
  },
  (c, x, y, s, t) => { // 魚
    ell(c, x, y + 26, 104, 28, '#D9CBB2'); ell(c, x, y + 20, 98, 24, '#FFFFFF'); fish(c, x, y + 6, 1.15, '#E7A54A');
  },
  (c, x, y, s, t) => { // 小米與米製品
    ell(c, x, y + 26, 92, 26, '#D9CBB2'); c.fillStyle = '#F0C455'; c.beginPath(); c.ellipse(x, y + 18, 80, 56, 0, Math.PI, 0); c.fill();
    const r = rng(9); for (let i = 0; i < 40; i++) circle(c, x - 70 + r() * 140, y + 16 - r() * 46, 3, '#D9A537');
    for (let k = 0; k < 3; k++) { c.save(); c.translate(x - 40 + k * 40, y - 40); c.rotate(-0.5 + k * 0.5); rr(c, -9, -50, 18, 54, 9); c.fillStyle = '#E0A93A'; c.fill(); c.restore(); }
  },
];
const FOOD_NAMES = ['糯米糕', '山野蔬菜', '石頭火鍋', '豬肉・山豬肉', '魚類料理', '小米・米製品'];

// ---------------------------------------------------------------- 插圖
const ART = {
  placeholder(ctx, t) { paperBg(ctx, t, '#EFE6D6'); },
  coast(ctx, t, T) {
    landscape(ctx, t, { tone: skyMix('dawn', 'day', 0.7), seaOn: true, sunX: 880, sunY: 260, horizon: 560 });
    house(ctx, 180, 790, 1.0); house(ctx, 430, 770, 0.8); palm(ctx, 620, 800, 0.9, t, 1); palm(ctx, 40, 820, 1.0, t, 2);
    field(ctx, 560, 1180, 860, 1085, t, 'rice', 11, 1.1); field(ctx, -40, 560, 900, 1085, t, 'rice', 12, 1.1);
  },
  circle(ctx, t, T) {
    landscape(ctx, t, { horizon: 520, sunX: 1000 });
    ell(ctx, CX, 760, 560, 190, '#D8C08A');
    danceCircle(ctx, CX, 740, 420, 16, T, { ky: 0.33, s: 0.95, rot: 0.05, sing: 1, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i, look: i % 5 === 2 ? 'taitung' : 'hualien' }) });
  },
  night(ctx, t, T) {
    landscape(ctx, t, { tone: 'night', horizon: 560, sunX: 1650, sunY: 180, far: '#142640', mid: '#0E1C30', grd: '#2E3A30' });
    ell(ctx, W / 2, 820, 760, 200, '#4A4236');
    danceCircle(ctx, W / 2, 800, 600, 20, T, { ky: 0.25, s: 0.9, rot: 0.05, sing: 1, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i }) });
    nightTint(ctx, 0.45, '#1A2A5C'); fire(ctx, W / 2, 810, 1.1, t);
  },
  fire(ctx, t, T) {
    landscape(ctx, t, { tone: 'night', horizon: 560, sunX: 980, sunY: 170, far: '#142640', mid: '#0E1C30', grd: '#2E3A30' });
    ell(ctx, CX, 800, 560, 170, '#4A4236');
    danceCircle(ctx, CX, 790, 420, 14, T, { ky: 0.26, s: 0.95, rot: 0.06, sing: 1, make: i => ({ g: 'm', skin: i }) });
    nightTint(ctx, 0.45, '#1A2A5C'); fire(ctx, CX, 800, 1.1, t); orbs(ctx, t, 10, 1, 0.9);
  },
  millet(ctx, t, T) {
    landscape(ctx, t, { horizon: 640 });
    field(ctx, -40, 1200, 800, 1090, t, 'millet', 8, 1.25);
    [[CX - 210, 'm'], [CX - 70, 'f'], [CX + 70, 'm'], [CX + 210, 'f']].forEach(([x, g], i) => person(ctx, x, 900, 1.0, { g, back: true, skin: i, armL: [-50, -200], armR: [50, -200] }));
    orbs(ctx, t, 10, 1, 0.8);
  },
  rice(ctx, t, T) {
    landscape(ctx, t, { horizon: 640, sunX: 900 });
    field(ctx, -40, 1200, 800, 1090, t, 'rice', 9, 1.25);
    const sw = Math.sin(t * 2.2);
    person(ctx, CX - 180, 900, 1.05, { crown: false, skin: 1, armL: [-30, -60 + sw * 10], armR: [40, -70 + sw * 10] });
    person(ctx, CX, 900, 1.05, { g: 'f', skin: 0, back: true, armL: [-50, -200], armR: [50, -200] });
    person(ctx, CX + 180, 900, 1.05, { crown: false, skin: 2, armL: [-30, -60 - sw * 10], armR: [40, -70 - sw * 10] });
  },
  names(ctx, t, T, info) {
    paperBg(ctx, t);
    const tribe = info && info.sc.id === 's1';
    const [a, b] = tribe ? [['Pangcah', '邦查', '自稱：人、同族的人'], ["'Amis", '阿美', '外界常用的稱呼']]
      : [['Ilisin', '伊利信', '遵守禁忌・祭祀'], ["Kiloma'an", '基魯馬安', '家族團聚']];
    L.termCard(ctx, CX - 470, 250, 440, 340, a[0], a[1], 1, { accent: C.red, romanSize: 88, zhSize: 46 });
    L.termCard(ctx, CX + 30, 250, 440, 340, b[0], b[1], 1, { accent: C.teal, romanSize: 80, zhSize: 46 });
    tag(ctx, a[2], CX - 250, 680, { size: 40, bg: C.red, padX: 26, padY: 14 });
    tag(ctx, b[2], CX + 250, 680, { size: 40, bg: C.teal, padX: 26, padY: 14 });
    txt(ctx, tribe ? '阿美族的名稱' : '「豐年祭」是外來的譯名', CX, 160, { size: 52, serif: true });
  },
  myth(ctx, t, T) {
    sky(ctx, skyMix('dawn', 'day', 0.25), 640);
    const lx = CX + 120, ly = 300;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, 380); g.addColorStop(0, 'rgba(255,240,190,0.95)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 400, ly - 400, 800, 800); ctx.restore();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.2; alpha(ctx, 0.35, () => line(ctx, lx + Math.cos(a) * 110, ly + Math.sin(a) * 110, lx + Math.cos(a) * 200, ly + Math.sin(a) * 200, '#FFF3C4', 8)); }
    sea(ctx, 600, 860, t, '#7FC3D6', '#2A8EB0', 0.6);
    ground(ctx, 860, '#E3CFA0', 10, 4);
    // 從光裡落下的小米種子
    const r = rng(12); for (let i = 0; i < 14; i++) { const ph = (t * 0.18 + r()) % 1, x = lerp(lx + (r() - 0.5) * 160, CX - 150 + (r() - 0.5) * 40, E.io(ph)), y = lerp(ly + 40, 740, ph); alpha(ctx, Math.sin(ph * Math.PI), () => ell(ctx, x, y, 8, 5, '#F2C14E', ph * 4)); }
    person(ctx, CX - 150, 900, 1.15, { skin: 1, crown: false, armL: [-24, -120], armR: [24, -120] });
    person(ctx, CX - 330, 910, 0.95, { g: 'f', skin: 0, crown: false });
    ell(ctx, CX - 150, 900 - 122 * 1.15, 22, 9, '#F2C14E');
  },
  train(ctx, t, T) {
    landscape(ctx, t, { horizon: 560, seaOn: true, sunX: 960 });
    ctx.fillStyle = '#8A7A66'; ctx.fillRect(0, 838, W, 16);
    for (let i = 0; i < 32; i++) { const x = ((i * 70 - t * 520) % (W + 140) + W + 140) % (W + 140) - 70; ctx.fillStyle = '#6B4226'; ctx.fillRect(x, 846, 16, 22); }
    const tx = 980 + Math.sin(t * 30) * 1.2;
    ctx.save(); ctx.translate(tx, 840); ctx.scale(1.2, 1.2);
    for (let i = 0; i < 4; i++) { const cx = -i * 330; rr(ctx, cx - 300, -120, 310, 110, i === 0 ? 46 : 16); ctx.fillStyle = '#F4F1EA'; ctx.fill(); ctx.fillStyle = C.red; ctx.fillRect(cx - 300, -46, 310, 16); ctx.fillStyle = C.gold; ctx.fillRect(cx - 300, -30, 310, 6); ctx.fillStyle = '#2E4A66'; for (let k = 0; k < 4; k++) { rr(ctx, cx - 280 + k * 62, -100, 46, 40, 8); ctx.fill(); } circle(ctx, cx - 240, -6, 14, '#3A3230'); circle(ctx, cx - 60, -6, 14, '#3A3230'); }
    ctx.restore();
    for (let i = 0; i < 4; i++) { const x = ((i * 520 - t * 760) % (W + 600) + W + 600) % (W + 600) - 300; palm(ctx, x, 1010, 1.2, t, i); }
    field(ctx, -40, W + 40, 960, 1090, t, 'rice', 6, 1.2);
  },
  cycle(ctx, t) {
    paperBg(ctx, t);
    const cx = CX, cy = 520, R = 280;
    ctx.strokeStyle = '#E3D2AE'; ctx.lineWidth = 36; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    const ph = (t * 0.12) % 1; ctx.strokeStyle = C.red; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ph); ctx.stroke();
    const st = [['播種祭', C.green], ['除草祭', C.teal], ['收割嚐新祭', C.orange], ['豐年祭', C.red]];
    st.forEach(([s, col], i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = ph >= i / 4;
      circle(ctx, x, y, i === 3 ? 92 : 78, on ? col : '#CFC3AE'); circle(ctx, x, y, i === 3 ? 78 : 66, null); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.stroke();
      txt(ctx, s, x, y + 2, { size: s.length > 3 ? 30 : 38, color: C.white });
    });
    txt(ctx, '一整年的', cx, cy - 34, { size: 44, color: C.grey, bold: false }); txt(ctx, '農耕曆法', cx, cy + 30, { size: 60, serif: true });
  },
  ladder(ctx, t, T, info) {
    paperBg(ctx, t, '#F4E8D2');
    const levels = [{ y: 900, x: 60, name: '年幼階級', s: 0.72, crown: false }, { y: 740, x: 400, name: '青年階級', s: 0.9 }, { y: 580, x: 740, name: '年長階級', s: 0.95, elder: true }];
    const hi = info.sc.id === 's7' && info.p >= 1 ? 3 - info.p : -1;
    levels.forEach((lv, i) => {
      ctx.fillStyle = ['#E6D3AC', '#D7BC8A', '#C6A56D'][i]; ctx.fillRect(lv.x, lv.y, 1200, H - lv.y); band(ctx, lv.x, lv.y, i === 2 ? 1200 : 340, 18);
      const on = hi === i, dim = hi >= 0 && !on;
      alpha(ctx, dim ? 0.45 : 1, () => {
        for (let k = 0; k < 3; k++) person(ctx, lv.x + 80 + k * 95, lv.y, lv.s, { look: lv.elder ? 'elder' : 'hualien', hair: lv.elder ? '#B8B0A8' : '#1E1917', skin: i + k, crown: lv.crown !== false, bob: on ? beat(T) * 6 : 0, step: on ? Math.sin(Math.PI * T / L.BEAT + k) : 0 });
        tag(ctx, lv.name, lv.x + 175, lv.y - 250 * lv.s - 40, { size: 36, bg: on ? C.red : C.black, padX: 24, padY: 10 });
      });
    });
    for (let i = 0; i < 2; i++) { const a = levels[i], b = levels[i + 1]; alpha(ctx, 0.85, () => { ctx.strokeStyle = C.orange; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x + 330, a.y - 220); ctx.quadraticCurveTo(a.x + 380, b.y - 300, b.x + 20, b.y - 250); ctx.stroke(); poly(ctx, [[b.x + 36, b.y - 250], [b.x + 8, b.y - 266], [b.x + 10, b.y - 232]], C.orange); }); }
    txt(ctx, '隨著年齡增長，逐步晉升', 340, 170, { size: 46, serif: true, align: 'left', color: C.ink });
  },
  map(ctx, t, T, info) {
    paperBg(ctx, t);
    rr(ctx, 220, 90, 620, 900, 40); ctx.fillStyle = '#CFE6EA'; ctx.fill();
    const P = taiwan(ctx, 300, 130, 236, { amis: 0.85 });
    txt(ctx, '太平洋', 760, 560, { size: 30, color: '#5C97A6', bold: false });
    const r = rng(77);
    for (let i = 0; i < 14; i++) { const p = i / 13, [x, y] = P(lerp(121.12, 121.58, p) + (i % 2 ? 0.06 : -0.04), lerp(22.72, 24.02, p)), ph = ((t * 0.35 - p * 0.8) % 1 + 1) % 1; circle(ctx, x, y, 7, C.red); alpha(ctx, 1 - ph, () => { ctx.beginPath(); ctx.arc(x, y, 8 + ph * 40, 0, Math.PI * 2); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.stroke(); }); }
    const [hx, hy] = P(121.6, 23.98), [tx, ty] = P(121.14, 22.76);
    if (info && info.sc.id === 's1') {
      // 第一段：分布地區
      const [px, py] = P(120.78, 22.05);
      [[121.52, 25.04], [121.3, 24.96], [120.31, 22.63], [120.68, 24.15]].forEach(([lo, la]) => { const [x, y] = P(lo, la); circle(ctx, x, y, 12, C.grey); circle(ctx, x, y, 6, C.white); });
      const [ox, oy] = P(121.3, 24.96);
      tag(ctx, '花蓮', hx + 110, hy - 10, { size: 40, bg: C.black, padX: 24, padY: 12 });
      tag(ctx, '臺東', tx + 130, ty + 10, { size: 40, bg: C.red, padX: 24, padY: 12 });
      tag(ctx, '屏東', px + 120, py + 10, { size: 36, bg: C.orange, padX: 22, padY: 10 });
      tag(ctx, '其他縣市', ox - 40, oy - 70, { size: 34, bg: C.grey, padX: 20, padY: 10 });
    } else {
      tag(ctx, '花蓮｜8 月', hx + 150, hy - 10, { size: 40, bg: C.black, padX: 24, padY: 12 });
      tag(ctx, '臺東｜7 月', tx + 170, ty + 10, { size: 40, bg: C.red, padX: 24, padY: 12 });
    }
  },
  plaza(ctx, t, T) {
    landscape(ctx, t, { horizon: 600 });
    ground(ctx, 740, '#D8C08A', 6, 7);
    house(ctx, 130, 760, 1.0); palm(ctx, 1080, 790, 1.0, t, 3);
    shelter(ctx, CX, 760, 1.0);
    [-160, 0, 160].forEach((dx, i) => person(ctx, CX + dx, 760, 0.85, { look: 'elder', hair: '#B8B0A8', sit: true, skin: i }));
    for (let i = 0; i < 7; i++) person(ctx, 160 + i * 140, 960, 1.0, { skin: i, g: i % 2 ? 'f' : 'm', back: true });
    tag(ctx, '祭典廣場・集會所', CX, 300, { size: 46, bg: C.black, padX: 30, padY: 14 });
  },
  days(ctx, t) {
    paperBg(ctx, t);
    txt(ctx, '依部落傳統而定', CX, 260, { size: 56, serif: true });
    const n = 1 + Math.floor((t * 1.2) % 7);
    for (let i = 0; i < 7; i++) { const x = CX - 420 + i * 120, on = i < n; rr(ctx, x, 420, 104, 140, 20); ctx.fillStyle = on ? C.red : '#E3D2AE'; ctx.fill(); ctx.fillStyle = on ? C.deepRed : '#CFC3AE'; rr(ctx, x, 420, 104, 34, 12); ctx.fill(); txt(ctx, String(i + 1), x + 52, 506, { size: 58, color: on ? C.white : C.grey }); }
    txt(ctx, '通常 1 ～ 7 天', CX, 700, { size: 80, color: C.red, serif: true });
  },
  elders(ctx, t, T) {
    paperBg(ctx, t, '#F1E2C6'); ell(ctx, CX, 880, 520, 70, '#E3D2AE');
    person(ctx, CX - 300, 880, 1.5, { look: 'elder', hair: '#B8B0A8', skin: 1, sit: true, sing: Math.abs(Math.sin(t * 3)) * 0.9, armR: [70, -130 + Math.sin(t * 2) * 10] });
    [[CX + 20, 0, 'm'], [CX + 200, 2, 'f'], [CX + 380, 1, 'm']].forEach(([x, sk, g]) => person(ctx, x, 900, 1.15, { g, skin: sk, sit: true, flip: -1, crown: false, sing: Math.abs(Math.sin(t * 3 + 1.2)) * 0.5 }));
    for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + i * 0.2) % 1; alpha(ctx, Math.sin(ph * Math.PI), () => note(ctx, CX - 200 + ph * 560, 560 - Math.sin(ph * Math.PI) * 120 + (i % 2) * 40, 1.3, i % 2 ? C.red : C.ink, Math.sin(t + i) * 0.3)); }
    [['歌謠', C.red], ['舞蹈', C.teal], ['服飾', C.orange], ['祭儀', C.black]].forEach(([s, col], i) => tag(ctx, s, CX - 330 + i * 220, 260, { size: 46, bg: col, padX: 32, padY: 14 }));
  },
  village(ctx, t, T) {
    landscape(ctx, t, { horizon: 600 }); ground(ctx, 760, '#D8C08A', 6, 7);
    house(ctx, 120, 780, 1.0); palm(ctx, 1100, 800, 1.0, t, 3);
    shelter(ctx, CX + 60, 860, 0.9);
    const st = Math.sin(t * 8);
    line(ctx, 760, 730, 1060, 718, '#B88C4A', 14);
    person(ctx, 820, 870, 0.95, { crown: false, skin: 1, armR: [30, -150], step: st, bob: Math.abs(st) * 3 });
    person(ctx, 1000, 874, 0.95, { crown: false, skin: 2, armL: [-30, -150], step: -st, bob: Math.abs(st) * 3 });
    const sw = Math.sin(t * 3.2);
    person(ctx, 300, 920, 1.0, { crown: false, skin: 0, armL: [-16 + sw * 16, -70], armR: [26 + sw * 16, -96] });
    line(ctx, 300 + 26 + sw * 16, 920 - 110, 250 + sw * 34, 916, '#8A5A33', 7);
    jar(ctx, 470, 930, 0.9); jar(ctx, 560, 934, 0.7, '#7C4A28');
  },
  training(ctx, t, T) {
    landscape(ctx, t, { horizon: 600 }); ground(ctx, 760, '#C9B27E', 6, 7);
    person(ctx, 160, 930, 1.15, { look: 'elder', hair: '#B8B0A8', skin: 1, armR: [70, -170 + Math.sin(t * 4) * 20] });
    for (let i = 0; i < 6; i++) { const ph = t * 9 + i * 1.3, x = 340 + i * 140 + Math.sin(t * 1.2) * 20; person(ctx, x, 940 - (i % 2) * 14, 0.92, { crown: i > 2, skin: i, step: Math.sin(ph), bob: Math.abs(Math.sin(ph)) * 8, armL: [-40 - Math.sin(ph) * 20, -100], armR: [40 + Math.sin(ph) * 20, -100] }); }
    tag(ctx, '服務・紀律・合作', CX, 300, { size: 48, bg: C.black, padX: 30, padY: 14 });
  },
  feast(ctx, t, T, info) {
    paperBg(ctx, t, '#F1E2C6');
    ctx.fillStyle = '#9A6A3C'; rr(ctx, 60, 860, 1040, 50, 16); ctx.fill(); ctx.fillStyle = '#7C5129'; ctx.fillRect(140, 910, 36, 170); ctx.fillRect(990, 910, 36, 170);
    const hi = info.sc.id === 's8' ? info.p : -1;
    FOOD.forEach((f, i) => {
      const x = 230 + (i % 3) * 350, y = i < 3 ? 400 : 760, on = hi === i || hi === 6, dim = hi >= 0 && hi < 6 && !on;
      alpha(ctx, dim ? 0.35 : 1, () => {
        if (on) { ctx.save(); ctx.globalAlpha *= 0.35; circle(ctx, x, y - 20, 150, C.gold); ctx.restore(); }
        ctx.save(); const k = on && hi !== 6 ? 1.15 : 1; ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); f(ctx, x, y, 1, t); ctx.restore();
        txt(ctx, FOOD_NAMES[i], x, y + 90, { size: 36, color: on ? C.red : C.ink });
      });
    });
  },
  bigmeal(ctx, t, T) {
    landscape(ctx, t, { horizon: 560, sunX: 980 }); ground(ctx, 700, '#C9B27E', 6, 7);
    ctx.fillStyle = '#D9B25F'; rr(ctx, CX - 380, 780, 760, 150, 40); ctx.fill(); band(ctx, CX - 380, 780, 760, 16);
    FOOD.forEach((f, i) => { const x = CX - 300 + i * 120; ctx.save(); ctx.translate(x, 850); ctx.scale(0.55, 0.55); f(ctx, 0, 0, 1, t); ctx.restore(); });
    const seat = [[CX - 470, 900, 1], [CX - 300, 720, 1], [CX - 100, 700, 1], [CX + 100, 700, -1], [CX + 300, 720, -1], [CX + 470, 900, -1]];
    seat.forEach(([x, y, fl], i) => person(ctx, x, y, 0.95, { sit: true, skin: i, g: i % 2 ? 'f' : 'm', look: i === 2 ? 'elder' : 'hualien', hair: i === 2 ? '#B8B0A8' : '#1E1917', flip: fl, armR: [44, -110 + Math.sin(t * 3 + i) * 12] }));
    for (let i = 0; i < 3; i++) { const ph = (t * 0.4 + i * 0.33) % 1; alpha(ctx, Math.sin(ph * Math.PI), () => heart(ctx, CX - 200 + i * 200, 620 - ph * 120, 0.9)); }
  },
  farewell(ctx, t, T) {
    landscape(ctx, t, { tone: 'dusk', horizon: 640, sunX: CX, sunY: 600, far: '#5B4A78', mid: '#3F3D69', grd: '#4E5A44' });
    const list = []; for (let i = 0; i < 9; i++) list.push({ x: 110 + i * 120, y: 920 - Math.sin(i / 8 * Math.PI) * 40, s: 1.0, g: 'f', skin: i });
    danceLine(ctx, list, T, { sing: 1 }); orbs(ctx, t, 14, -1, 1, 8);
  },
  city(ctx, t, T) {
    sky(ctx, ['#9FC4DA', '#C4DCE8', '#E4EEF0', '#F0F1EA'], 800);
    const r = rng(42);
    for (let layer = 0; layer < 2; layer++) { let x = -40; while (x < W + 40) { const w = 110 + r() * 130, h = (layer ? 220 : 340) + r() * (layer ? 260 : 300); ctx.fillStyle = layer ? '#7F93A6' : '#A9B8C6'; ctx.fillRect(x, 830 - h, w, h + 4); ctx.fillStyle = layer ? '#DCE8F0' : '#C4D2DE'; for (let wy = 830 - h + 26; wy < 800; wy += 46) for (let wx = x + 18; wx < x + w - 26; wx += 38) if (r() > 0.25) ctx.fillRect(wx, wy, 18, 24); x += w + 10 + r() * 30; } }
    ctx.fillStyle = '#8D959C'; ctx.fillRect(0, 830, W, 250); ctx.fillStyle = '#B8BEC2'; ctx.fillRect(0, 830, W, 26);
    const st = Math.sin(t * 8);
    [[260, 0, '#4A90A8', 'm'], [560, 1, '#E8743B', 'f'], [860, 2, '#6B8E5A', 'm']].forEach(([x, sk, sh, g], i) => person(ctx, x + (i % 2 ? -1 : 1) * ((t * 24) % 120), 950, 1.05, { look: 'modern', g, shirt: sh, skin: sk, flip: i % 2 ? -1 : 1, step: st * (i % 2 ? -1 : 1), bob: Math.abs(st) * 3, pants: i % 2 ? '#4A4A5A' : '#3B5B8C' }));
  },
  tourism(ctx, t, T) {
    landscape(ctx, t, { horizon: 520 }); ground(ctx, 640, '#C9B27E', 6, 7);
    const list = []; for (let i = 0; i < 8; i++) list.push({ x: 140 + i * 130, y: 780, s: 0.95, g: i % 2 ? 'f' : 'm', skin: i });
    danceLine(ctx, list, T, { sing: 1 });
    for (let i = 0; i < 7; i++) { const x = 120 + i * 160, fl = (t * 1.3 + i * 0.37) % 1 < 0.06; person(ctx, x, 1100, 1.25, { look: 'modern', back: true, shirt: ['#4A90A8', '#E8743B', '#6B8E5A', '#B8607A'][i % 4], skin: i, armL: [-20, -190], armR: [20, -190], noShadow: true }); rr(ctx, x - 26, 1100 - 1.25 * 232, 52, 34, 6); ctx.fillStyle = '#2A2326'; ctx.fill(); if (fl) alpha(ctx, 0.9, () => circle(ctx, x, 1100 - 1.25 * 215, 46, '#FFFFFF')); }
  },
  media(ctx, t, T) {
    paperBg(ctx, t, '#E9EEF2');
    const px = CX - 230, py = 120, pw = 460, ph = 820;
    rr(ctx, px, py, pw, ph, 56); ctx.fillStyle = '#1E1A1A'; ctx.fill();
    ctx.save(); rr(ctx, px + 20, py + 60, pw - 40, ph - 120, 24); ctx.clip();
    ctx.translate(px + 20, py + 60); ctx.scale((pw - 40) / 1150, (pw - 40) / 1150); ctx.translate(0, 300);
    ART.circle(ctx, t, T);
    ctx.restore();
    tag(ctx, '● LIVE', px + 90, py + 100, { size: 28, bg: C.red, padX: 16, padY: 8 });
    for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i / 6) % 1; alpha(ctx, Math.sin(q * Math.PI), () => heart(ctx, px + pw - 50 + Math.sin(q * 6 + i) * 20, py + ph - 140 - q * 420, 0.9, i % 2 ? C.pink : C.red)); }
    [['分享', -360, 360], ['留言', 380, 520], ['直播', -380, 700]].forEach(([s, dx, y]) => tag(ctx, s, CX + dx, y, { size: 40, bg: C.teal, padX: 26, padY: 12 }));
  },
  school(ctx, t, T) {
    paperBg(ctx, t, '#EDE3CF');
    rr(ctx, CX - 430, 160, 860, 380, 18); ctx.fillStyle = '#2F5D4A'; ctx.fill(); ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 16; ctx.stroke();
    txt(ctx, 'Nga\'ay ho!', CX - 170, 280, { size: 60, color: '#F4F1EA', serif: true }); txt(ctx, '你好', CX - 170, 360, { size: 46, color: '#F4F1EA' });
    txt(ctx, 'Aray', CX + 220, 280, { size: 60, color: '#F4F1EA', serif: true }); txt(ctx, '謝謝', CX + 220, 360, { size: 46, color: '#F4F1EA' });
    txt(ctx, '族語教學', CX, 470, { size: 40, color: '#F2D27A' });
    person(ctx, CX - 330, 900, 1.2, { look: 'elder', hair: '#B8B0A8', g: 'f', skin: 1, armR: [70, -200] });
    [[CX - 80, 0], [CX + 100, 2], [CX + 280, 1]].forEach(([x, sk], i) => person(ctx, x, 940, 0.9, { look: 'modern', back: true, shirt: ['#4A90A8', '#E8743B', '#6B8E5A'][i], skin: sk, armR: i === 1 ? [40, -200 + Math.sin(t * 3) * 10] : undefined }));
  },
  generations(ctx, t, T) {
    landscape(ctx, t, { tone: 'dusk', horizon: 640, sunX: 900, sunY: 600, far: '#5B4A78', mid: '#3F3D69', grd: '#4E5A44' });
    const gen = [{ x: 90, s: 1.2, sil: 'rgba(255,225,150,0.5)' }, { x: 240, s: 1.2, sil: 'rgba(255,225,150,0.62)', g: 'f' }, { x: 400, s: 1.15, look: 'elder', hair: '#B8B0A8' }, { x: 550, s: 1.15, look: 'elder', hair: '#B8B0A8', g: 'f', skin: 1 }, { x: 710, s: 1.1, skin: 2 }, { x: 860, s: 1.1, g: 'f' }, { x: 990, s: 0.85, skin: 1 }, { x: 1090, s: 0.62, g: 'f', skin: 2 }].map(g => ({ ...g, y: 930, noShadow: !!g.sil }));
    danceLine(ctx, gen, T, { amp: 0.7 });
    ['祖先', '長者', '成人', '孩子'].forEach((s, i) => tag(ctx, s, [165, 475, 785, 1040][i], 600 + (i === 3 ? 90 : 0), { size: 38, bg: 'rgba(20,16,14,0.6)', padX: 24, padY: 10 }));
  },
  attire(ctx, t, T) {
    paperBg(ctx, t, '#F4E8D2'); ell(ctx, CX, 912, 520, 60, '#E3D2AE');
    const sw = Math.sin(t * 1.4) * 0.6;
    person(ctx, CX - 330, 900, 1.9, { look: 'hualien', skin: 1, bag: true, sway: sw });
    person(ctx, CX - 110, 900, 1.9, { g: 'f', look: 'hualien', skin: 0, sway: sw });
    person(ctx, CX + 110, 900, 1.9, { look: 'taitung', skin: 2, sway: sw });
    person(ctx, CX + 330, 900, 1.9, { g: 'f', look: 'taitung', skin: 1, sway: sw });
    for (let i = 0; i < 3; i++) { const ph = (t * 0.3 + i * 0.33) % 1; alpha(ctx, Math.sin(ph * Math.PI), () => note(ctx, CX - 300 + i * 300, 300 - ph * 120, 1.3, C.red)); }
  },
  population(ctx, t, T) {
    paperBg(ctx, t);
    txt(ctx, '臺灣人口最多的原住民族', CX, 190, { size: 52, serif: true });
    txt(ctx, '約', CX - 330, 380, { size: 70 }); txt(ctx, '23', CX - 110, 350, { size: 230, color: C.red, serif: true }); txt(ctx, '萬多人', CX + 230, 380, { size: 74 });
    for (let i = 0; i < 9; i++) { const on = i < 3; person(ctx, CX - 400 + i * 100, 790, 0.62, { look: on ? 'hualien' : 'modern', shirt: '#CDBFA8', pants: '#B5A791', hair: on ? '#1E1917' : '#A89A86', skin: on ? i : 2, crown: on, g: i % 2 ? 'f' : 'm', noShadow: true, bob: on ? beat(T) * 4 : 0 }); }
    alpha(ctx, 0.9, () => { ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); rr(ctx, CX - 450, 600, 300, 220, 24); ctx.stroke(); ctx.setLineDash([]); });
    txt(ctx, '占原住民族人口三分之一以上', CX, 900, { size: 44, color: C.red });
  },
  language(ctx, t, T) {
    paperBg(ctx, t);
    const bub = (x, y, w, s, sub, col, ph) => { const k = 1 + 0.03 * Math.sin(t * 2 + ph); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rr(ctx, -w / 2, -70, w, 140, 40); ctx.fillStyle = col; ctx.fill(); poly(ctx, [[-30, 66], [10, 66], [-40, 110]], col); txt(ctx, s, 0, -14, { size: 58, color: C.white, serif: true }); txt(ctx, sub, 0, 42, { size: 32, color: C.cream }); ctx.restore(); };
    bub(CX - 230, 250, 400, "Nga'ay ho", '你好', C.teal, 0); bub(CX + 250, 330, 320, 'Aray', '謝謝', C.red, 1.5); bub(CX - 120, 470, 380, 'Pangcah', '人、同族的人', C.orange, 3);
    person(ctx, CX - 260, 920, 1.15, { look: 'elder', hair: '#B8B0A8', skin: 1, sing: Math.abs(Math.sin(t * 3)) * 0.8 });
    person(ctx, CX + 20, 930, 1.0, { g: 'f', skin: 0, crown: false, sing: Math.abs(Math.sin(t * 3 + 1.5)) * 0.6, flip: -1 });
    tag(ctx, '南島語系', CX + 300, 760, { size: 50, bg: C.black, padX: 34, padY: 16 });
  },
  family(ctx, t, T) {
    landscape(ctx, t, { horizon: 600 }); ground(ctx, 760, '#D8C08A', 6, 7);
    house(ctx, CX - 200, 820, 1.6); palm(ctx, 1050, 820, 1.0, t, 3);
    const wv = Math.sin(t * 2) * 10;
    person(ctx, CX + 80, 940, 1.25, { g: 'f', look: 'elder', hair: '#B8B0A8', skin: 1, armR: [60, -150 + wv] });
    person(ctx, CX + 250, 950, 1.15, { g: 'f', skin: 0 });
    person(ctx, CX + 390, 960, 0.8, { skin: 2, crown: false }); person(ctx, CX - 50, 970, 0.75, { g: 'f', skin: 1, crown: false });
    tag(ctx, '母系親屬制度', CX + 160, 520, { size: 48, bg: C.red, padX: 30, padY: 14 });
  },
  callresponse(ctx, t, T) {
    landscape(ctx, t, { horizon: 560 }); ell(ctx, CX, 860, 560, 130, '#D8C08A');
    const cyc = (t % 3) / 3, lead = cyc < 0.45, pulse = lead ? cyc / 0.45 : (cyc - 0.5) / 0.5;
    person(ctx, 200, 940, 1.35, { look: 'elder', hair: '#8A8580', skin: 1, sing: lead ? 1 : 0, armR: [50, -150], bag: true });
    const list = []; for (let i = 0; i < 6; i++) list.push({ x: 450 + i * 120, y: 880 - Math.sin(i / 5 * Math.PI) * 40, s: 0.95, g: i % 2 ? 'f' : 'm', skin: i, sing: !lead && pulse > 0 ? 1 : 0 });
    danceLine(ctx, list, T, { amp: 0.6 });
    if (lead) for (let i = 0; i < 3; i++) wave(ctx, 240, 680, 60 + i * 50 + pulse * 40, -0.9, 0.6, C.gold, 10, (1 - pulse) * 0.95);
    else if (pulse > 0) for (let i = 0; i < 3; i++) wave(ctx, 750, 640, 260 + i * 60 + pulse * 60, Math.PI * 1.15, Math.PI * 1.85, '#FF8A70', 10, (1 - pulse) * 0.9);
    tag(ctx, '領唱', 200, 560, { size: 48, bg: lead ? C.gold : 'rgba(0,0,0,0.45)', fg: lead ? C.black : C.white, padX: 32, padY: 14 });
    tag(ctx, '答唱', 760, 450, { size: 48, bg: !lead ? C.red : 'rgba(0,0,0,0.45)', padX: 32, padY: 14 });
  },
  nature(ctx, t, T) {
    landscape(ctx, t, { horizon: 560, seaOn: true, sunX: 880, sunY: 230 });
    field(ctx, -40, 1200, 860, 1090, t, 'rice', 9, 1.2);
    [[CX - 160, 'm'], [CX, 'f'], [CX + 160, 'm']].forEach(([x, g], i) => person(ctx, x, 900, 1.1, { g, back: true, skin: i, armL: [-50, -200], armR: [50, -200] }));
  },
};

// ---------------------------------------------------------------- 版面
function lineIndex(sc, t) { let k = 0; for (let i = 0; i < sc.lines.length; i++) if (t >= sc.lines[i].start - 0.35) k = i; return k; }
function artOf(sc, i) { return (sc.lines[i] && sc.lines[i].art) || sc.art || 'coast'; }
function pOf(sc, i) { let p = -1; for (let k = 0; k <= i; k++) if (sc.lines[k].p !== undefined) p = sc.lines[k].p; return p; }

function drawArt(ctx, t, S, sc) {
  if (!sc.lines.length) { ctx.save(); (ART[sc.art] || ART.coast)(ctx, t, S.T, { sc, i: 0, p: -1 }); ctx.restore(); return { sc, i: 0, p: -1 }; }
  const i = lineIndex(sc, t), key = artOf(sc, i), prev = i > 0 ? artOf(sc, i - 1) : key;
  const info = { sc, i, p: pOf(sc, i) };
  const since = t - (sc.lines[i].start - 0.35);
  const fn = k => ART[k] || ART.coast;
  if (key !== prev && since < 0.7) {
    ctx.save(); fn(prev)(ctx, t, S.T, { ...info, p: pOf(sc, i - 1) }); ctx.restore();
    S.layer(E.io(clamp(since / 0.7)), c => fn(key)(c, t, S.T, info));
  } else { ctx.save(); fn(key)(ctx, t, S.T, info); ctx.restore(); }
  return info;
}

function pointCard(ctx, t, sc, info) {
  const a = E.out(prog(t, 2.3, 0.6)) * (1 - prog(t, sc.dur - 0.7, 0.4));
  if (a <= 0) return;
  const { x, y, w, h } = CARD, slide = (1 - E.out(prog(t, 2.3, 0.7))) * 80;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(slide, 0);
  card(ctx, x, y, w, h, { r: 30, fill: 'rgba(252,246,234,0.96)' });
  ctx.save(); rr(ctx, x, y, w, h, 30); ctx.clip(); band(ctx, x, y, w, 18, { shift: t * 20 }); ctx.restore();
  // 標頭
  tag(ctx, `第${sc.num}段`, x + 98, y + 76, { size: 34, bg: C.red, padX: 22, padY: 10 });
  if (sc.by) txt(ctx, `報告：${sc.by}`, x + w - 40, y + 78, { size: 32, color: C.grey, align: 'right' });
  const tl = wrap(ctx, sc.title, 52, w - 80, true);
  tl.forEach((s, k) => txt(ctx, s, x + 40, y + 150 + k * 62, { size: 52, serif: true, align: 'left', base: 'middle' }));
  let cy = y + 150 + tl.length * 62 + 8;
  line(ctx, x + 40, cy, x + w - 40, cy, '#E3D2AE', 3); cy += 22;
  // 重點清單
  const pts = sc.points || [], n = pts.length, p = info.p;
  let [rowH, tSize, dSize] = n <= 3 ? [100, 46, 36] : n <= 4 ? [88, 42, 34] : n <= 6 ? [72, 38, 31] : [64, 35, 29];
  // 依可用高度自動縮小，避免壓到底部的資料來源
  const room = y + h - (sc.source ? 64 : 24) - cy;
  for (let k = 0; k < 12; k++) {
    const dl = p >= 0 && pts[p] ? wrap(ctx, pts[p].d, dSize, w - 150).length : 0;
    if (n * (rowH + 8) + (p >= 0 ? dl * (dSize + 12) + 14 : 0) <= room) break;
    rowH -= 4; tSize = Math.max(30, tSize - 1); dSize = Math.max(26, dSize - 1);
  }
  pts.forEach((pt, k) => {
    const on = k === p, done = k < p, future = k > p;
    const det = on ? wrap(ctx, pt.d, dSize, w - 150) : [];
    const hh = rowH + (on ? det.length * (dSize + 12) + 14 : 0);
    const ap = on ? prog(t, sc.lines[info.i].start - 0.3, 0.4) : 1;
    alpha(ctx, future ? (p < 0 ? 0.75 : 0.32) : done ? 0.62 : 1, () => {
      if (on) { rr(ctx, x + 24, cy - 6, w - 48, hh, 18); ctx.fillStyle = mix('#FCF6EA', '#F7DFA0', ap); ctx.fill(); ctx.fillStyle = C.gold; rr(ctx, x + 24, cy - 6, 10, hh, 5); ctx.fill(); }
      circle(ctx, x + 72, cy + rowH / 2 - 6, 24, on ? C.red : done ? C.ink : '#B9AE9C');
      if (done) check(ctx, x + 72, cy + rowH / 2 - 6, 0.6, C.white); else txt(ctx, String(k + 1), x + 72, cy + rowH / 2 - 5, { size: 26, color: C.white });
      txt(ctx, pt.t, x + 112, cy + rowH / 2 - 5, { size: tSize, align: 'left', color: on ? C.deepRed : C.ink });
      det.forEach((s, j) => txt(ctx, s, x + 112, cy + rowH - 4 + j * (dSize + 12), { size: dSize, align: 'left', bold: false, color: C.ink, a: ap }));
    });
    cy += hh + 8;
  });
  if (sc.source) txt(ctx, sc.source, x + 40, y + h - 34, { size: 24, color: C.grey, bold: false, align: 'left' });
  ctx.restore();
}

function sectionCard(ctx, t, sc) {
  // 段落開頭：段落編號、標題與報告人
  const a = win(t, 0.25, 2.45, 0.35);
  if (a <= 0) return;
  alpha(ctx, a * 0.82, () => { ctx.fillStyle = C.black; ctx.fillRect(0, 0, W, H); });
  alpha(ctx, a, () => { band(ctx, 0, 330, W, 22, { shift: t * 40 }); band(ctx, 0, 728, W, 22, { shift: -t * 40 }); });
  const up = (1 - E.out(prog(t, 0.25, 0.6))) * 30;
  txt(ctx, `第${sc.num}段`, W / 2, 440 + up, { size: 64, color: C.gold, a, ls: 12 });
  txt(ctx, sc.placeholder ? '內容待補' : sc.title, W / 2, 560 + up, { size: 100, color: C.white, serif: true, a });
  if (sc.by) txt(ctx, `報告：${sc.by}`, W / 2, 668 + up, { size: 44, color: C.cream, a: a * prog(t, 0.7, 0.4) });
}

function placeholder(ctx, t, sc) {
  const a = prog(t, 2.3, 0.5);
  alpha(ctx, a, () => {
    rr(ctx, 360, 230, 1200, 560, 40); ctx.strokeStyle = C.grey; ctx.lineWidth = 6; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 30; ctx.stroke(); ctx.setLineDash([]);
    tag(ctx, `第${sc.num}段`, W / 2, 360, { size: 46, bg: C.red, padX: 30, padY: 12 });
    txt(ctx, '待補', W / 2, 500, { size: 150, serif: true, color: C.grey });
    txt(ctx, '資料整理中，之後補上', W / 2, 650, { size: 46, color: C.grey, bold: false });
  });
}

// 開場與結尾
function hero(ctx, t, S, sc, meta, all) {
  const i = lineIndex(sc, t);
  if (sc.id === 'open' && !sc.lines.length) {
    // 沒有旁白的封面
    const ta = win(t, 0.5, sc.dur + 5, 0.6), up = (1 - E.out(prog(t, 0.5, 1.0))) * 40;
    alpha(ctx, ta * 0.45, () => { ctx.fillStyle = '#1A1024'; ctx.fillRect(0, 0, W, H); });
    tag(ctx, '分組報告', W / 2, 300 + up, { size: 40, bg: C.gold, fg: C.black, padX: 30, padY: 12, a: ta });
    alpha(ctx, ta, () => band(ctx, W / 2 - 330, 384 + up, 660, 20, { shift: t * 30 }));
    txt(ctx, meta.title, W / 2, 500 + up, { size: 170, color: C.white, serif: true, a: ta, stroke: 'rgba(60,10,10,0.55)', sw: 14 });
    alpha(ctx, ta, () => band(ctx, W / 2 - 330, 610 + up, 660, 20, { shift: -t * 30 }));
    txt(ctx, meta.subtitle, W / 2, 690 + up, { size: 52, color: C.cream, a: ta, serif: true });
    return;
  }
  if (sc.id === 'open') {
    const ta = win(t, 0.6, sc.lines[0].start - 0.2, 0.6);
    if (ta > 0) {
      alpha(ctx, ta * 0.45, () => { ctx.fillStyle = '#1A1024'; ctx.fillRect(0, 0, W, H); });
      const up = (1 - E.out(prog(t, 0.6, 1.0))) * 40;
      tag(ctx, '分組報告', W / 2, 300 + up, { size: 40, bg: C.gold, fg: C.black, padX: 30, padY: 12, a: ta });
      alpha(ctx, ta, () => band(ctx, W / 2 - 330, 384 + up, 660, 20, { shift: t * 30 }));
      txt(ctx, meta.title, W / 2, 500 + up, { size: 170, color: C.white, serif: true, a: ta, stroke: 'rgba(60,10,10,0.55)', sw: 14 });
      alpha(ctx, ta, () => band(ctx, W / 2 - 330, 610 + up, 660, 20, { shift: -t * 30 }));
      txt(ctx, meta.subtitle, W / 2, 690 + up, { size: 52, color: C.cream, a: ta, serif: true });
    }
    const q = win(t, sc.lines[0].start, sc.lines[1].start - 0.1, 0.4);
    if (q > 0) { alpha(ctx, q * 0.4, () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }); txt(ctx, '一年當中最重要的日子？', W / 2, 420, { size: 96, color: C.white, serif: true, a: q, stroke: 'rgba(0,0,0,0.4)', sw: 12 }); }
    const b = win(t, sc.lines[1].start, sc.lines[2].start - 0.1, 0.4);
    if (b > 0) pop(ctx, W / 2, 360, prog(t, sc.lines[1].start + 0.6, 0.6) * b, () => { rr(ctx, W / 2 - 400, 220, 800, 280, 30); ctx.fillStyle = C.red; ctx.fill(); band(ctx, W / 2 - 400, 220, 800, 24, { bg: C.black, c1: C.gold, c2: C.red }); txt(ctx, '豐年祭', W / 2, 372, { size: 170, color: C.white, serif: true, ls: 16 }); });
    const c = win(t, sc.lines[2].start, sc.dur + 5, 0.4);
    if (c > 0) {
      alpha(ctx, c * 0.5, () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); });
      txt(ctx, '這份報告會介紹', W / 2, 220, { size: 60, color: C.white, a: c });
      const topics = ['文化背景', '起源', '時間', '意義', '流程', '歌舞與服飾', '年齡階級', '飲食', '現代傳承', '文化價值'], at = sc.lines[2].start + 1.2;
      const cols = [C.teal, C.red, C.sea, C.orange, C.black, C.pink, C.green, C.orange, C.sea, C.red];
      topics.forEach((s, k) => { const x = W / 2 + ((k % 5) - 2) * 340, y = k < 5 ? 380 : 500; pop(ctx, x, y, prog(t, at + k * 0.6, 0.5) * c, () => tag(ctx, s, x, y, { size: 46, bg: cols[k], padX: 28, padY: 16 })); });
    }
  } else {
    const L0 = sc.lines.length ? sc.lines : [{ start: -9, dur: 0 }, { start: 0.2, dur: 1.6 }];
    const a0 = sc.lines.length ? win(t, L0[0].start - 0.2, L0[1].start - 0.1, 0.5) : 0;
    [['感謝', 0.4], ['團聚', 1.3], ['傳承', 2.6]].forEach(([s, at], k) => pop(ctx, 560 + k * 400, 330, prog(t, L0[0].start + at, 0.6) * a0, () => { circle(ctx, 560 + k * 400, 330, 150, 'rgba(193,39,45,0.92)'); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(560 + k * 400, 330, 132, 0, Math.PI * 2); ctx.stroke(); txt(ctx, s, 560 + k * 400, 332, { size: 100, color: C.white, serif: true }); }));
    const a1 = win(t, L0[1].start - 0.2, L0[1].start + L0[1].dur + 1.6, 0.5);
    txt(ctx, '謝謝大家', W / 2, 340, { size: 170, color: C.gold, serif: true, a: a1, stroke: 'rgba(0,0,20,0.4)', sw: 14 });
    // 片尾：組員分工與資料來源
    const cr = prog(t, L0[1].start + L0[1].dur + 1.8, 0.9);
    if (cr > 0) {
      alpha(ctx, cr * 0.85, () => { ctx.fillStyle = '#0A1020'; ctx.fillRect(0, 0, W, H); });
      txt(ctx, meta.title, W / 2, 110, { size: 80, serif: true, color: C.white, a: cr });
      alpha(ctx, cr, () => band(ctx, W / 2 - 300, 170, 600, 18, { shift: t * 30 }));
      const secs = all.filter(s => s.num);
      txt(ctx, '組員分工', 420, 250, { size: 44, color: C.gold, a: cr });
      txt(ctx, '各段資料蒐集與配音', 420, 300, { size: 26, color: '#C9BFAE', bold: false, a: cr });
      secs.forEach((s, k) => {
        const y = 360 + k * 54, who = s.by || '（待補）';
        txt(ctx, `${s.num}、${s.placeholder ? '（待補）' : s.title}`, 120, y, { size: 32, color: C.white, align: 'left', a: cr });
        txt(ctx, who, 740, y, { size: 32, color: s.by ? C.cream : '#8C8478', align: 'right', a: cr });
      });
      { const ed = meta.editors || [], y = 360 + secs.length * 54 + 30; if (ed.length) { alpha(ctx, cr, () => line(ctx, 120, y - 30, 740, y - 30, 'rgba(255,255,255,0.25)', 2)); txt(ctx, '後製剪輯', 120, y + 8, { size: 32, color: C.gold, align: 'left', a: cr }); txt(ctx, ed.join('、'), 740, y + 8, { size: 32, color: C.cream, align: 'right', a: cr }); } }
      txt(ctx, '資料來源', 1360, 250, { size: 44, color: C.gold, a: cr });
      (meta.sources || []).forEach((s, k) => txt(ctx, '・' + s, 960, 330 + k * 80, { size: 30, color: C.cream, align: 'left', bold: false, a: cr }));
      { const v = [...new Set(all.flatMap(q => q.lines.map(l => l.rec)).filter(Boolean))], cl = [...new Set(all.flatMap(q => q.lines.map(l => l.clone)).filter(c => c && c !== '使用者'))], ai = all.some(q => q.lines.some(l => !l.rec && !l.clone));
        const rows = [`配音：${v.join('、')}`]; if (cl.length) rows.push(`部分句子為 AI 模擬聲音（經本人同意）：${cl.join('、')}`); if (all.some(q => q.lines.some(l => l.clone === '使用者'))) rows.push('第六段為 AI 模擬聲音（以錄音者本人的聲音為樣本，經本人同意）'); if (ai) rows.push('開場、第一段與結尾為 AI 語音'); rows.push('動畫與配樂：程式生成｜人物與服飾為示意畫法');
        rows.forEach((r, k) => txt(ctx, r, W / 2, 1056 - (rows.length - 1 - k) * 34, { size: 25, color: '#9C9488', bold: false, a: cr })); }

    }
  }
}


// ---------------------------------------------------------------- 簡報模式
// 每一段是一張投影片：上方標題列、左邊重點文字、右邊圖片框。
const artA = createCanvas(W, H), artAx = artA.getContext('2d');
const artB = createCanvas(W, H), artBx = artB.getContext('2d');
const FRAME = { x: 1010, y: 196, w: 850, h: 740 };
const TOP = 150;

function artToCanvas(t, S, sc) {
  // 把插圖畫在離屏畫布上（換圖時交叉淡化），再放進投影片的圖片框
  const i = lineIndex(sc, t), key = artOf(sc, i), prev = i > 0 ? artOf(sc, i - 1) : key;
  const info = { sc, i, p: pOf(sc, i) };
  const since = t - (sc.lines[i].start - 0.35);
  const fn = k => ART[k] || ART.coast;
  artAx.save(); artAx.setTransform(1, 0, 0, 1, 0, 0); artAx.globalAlpha = 1;
  if (key !== prev && since < 0.7) {
    fn(prev)(artAx, t, S.T, { ...info, p: pOf(sc, i - 1) }); artAx.restore();
    artBx.save(); artBx.setTransform(1, 0, 0, 1, 0, 0); fn(key)(artBx, t, S.T, info); artBx.restore();
    artAx.save(); artAx.globalAlpha = E.io(clamp(since / 0.7)); artAx.drawImage(artB, 0, 0); artAx.restore();
  } else { fn(key)(artAx, t, S.T, info); artAx.restore(); }
  return info;
}

function slide(ctx, t, S, sc) {
  const info = artToCanvas(t, S, sc);
  // 投影片底色
  ctx.fillStyle = '#FBF6EC'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.045; ctx.strokeStyle = C.red; ctx.lineWidth = 3;
  for (let y = TOP + 60; y < H; y += 150) for (let x = 0; x < W; x += 150) { const cx = x + ((y / 150) % 2 ? 75 : 0); ctx.beginPath(); ctx.moveTo(cx, y - 40); ctx.lineTo(cx + 40, y); ctx.lineTo(cx, y + 40); ctx.lineTo(cx - 40, y); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
  // 標題列
  ctx.fillStyle = C.red; ctx.fillRect(0, 0, W, TOP); band(ctx, 0, TOP, W, 20, { bg: C.black, c1: C.gold, c2: C.red, shift: t * 16 });
  tag(ctx, `第${sc.num}段`, 150, TOP / 2 + 2, { size: 40, bg: C.gold, fg: C.black, padX: 26, padY: 12 });
  txt(ctx, sc.title, 280, TOP / 2 + 4, { size: 66, color: C.white, serif: true, align: 'left' });
  if (sc.by) txt(ctx, `報告人：${sc.by}`, W - 70, TOP / 2 - (sc.source ? 8 : -4), { size: 38, color: C.cream, align: 'right' });
  // 圖片框
  const { x, y, w, h } = FRAME;
  ctx.save(); ctx.globalAlpha = 0.18; rr(ctx, x + 8, y + 12, w, h, 30); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 36); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 28); ctx.clip();
  const sw = 1080 * w / h, sx = clamp(CX - sw / 2, 0, W - sw);
  ctx.drawImage(artA, sx, 0, sw, 1080, x, y, w, h); ctx.restore();
  // 重點文字
  const pts = sc.points || [], n = pts.length, p = info.p, X0 = 80, TW = 880;
  let cy = TOP + 70;
  let [rowH, tSize, dSize] = n <= 3 ? [108, 52, 38] : n <= 4 ? [96, 48, 36] : n <= 6 ? [80, 42, 33] : [68, 38, 31];
  const room = 930 - cy;
  for (let k = 0; k < 14; k++) {
    const dl = p >= 0 && pts[p] ? wrap(ctx, pts[p].d, dSize, TW - 100).length : 0;
    if (n * (rowH + 10) + (p >= 0 ? dl * (dSize + 14) + 16 : 0) <= room) break;
    rowH -= 4; tSize = Math.max(32, tSize - 1); dSize = Math.max(27, dSize - 1);
  }
  pts.forEach((pt, k) => {
    const on = k === p, done = k < p, future = k > p;
    const det = on ? wrap(ctx, pt.d, dSize, TW - 100) : [];
    const hh = rowH + (on ? det.length * (dSize + 14) + 16 : 0);
    const ap = on ? prog(t, sc.lines[info.i].start - 0.3, 0.4) : 1;
    alpha(ctx, future ? (p < 0 ? 0.8 : 0.35) : done ? 0.6 : 1, () => {
      if (on) { rr(ctx, X0 - 20, cy - 8, TW, hh, 20); ctx.fillStyle = mix('#FBF6EC', '#F7DFA0', ap); ctx.fill(); ctx.fillStyle = C.red; rr(ctx, X0 - 20, cy - 8, 12, hh, 6); ctx.fill(); }
      const my = cy + rowH / 2 - 6;
      circle(ctx, X0 + 36, my, 28, on ? C.red : done ? C.ink : '#B9AE9C');
      if (done) check(ctx, X0 + 36, my, 0.7, C.white); else txt(ctx, String(k + 1), X0 + 36, my + 1, { size: 30, color: C.white });
      txt(ctx, pt.t, X0 + 86, my + 1, { size: tSize, align: 'left', color: on ? C.deepRed : C.ink });
      det.forEach((q, j) => txt(ctx, q, X0 + 86, cy + rowH - 2 + j * (dSize + 14), { size: dSize, align: 'left', bold: false, color: C.ink, a: ap }));
    });
    cy += hh + 10;
  });
  if (sc.source) txt(ctx, sc.source, W - 70, TOP - 22, { size: 24, color: '#F6D9C8', bold: false, align: 'right' });
  // 組員親自配音時標出配音者
  const cur = sc.lines[info.i];
  if (cur && (cur.rec || cur.clone)) { const ra = win(t, cur.start - 0.2, cur.start + cur.dur + 0.3, 0.3), vlab = ((render.TL.meta || {}).voices || {})[cur.clone], lab = cur.rec ? `組員配音：${cur.rec}` : (vlab && vlab.label) || `AI 模擬聲音：${cur.clone}（經本人同意）`; const tw = measure(ctx, lab, 28) + 40; tag(ctx, lab, 30 + tw / 2, 1046, { size: 28, bg: cur.rec ? C.teal : C.orange, padX: 20, padY: 9, a: ra }); }
  // 頁碼
  const TL = render.TL, secs = TL.scenes.filter(q => q.num), page = secs.findIndex(q => q.id === sc.id) + 2;
  txt(ctx, `${page} / ${secs.length + 2}`, W - 60, 1046, { size: 26, color: C.grey, align: 'right', bold: false });
}

function render(ctx, t, S, sc) {
  const TL = render.TL;
  if (sc.kind === 'hero') { drawArt(ctx, t, S, sc); hero(ctx, t, S, sc, TL.meta || {}, TL.scenes); return; }
  if (sc.placeholder) { ART.placeholder(ctx, t); placeholder(ctx, t, sc); sectionCard(ctx, t, sc); return; }
  slide(ctx, t, S, sc);
  sectionCard(ctx, t, sc);
}

module.exports = { __default: render, __noChapterCard: true, ART };
