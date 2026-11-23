// 共用繪圖元件：顏色、緩動、文字、人物、山海、火堆、地圖與小圖示
const W = 1920, H = 1080;
const BEAT = 0.75; // 配樂 80 BPM，一拍 0.75 秒（舞步與音樂同步）

const C = {
  cream: '#F6EBD9', paper: '#FCF6EA', sand: '#EAD9BC',
  red: '#C1272D', deepRed: '#8E1B1F', black: '#221C1A', ink: '#2B2422', grey: '#7A6F68',
  gold: '#F2B33D', orange: '#E8743B', pink: '#E0457B',
  teal: '#1F8A8A', sea: '#2079A0', seaDeep: '#135070', navy: '#132740', night: '#0A1424',
  green: '#4E8F4A', leaf: '#74B25C', darkGreen: '#2F6B45',
  white: '#FFFFFF', brown: '#6B4226', wood: '#8A5A33', straw: '#D9B25F', strawDark: '#B98F3F',
  skin: ['#C98D62', '#B97C54', '#D6A075'],
};

// ---------- 數學與緩動 ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const prog = (t, start, dur) => clamp((t - start) / dur);
const E = {
  io: p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  out: p => 1 - Math.pow(1 - p, 3),
  in: p => p * p * p,
  back: p => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
};
// 在 [a,b] 區間顯示，前後各 f 秒淡入淡出
const win = (t, a, b, f = 0.4) => clamp(Math.min((t - a) / f, (b - t) / f));
function rng(seed) {
  let s = seed >>> 0;
  return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
function mix(c1, c2, p) {
  const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const a = h(c1), b = h(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(p))).toString(16).padStart(2, '0')).join('');
}

// ---------- 基本繪圖 ----------
function alpha(ctx, a, fn) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
function ell(ctx, x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
function line(ctx, x1, y1, x2, y2, color, w = 4) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
function fontStr(size, bold = true, serif = false) { return `${bold ? 'bold ' : ''}${size}px "${serif ? 'Noto Serif CJK TC' : 'Noto Sans CJK TC'}"`; }
function txt(ctx, s, x, y, o = {}) {
  const { size = 40, bold = true, serif = false, color = C.ink, align = 'center', base = 'middle', a = 1, ls = 0, stroke = null, sw = 6 } = o;
  if (a <= 0.003) return 0;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = fontStr(size, bold, serif); ctx.textAlign = align; ctx.textBaseline = base;
  ctx.letterSpacing = ls ? `${ls}px` : '0px';
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width; ctx.restore(); return w;
}
function measure(ctx, s, size, bold = true, serif = false) { ctx.save(); ctx.font = fontStr(size, bold, serif); const w = ctx.measureText(s).width; ctx.restore(); return w; }
// 以 (x,y) 為中心縮放彈出
function pop(ctx, x, y, p, fn) { if (p <= 0) return; const k = 0.6 + 0.4 * E.back(clamp(p)); ctx.save(); ctx.globalAlpha *= clamp(p * 2); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); fn(); ctx.restore(); }
function card(ctx, x, y, w, h, o = {}) {
  const { r = 26, fill = C.paper, shadow = true, border = null } = o;
  if (shadow) { ctx.save(); ctx.globalAlpha *= 0.16; rr(ctx, x + 6, y + 10, w, h, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore(); }
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 4; ctx.stroke(); }
}
function tag(ctx, s, x, y, o = {}) {
  const { size = 34, bg = C.red, fg = C.white, padX = 26, padY = 12, a = 1, bold = true, r = 999 } = o;
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const w = measure(ctx, s, size, bold) + padX * 2, h = size + padY * 2;
  rr(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = bg; ctx.fill();
  txt(ctx, s, x, y + 1, { size, color: fg, bold }); ctx.restore();
}
// 幾何紋飾帶（菱形與三角形）
function band(ctx, x, y, w, h, o = {}) {
  const { bg = C.red, c1 = C.gold, c2 = C.black, c3 = C.white, shift = 0 } = o;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
  const u = h, off = ((shift % (2 * u)) + 2 * u) % (2 * u);
  for (let i = -2; i < w / u + 3; i++) {
    const cx = x + i * u + off, cy = y + h / 2;
    if (i % 2 === 0) { poly(ctx, [[cx, y + 3], [cx + u * 0.42, cy], [cx, y + h - 3], [cx - u * 0.42, cy]], c1); poly(ctx, [[cx, cy - h * 0.2], [cx + u * 0.17, cy], [cx, cy + h * 0.2], [cx - u * 0.17, cy]], c2); }
    else { poly(ctx, [[cx - u * 0.3, y], [cx + u * 0.3, y], [cx, y + h * 0.36]], c3); poly(ctx, [[cx - u * 0.3, y + h], [cx + u * 0.3, y + h], [cx, y + h * 0.64]], c3); }
  }
  ctx.restore();
}

// ---------- 自然景物 ----------
function sky(ctx, stops, y1 = H) { const g = ctx.createLinearGradient(0, 0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const SKY = {
  dawn: ['#27406B', '#D9778A', '#F8B56B', '#FBE3B0'],
  day: ['#6DB7DE', '#A9D8EC', '#DCEFF2', '#F3F4E4'],
  dusk: ['#3C3A6E', '#B5547A', '#F08A5A', '#F8C97A'],
  night: ['#060C1A', '#0D1B33', '#1A2F4F', '#2B4062'],
};
function skyMix(a, b, p) { return SKY[a].map((c, i) => mix(c, SKY[b][i], p)); }
function sun(ctx, x, y, r, color = '#FFE9A8', glow = 3.2) {
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * glow);
  g.addColorStop(0, 'rgba(255,236,170,0.75)'); g.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * glow, y - r * glow, r * glow * 2, r * glow * 2); circle(ctx, x, y, r, color);
}
function cloud(ctx, x, y, s, a = 0.9, color = '#FFFFFF') {
  alpha(ctx, a, () => { ctx.fillStyle = color; rr(ctx, x - 90 * s, y - 16 * s, 180 * s, 34 * s, 17 * s); ctx.fill(); circle(ctx, x - 34 * s, y - 20 * s, 30 * s, color); circle(ctx, x + 18 * s, y - 30 * s, 40 * s, color); circle(ctx, x + 58 * s, y - 12 * s, 24 * s, color); });
}
function stars(ctx, t, n = 120, seed = 7, yMax = 620, a = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * yMax, sz = 1 + r() * 2.2, ph = r() * 9, sp = 0.6 + r() * 1.6; alpha(ctx, a * (0.45 + 0.55 * Math.abs(Math.sin(t * sp + ph))), () => circle(ctx, x, y, sz, '#FFF6D8')); }
}
function ridge(x, seed, amp) { return amp * (0.55 * Math.sin(x * 0.0021 + seed) + 0.3 * Math.sin(x * 0.0057 + seed * 2.3) + 0.15 * Math.sin(x * 0.013 + seed * 4.1)); }
function mountain(ctx, baseY, amp, color, seed, off = 0, x0 = 0, x1 = W, bottom = H) {
  ctx.beginPath(); ctx.moveTo(x0, bottom);
  for (let x = x0; x <= x1 + 16; x += 16) ctx.lineTo(x, baseY - amp * 0.6 - ridge(x + off, seed, amp));
  ctx.lineTo(x1, bottom); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function sea(ctx, y0, y1, t, top = '#3D98B8', bottom = C.seaDeep, glint = 0.5) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
  const r = rng(31); ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const d = Math.pow(r(), 1.5), y = y0 + 6 + d * (y1 - y0 - 10), len = 30 + d * 150, sp = 12 + d * 50;
    const x = ((r() * (W + 400) + t * sp) % (W + 400)) - 200, a = glint * (0.25 + 0.5 * Math.abs(Math.sin(t * 0.8 + i)));
    ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.lineWidth = 1.5 + d * 3.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 3 - d * 4, x + len, y); ctx.stroke();
  }
}
function ground(ctx, y, color, bump = 0, seed = 1) {
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, y - (bump ? ridge(x, seed, bump) : 0));
  ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
// 稻田／小米田：kind = 'rice' | 'millet'
function field(ctx, x0, x1, y0, y1, t, kind = 'rice', seed = 3, density = 1) {
  const r = rng(seed), rows = 6;
  for (let j = 0; j < rows; j++) {
    const d = j / (rows - 1), y = lerp(y0, y1, d), sc = lerp(0.55, 1.25, d), step = lerp(46, 80, d) / density;
    for (let x = x0 + (j % 2) * step * 0.5; x <= x1; x += step) {
      const xx = x + (r() - 0.5) * step * 0.5, h = (90 + r() * 30) * sc, sway = Math.sin(t * 1.3 + xx * 0.012 + j) * 10 * sc + 8 * sc;
      const tipX = xx + sway, tipY = y - h;
      ctx.strokeStyle = kind === 'rice' ? '#9DB04A' : '#8FA04A'; ctx.lineWidth = 3.2 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx, y - h * 0.6, tipX, tipY); ctx.stroke();
      ctx.strokeStyle = '#7FA046'; ctx.lineWidth = 2.6 * sc;
      ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx - 14 * sc, y - h * 0.4, xx - 24 * sc + sway * 0.4, y - h * 0.5); ctx.stroke();
      if (kind === 'rice') {
        for (let k = 0; k < 6; k++) { const p = k / 5; ell(ctx, tipX + (10 + p * 20) * sc, tipY + (4 + p * p * 30) * sc, 5.2 * sc, 3 * sc, k % 2 ? '#E9C24C' : '#F3D36A', 0.6); }
        ctx.strokeStyle = '#D2A93C'; ctx.lineWidth = 1.8 * sc; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(tipX + 22 * sc, tipY, tipX + 30 * sc, tipY + 34 * sc); ctx.stroke();
      } else {
        ctx.save(); ctx.translate(tipX, tipY); ctx.rotate(0.9 + sway * 0.004);
        rr(ctx, 0, -9 * sc, 54 * sc, 18 * sc, 9 * sc); ctx.fillStyle = '#E0A93A'; ctx.fill();
        for (let k = 0; k < 6; k++) circle(ctx, (6 + k * 8.4) * sc, (k % 2 ? -4 : 4) * sc, 3 * sc, '#C98A26');
        ctx.restore();
      }
    }
  }
}
function house(ctx, x, y, s = 1, o = {}) {
  const { light = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.wood; ctx.fillRect(-80, -90, 160, 90);
  for (let i = -70; i < 80; i += 20) line(ctx, i, -88, i, -2, '#774A28', 3);
  ctx.fillStyle = light > 0 ? mix('#3A2616', '#FFD47A', light) : '#3A2616'; rr(ctx, -20, -62, 40, 62, 6); ctx.fill();
  poly(ctx, [[-112, -84], [0, -170], [112, -84]], C.straw);
  for (let i = 1; i < 6; i++) line(ctx, -112 + i * 18, -84 - 0, -112 + i * 18 + 60, -84 - 54 + Math.max(0, i - 3) * 14, C.strawDark, 3);
  for (let i = 1; i < 6; i++) line(ctx, 112 - i * 18, -84, 112 - i * 18 - 60, -84 - 54 + Math.max(0, i - 3) * 14, C.strawDark, 3);
  poly(ctx, [[-118, -80], [118, -80], [112, -92], [-112, -92]], C.strawDark);
  ctx.restore();
}
function palm(ctx, x, y, s = 1, t = 0, seed = 1) {
  const sw = Math.sin(t * 0.9 + seed) * 6 * s, tx = x + 14 * s + sw, ty = y - 300 * s;
  ctx.strokeStyle = '#8B6B45'; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 6 * s, y - 160 * s, tx, ty); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.08 - (i / 6) * Math.PI * 0.84, len = (120 + (i % 2) * 22) * s;
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.75 + 46 * s;
    ctx.strokeStyle = i % 2 ? C.darkGreen : C.green; ctx.lineWidth = 12 * s;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.9, ex + sw * 0.6, ey); ctx.stroke();
  }
  circle(ctx, tx, ty, 9 * s, '#5C7F3A');
}
function fire(ctx, x, y, s, t, o = {}) {
  const { glow = 1 } = o;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y - 60 * s, 10, x, y - 60 * s, 520 * s);
  g.addColorStop(0, `rgba(255,170,70,${0.55 * glow})`); g.addColorStop(0.4, `rgba(255,120,40,${0.2 * glow})`); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 540 * s, y - 600 * s, 1080 * s, 1100 * s); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -70, 0, 60, -22, '#5A3418', 20); line(ctx, 70, 0, -60, -22, '#6B4020', 20); line(ctx, -40, 4, 40, 4, '#4A2A12', 18);
  const fl = (w, h, col, ph) => {
    const k = 1 + 0.12 * Math.sin(t * 9 + ph) + 0.08 * Math.sin(t * 15.3 + ph * 2), lean = Math.sin(t * 4.1 + ph) * 12;
    ctx.beginPath(); ctx.moveTo(-w, -8);
    ctx.bezierCurveTo(-w * 1.15, -h * 0.45 * k, -w * 0.25 + lean * 0.4, -h * 0.6 * k, lean, -h * k);
    ctx.bezierCurveTo(w * 0.35 + lean * 0.4, -h * 0.6 * k, w * 1.15, -h * 0.45 * k, w, -8); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  fl(62, 190, '#E8501E', 0); fl(46, 150, '#F58A1F', 1.7); fl(30, 104, '#FFC83A', 3.1); fl(15, 60, '#FFF1B0', 4.4);
  const r = rng(99);
  for (let i = 0; i < 16; i++) { const life = ((t * (0.35 + r() * 0.3) + r()) % 1), px = (r() - 0.5) * 110 + Math.sin(t * 2 + i) * 16, py = -150 - life * 330; alpha(ctx, 1 - life, () => circle(ctx, px, py, 2.4 + r() * 2.4, '#FFC566')); }
  ctx.restore();
}
function shadow(ctx, x, y, w, a = 0.18) { alpha(ctx, a, () => ell(ctx, x, y, w, w * 0.2, '#000')); }

// ---------- 人物 ----------
const LOOKS = {
  hualien: { top: '#C1272D', skirtM: '#221C1A', skirtF: '#C1272D', trim: '#221C1A', trim2: '#FFFFFF', belt: '#F2B33D', bandM: '#C1272D', bandF: '#C1272D', wrapM: '#C1272D', wrapF: '#221C1A', bag: '#1F8A8A', bagTrim: '#F2B33D', feather: '#FFFFFF' },
  taitung: { top: '#2A2326', skirtM: '#2A2326', skirtF: '#2A2326', trim: '#E0457B', trim2: '#3DB6B1', belt: '#F2B33D', bandM: '#E0457B', bandF: '#3DB6B1', wrapM: '#2A2326', wrapF: '#E0457B', bag: '#E0457B', bagTrim: '#F2B33D', feather: '#FFFFFF' },
  elder: { top: '#8E1B1F', skirtM: '#221C1A', skirtF: '#8E1B1F', trim: '#221C1A', trim2: '#F2B33D', belt: '#F2B33D', bandM: '#221C1A', bandF: '#8E1B1F', wrapM: '#221C1A', wrapF: '#221C1A', bag: '#C1272D', bagTrim: '#F2B33D', feather: '#FFFFFF' },
};
/**
 * 畫一個人物。x,y 為腳底中心，s=1 時身高約 215px。
 * o: g 'm'|'f'｜look 'hualien'|'taitung'|'elder'|'modern'｜skin 0..2｜bob 上下起伏｜step -1..1 抬腳
 *    back 背面｜sing 0..1 張口｜bag 情人袋｜crown 頭飾｜flip ±1｜hair 髮色｜shirt/pants（modern）
 *    handL/handR 手的世界座標 [x,y]｜armL/armR 手的相對位置 [x,y]｜sit 盤坐｜sil 剪影顏色｜noShadow
 */
function person(ctx, x, y, s, o = {}) {
  const P = Object.assign({ g: 'm', look: 'hualien', skin: 0, bob: 0, step: 0, back: false, sing: 0, bag: false, crown: true, flip: 1, hair: '#1E1917', sit: false, sil: null, sway: 0, pack: false }, o);
  const modern = P.look === 'modern', L = LOOKS[modern ? 'hualien' : P.look], F = P.g === 'f';
  const col = c => P.sil || c;
  const skin = col(C.skin[P.skin % 3]);
  if (!P.noShadow && !P.sil) shadow(ctx, x, y + 2 * s, 46 * s);
  ctx.save(); ctx.translate(x, y - P.bob * s); ctx.scale(s * P.flip, s);
  const toLocal = w => [(w[0] - x) / (s * P.flip), (w[1] - (y - P.bob * s)) / s];
  let hl = P.handL ? toLocal(P.handL) : (P.armL || [-36, -84]);
  let hr = P.handR ? toLocal(P.handR) : (P.armR || [36, -84]);
  if (P.flip < 0 && (P.handL || P.handR)) { const tmp = hl; hl = hr; hr = tmp; }
  const dy = P.sit ? 58 : 0; // 盤坐時身體下移
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // 長髮（女性，正面時畫在身體後面）
  if (F && !P.back) { rr(ctx, -27, -190 + dy, 54, 76, 22); ctx.fillStyle = col(P.hair); ctx.fill(); }

  // 腿
  if (P.sit) {
    ctx.strokeStyle = col(modern ? (P.pants || '#3B5B8C') : (F ? L.skirtF : L.skirtM)); ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(-18, -18); ctx.quadraticCurveTo(-56, -2, 18, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -18); ctx.quadraticCurveTo(56, -2, -18, -6); ctx.stroke();
    ell(ctx, -30, -4, 11, 6, skin); ell(ctx, 30, -4, 11, 6, skin);
  } else {
    for (const k of [-1, 1]) {
      const lift = Math.max(0, k * P.step) * 16, fx = k * 13 + k * Math.max(0, k * P.step) * 5, fy = -lift;
      if (modern) { line(ctx, k * 11, -70, fx, fy - 6, col(P.pants || '#3B5B8C'), 15); ell(ctx, fx + 3, fy - 2, 12, 6, col('#2A2326')); }
      else {
        line(ctx, k * 11, -66, fx, fy - 5, skin, 12);
        line(ctx, lerp(k * 11, fx, 0.55), lerp(-66, fy - 5, 0.55), fx, fy - 8, col(F ? L.wrapF : L.wrapM), 14);
        ell(ctx, fx + 2, fy - 2, 10, 5, skin);
      }
    }
  }
  // 裙
  if (!modern && !P.sit) {
    const hem = F ? -30 : -46, wHem = F ? 35 : 32;
    poly(ctx, [[-22, -88], [22, -88], [wHem, hem], [-wHem, hem]], col(F ? L.skirtF : L.skirtM));
    poly(ctx, [[-wHem + 2, hem - 9], [wHem - 2, hem - 9], [wHem, hem], [-wHem, hem]], col(F ? L.trim : L.trim2));
    line(ctx, -wHem + 3, hem - 12, wHem - 3, hem - 12, col(L.belt), 2.5);
    if (!F && !P.sil) for (let i = -3; i <= 3; i++) line(ctx, i * 9, hem, i * 9, hem + 7, L.belt, 2.5);
  }
  // 軀幹
  ctx.beginPath(); ctx.moveTo(-28, -140 + dy); ctx.quadraticCurveTo(0, -150 + dy, 28, -140 + dy);
  ctx.quadraticCurveTo(30, -110 + dy, 22, -82 + dy); ctx.lineTo(-22, -82 + dy); ctx.quadraticCurveTo(-30, -110 + dy, -28, -140 + dy); ctx.closePath();
  ctx.fillStyle = col(modern ? (P.shirt || '#4A90A8') : L.top); ctx.fill();
  if (!P.sil && !P.back) {
    if (modern) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -146 + dy, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else if (F) {
      line(ctx, -22, -138 + dy, 20, -88 + dy, L.trim, 7); line(ctx, -22, -138 + dy, 20, -88 + dy, L.belt, 2);
      for (let i = -2; i <= 2; i++) circle(ctx, i * 6, -140 + dy + (4 - Math.abs(i)) * 2.4, 2.6, i % 2 ? L.belt : '#FFFFFF');
    } else {
      poly(ctx, [[-9, -146 + dy], [9, -146 + dy], [0, -112 + dy]], skin);
      line(ctx, -10, -146 + dy, 0, -110 + dy, L.trim, 4); line(ctx, 10, -146 + dy, 0, -110 + dy, L.trim, 4);
      line(ctx, -24, -120 + dy, -6, -120 + dy, L.trim2, 3); line(ctx, 24, -120 + dy, 6, -120 + dy, L.trim2, 3);
    }
  }
  if (!modern) { ctx.fillStyle = col(L.belt); ctx.fillRect(-23, -91 + dy, 46, 8); }
  if (modern && !P.sit) { ctx.fillStyle = col(P.pants || '#3B5B8C'); rr(ctx, -22, -86, 44, 22, 6); ctx.fill(); }
  // 情人袋
  if (P.bag && !P.sil) {
    line(ctx, 22, -138 + dy, -24, -84 + dy, L.bagTrim, 4);
    rr(ctx, -44, -86 + dy, 30, 28, 6); ctx.fillStyle = L.bag; ctx.fill();
    poly(ctx, [[-29, -80 + dy], [-22, -72 + dy], [-29, -64 + dy], [-36, -72 + dy]], L.bagTrim);
    for (let i = 0; i < 3; i++) circle(ctx, -39 + i * 10, -55 + dy, 3.6, i === 1 ? '#FFFFFF' : C.red);
  }
  // 背包（現代）
  if (P.pack && P.back) { rr(ctx, -20, -138, 40, 50, 10); ctx.fillStyle = col('#D97B3A'); ctx.fill(); }
  // 手臂
  const arm = (k, hnd) => {
    const sx = k * 27, sy = -134 + dy, mx = (sx + hnd[0]) / 2 + k * 9, my = (sy + hnd[1]) / 2 + 9;
    ctx.strokeStyle = skin; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hnd[0], hnd[1]); ctx.stroke();
    if (modern) { ctx.strokeStyle = col(P.shirt || '#4A90A8'); ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(lerp(sx, mx, 0.5), lerp(sy, my, 0.5), lerp(sx, mx, 0.8), lerp(sy, my, 0.8)); ctx.stroke(); }
    else if (!P.sil) { const bx = lerp(sx, mx, 0.75), by = lerp(sy, my, 0.75); circle(ctx, bx, by, 6.6, L.belt); }
    circle(ctx, hnd[0], hnd[1], 6.8, skin);
  };
  arm(-1, hl); arm(1, hr);
  // 頭
  ctx.fillStyle = skin; ctx.fillRect(-7, -150 + dy, 14, 10);
  const hy = -170 + dy;
  if (P.back) { circle(ctx, 0, hy, 25.5, col(P.hair)); if (F) { rr(ctx, -26, hy - 8, 52, 62, 20); ctx.fillStyle = col(P.hair); ctx.fill(); } }
  else {
    circle(ctx, 0, hy, 25, skin);
    ctx.beginPath(); ctx.arc(0, hy, 25.6, Math.PI * 1.04, Math.PI * 1.96); ctx.quadraticCurveTo(0, hy - 16, -25.6 * Math.cos(Math.PI * 0.04), hy - 3.2); ctx.closePath(); ctx.fillStyle = col(P.hair); ctx.fill();
    if (!P.sil) {
      circle(ctx, -9, hy + 2, 2.7, '#2A1D18'); circle(ctx, 9, hy + 2, 2.7, '#2A1D18');
      alpha(ctx, 0.35, () => { circle(ctx, -15, hy + 10, 4.5, '#E8705A'); circle(ctx, 15, hy + 10, 4.5, '#E8705A'); });
      if (P.sing > 0.05) ell(ctx, 0, hy + 12, 5, 2 + 4.5 * P.sing, '#7A1E1E');
      else { ctx.strokeStyle = '#7A3A2A'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, hy + 7, 7, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke(); }
    }
  }
  // 頭飾
  if (P.crown && !modern) {
    const sw = P.sway;
    if (F) {
      if (!P.sil) for (const k of [-1, 1]) { line(ctx, k * 29, hy - 12, k * 31, hy + 24, L.belt, 2.5); for (let i = 0; i < 4; i++) circle(ctx, k * 30, hy - 6 + i * 8, 3, i % 2 ? '#FFFFFF' : L.bandF); circle(ctx, k * 31, hy + 28, 5.5, '#FFFFFF'); }
      rr(ctx, -31, hy - 40, 62, 30, 11); ctx.fillStyle = col(L.bandF); ctx.fill();
      if (!P.sil) { for (let i = -3; i <= 3; i++) circle(ctx, i * 8.4, hy - 19, 3, i % 2 ? L.belt : '#FFFFFF'); line(ctx, -26, hy - 29, 26, hy - 29, L.trim, 3); }
      for (let i = -2; i <= 2; i++) circle(ctx, i * 12.5, hy - 43 - (2 - Math.abs(i)) * 2, 7.5, col('#FFFFFF'));
    } else {
      for (let i = -3; i <= 3; i++) { const a = i * 0.26 + sw * 0.08; ctx.save(); ctx.translate(i * 6.5, hy - 22); ctx.rotate(a); ell(ctx, 0, -19, 4.6, 20, col(L.feather)); if (!P.sil) line(ctx, 0, -2, 0, -34, '#D9D2C4', 1.2); ctx.restore(); }
      rr(ctx, -26.5, hy - 27, 53, 11, 5); ctx.fillStyle = col(L.bandM); ctx.fill();
      if (!P.sil) for (let i = -2; i <= 2; i++) circle(ctx, i * 9, hy - 21.5, 2.3, L.belt);
    }
  }
  ctx.restore();
}

// 一排牽手的舞者。list: [{x,y,s,...person 選項}]，回傳後依序繪製
function danceLine(ctx, list, T, o = {}) {
  const { amp = 1, phase = 0, linked = true, sing = 0 } = o;
  const b = T / BEAT + phase, bob = i => Math.abs(Math.sin(Math.PI * (b + (o.wave ? i * 0.08 : 0)))) * 7 * amp;
  const swing = Math.sin(Math.PI * b) * 16 * amp;
  const pts = list.map((d, i) => ({ ...d, by: d.y - bob(i) * d.s }));
  const hands = [];
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; hands.push([(a.x + c.x) / 2, (a.by + c.by) / 2 - (88 + swing) * (a.s + c.s) / 2]); }
  const order = pts.map((d, i) => i).sort((i, j) => pts[i].y - pts[j].y);
  for (const i of order) {
    const d = pts[i], st = Math.sin(Math.PI * b + (i % 2) * 0) * amp;
    const opt = { ...d, bob: bob(i), step: st, sing: d.sing !== undefined ? d.sing : sing * (0.4 + 0.6 * Math.abs(Math.sin(Math.PI * b * 2 + i))) };
    if (linked) {
      const left = i > 0 ? hands[i - 1] : null, right = i < pts.length - 1 ? hands[i] : null;
      // 依畫面左右決定哪隻手牽哪一邊
      const a = left && right ? (left[0] < right[0] ? [left, right] : [right, left]) : left ? (left[0] < d.x ? [left, null] : [null, left]) : right ? (right[0] < d.x ? [right, null] : [null, right]) : [null, null];
      if (a[0]) opt.handL = a[0]; if (a[1]) opt.handR = a[1];
    }
    delete opt.by; person(ctx, d.x, d.y, d.s, opt);
  }
}
// 俯視角度的圓形舞圈（橢圓排列，靠近鏡頭的人背對觀眾）
function danceCircle(ctx, cx, cy, R, n, T, o = {}) {
  const { ky = 0.3, s = 0.9, rot = 0.05, make = i => ({}), amp = 1, sing = 0, gap = 0 } = o;
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 * (1 - gap) + T * rot + (o.a0 || 0), depth = (Math.sin(a) + 1) / 2;
    list.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * ky, s: s * (0.78 + 0.3 * depth), back: Math.sin(a) > 0.2, ...make(i) });
  }
  if (!gap) list.push({ ...list[0] });
  // 封閉的圓：最後一位是第一位的複本，只用來算手的位置
  const b = T / BEAT, bobv = Math.abs(Math.sin(Math.PI * b)) * 7 * amp, swing = Math.sin(Math.PI * b) * 14 * amp;
  const m = gap ? n : n, hands = [];
  for (let i = 0; i < (gap ? n - 1 : n); i++) { const a = list[i], c = list[(i + 1) % list.length]; hands.push([(a.x + c.x) / 2, (a.y + c.y) / 2 - bobv * a.s - (86 + swing) * (a.s + c.s) / 2]); }
  const idx = [...Array(m).keys()].sort((i, j) => list[i].y - list[j].y);
  for (const i of idx) {
    const d = list[i], prev = gap ? (i > 0 ? hands[i - 1] : null) : hands[(i - 1 + n) % n], next = gap ? (i < n - 1 ? hands[i] : null) : hands[i];
    const opt = { ...d, bob: bobv, step: Math.sin(Math.PI * b) * amp, sing: sing * (0.4 + 0.6 * Math.abs(Math.sin(Math.PI * b * 2 + i))) };
    const pair = [prev, next].filter(Boolean).sort((p, q) => p[0] - q[0]);
    if (pair.length === 2) { opt.handL = pair[0]; opt.handR = pair[1]; }
    else if (pair.length === 1) { if (pair[0][0] < d.x) opt.handL = pair[0]; else opt.handR = pair[0]; }
    person(ctx, d.x, d.y, d.s, opt);
  }
}

// ---------- 臺灣地圖 ----------
const TW = [[121.54, 25.30], [121.75, 25.16], [122.00, 25.01], [121.84, 24.86], [121.87, 24.59], [121.77, 24.31], [121.63, 23.98], [121.52, 23.60], [121.38, 23.10], [121.17, 22.75], [121.01, 22.61], [120.90, 22.34], [120.86, 21.91], [120.74, 21.93], [120.70, 22.06], [120.63, 22.27], [120.57, 22.38], [120.44, 22.47], [120.27, 22.62], [120.14, 23.00], [120.05, 23.13], [120.13, 23.40], [120.17, 23.79], [120.42, 24.07], [120.51, 24.29], [120.76, 24.63], [120.92, 24.86], [121.06, 25.05], [121.28, 25.12], [121.43, 25.19]];
const AMIS = [[121.68, 24.12], [121.63, 23.98], [121.52, 23.60], [121.38, 23.10], [121.17, 22.75], [121.01, 22.61], [120.92, 22.66], [121.02, 22.86], [121.13, 23.12], [121.24, 23.48], [121.34, 23.82], [121.46, 24.10]];
function twProject(lon, lat, x, y, k) { return [x + (lon - 120.0) * 0.917 * k, y + (25.35 - lat) * k]; }
function smoothPath(ctx, pts) {
  const n = pts.length; ctx.beginPath();
  ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  ctx.closePath();
}
// x,y 為地圖左上角，k 為每一緯度的像素數。o: draw 描邊進度 0..1｜fill 島嶼填色進度｜amis 阿美族分布進度
function taiwan(ctx, x, y, k, o = {}) {
  const { draw = 1, fill = 1, amis = 0, land = '#E3D2AE', stroke = C.ink, amisColor = C.red, lw = 5 } = o;
  const pts = TW.map(p => twProject(p[0], p[1], x, y, k));
  if (fill > 0) alpha(ctx, fill, () => { smoothPath(ctx, pts); ctx.fillStyle = land; ctx.fill(); });
  if (amis > 0) {
    ctx.save(); smoothPath(ctx, pts); ctx.clip();
    alpha(ctx, amis * 0.9, () => {
      smoothPath(ctx, AMIS.map(p => twProject(p[0], p[1], x, y, k))); ctx.fillStyle = amisColor; ctx.fill();
      const h = twProject(120.79, 22.03, x, y, k); ell(ctx, h[0], h[1], 0.12 * k, 0.16 * k, amisColor);
    });
    ctx.restore();
  }
  if (draw > 0) {
    let len = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; len += Math.hypot(a[0] - b[0], a[1] - b[1]); }
    ctx.save(); smoothPath(ctx, pts); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (draw < 1) { ctx.setLineDash([len * draw, len * 2]); }
    ctx.stroke(); ctx.restore();
  }
  return (lon, lat) => twProject(lon, lat, x, y, k);
}

// ---------- 小圖示 ----------
function fish(ctx, x, y, s = 1, color = '#4FA3C7', rot = 0, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * flip, s);
  poly(ctx, [[-34, 0], [-58, -18], [-52, 0], [-58, 18]], color);
  ell(ctx, 0, 0, 40, 18, color); poly(ctx, [[-6, -16], [10, -30], [16, -14]], color);
  circle(ctx, 22, -4, 4.2, '#FFFFFF'); circle(ctx, 23, -4, 2, '#1E1917');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(8, 0, 12, -0.9, 0.9); ctx.stroke();
  ctx.restore();
}
function note(ctx, x, y, s = 1, color = C.ink, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(ctx, -8, 16, 11, 8, color, -0.4); ctx.fillStyle = color; ctx.fillRect(1, -26, 4.5, 42);
  ctx.beginPath(); ctx.moveTo(1, -26); ctx.quadraticCurveTo(22, -22, 24, -4); ctx.quadraticCurveTo(18, -14, 5.5, -14); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function jar(ctx, x, y, s = 1, color = '#9C5A32') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-18, -92); ctx.lineTo(18, -92); ctx.quadraticCurveTo(22, -78, 40, -62); ctx.quadraticCurveTo(58, -30, 30, 0); ctx.lineTo(-30, 0); ctx.quadraticCurveTo(-58, -30, -40, -62); ctx.quadraticCurveTo(-22, -78, -18, -92); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  rr(ctx, -24, -102, 48, 14, 6); ctx.fillStyle = mix(color, '#000000', 0.25); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-43, -50); ctx.quadraticCurveTo(0, -38, 43, -50); ctx.stroke();
  for (let i = -3; i <= 3; i++) poly(ctx, [[i * 11 - 5, -36], [i * 11 + 5, -36], [i * 11, -26]], C.cream);
  ctx.restore();
}
function betel(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(ctx, 0, 0, 17, 24, '#5E9C3F'); ell(ctx, -5, -6, 5, 9, '#86C25C');
  poly(ctx, [[-7, -20], [0, -31], [7, -20]], '#3F7A2C');
  ctx.restore();
}
function bagIcon(ctx, x, y, s = 1, o = {}) {
  const { main = C.red, trim = C.gold, flap = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = trim; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, -64); ctx.quadraticCurveTo(0, -250, 70, -64); ctx.stroke();
  ctx.strokeStyle = C.black; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(-70, -64); ctx.quadraticCurveTo(0, -250, 70, -64); ctx.stroke(); ctx.setLineDash([]);
  rr(ctx, -92, -70, 184, 160, 22); ctx.fillStyle = main; ctx.fill();
  ctx.save(); rr(ctx, -92, -70, 184, 160, 22); ctx.clip(); band(ctx, -92, 34, 184, 30, { bg: C.black, c1: C.gold, c2: C.red, c3: C.white }); band(ctx, -92, -70, 184, 22, { bg: C.teal, c1: C.gold, c2: C.black, c3: C.white }); ctx.restore();
  poly(ctx, [[0, -34], [30, -4], [0, 26], [-30, -4]], trim); poly(ctx, [[0, -18], [14, -4], [0, 10], [-14, -4]], C.black);
  for (let i = -3; i <= 3; i++) { line(ctx, i * 26, 90, i * 26, 112, trim, 4); circle(ctx, i * 26, 120, 9, i % 2 ? C.white : C.gold); }
  ctx.restore();
}
function wave(ctx, x, y, r, a0, a1, color, w = 6, al = 1) { alpha(ctx, al, () => { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }); }
function check(ctx, x, y, s, color = C.green) { ctx.strokeStyle = color; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 18 * s, y); ctx.lineTo(x - 5 * s, y + 14 * s); ctx.lineTo(x + 20 * s, y - 16 * s); ctx.stroke(); }
function cross(ctx, x, y, s, color = C.red) { line(ctx, x - 16 * s, y - 16 * s, x + 16 * s, y + 16 * s, color, 9 * s); line(ctx, x + 16 * s, y - 16 * s, x - 16 * s, y + 16 * s, color, 9 * s); }
function feather(ctx, x, y, s = 1, rot = 0, color = '#FFFFFF') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.quadraticCurveTo(-26, 0, 0, -70); ctx.quadraticCurveTo(26, 0, 0, 60); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  line(ctx, 0, 78, 0, -60, '#CFC7B8', 2.5); for (let i = -2; i <= 2; i++) { line(ctx, 0, i * 20, -12, i * 20 - 10, '#E4DED2', 1.6); line(ctx, 0, i * 20, 12, i * 20 - 10, '#E4DED2', 1.6); }
  ctx.restore();
}
// 夜色濾鏡：把目前畫面壓暗、偏藍
function nightTint(ctx, a = 0.55, color = '#0B1A3A') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function vignette(ctx, a = 0.35) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// ---------- 版面元件 ----------
// 米色紙張背景，帶淡淡的菱形紋
function paper(ctx, t = 0, tone = C.cream) {
  ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = C.red; ctx.lineWidth = 3;
  const u = 150, off = (t * 6) % u;
  for (let y = -u; y < H + u; y += u) for (let x = -u; x < W + u; x += u) { const cx = x + off + ((y / u) % 2 ? u / 2 : 0), cy = y; ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx + 46, cy); ctx.lineTo(cx, cy + 46); ctx.lineTo(cx - 46, cy); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
  band(ctx, 0, H - 18, W, 18, { shift: t * 12 });
}
// 族語詞彙卡：上方拼音、下方中文
function termCard(ctx, x, y, w, h, roman, zh, p, o = {}) {
  const { accent = C.red, sub = '', romanSize = 68, zhSize = 38 } = o;
  pop(ctx, x + w / 2, y + h / 2, p, () => {
    card(ctx, x, y, w, h, { r: 28 });
    ctx.save(); rr(ctx, x, y, w, h, 28); ctx.clip(); ctx.fillStyle = accent; ctx.fillRect(x, y, w, 16); ctx.restore();
    txt(ctx, roman, x + w / 2, y + 16 + (h - 16) * 0.4, { size: romanSize, color: accent, serif: true });
    txt(ctx, zh, x + w / 2, y + h - zhSize * 0.5 - (sub ? 74 : 40), { size: zhSize, color: C.ink });
    if (sub) txt(ctx, sub, x + w / 2, y + h * 0.84, { size: 28, color: C.grey, bold: false });
  });
}
// 帶引線的標註
function callout(ctx, x1, y1, x2, y2, label, p, o = {}) {
  const { color = C.ink, size = 34, align = 'left', bg = C.paper } = o;
  if (p <= 0) return;
  const q = E.out(clamp(p));
  alpha(ctx, clamp(p * 2), () => {
    line(ctx, x1, y1, lerp(x1, x2, q), lerp(y1, y2, q), color, 3.5); circle(ctx, x1, y1, 7, color);
    if (q > 0.7) { const w = measure(ctx, label, size) + 40, bx = align === 'left' ? x2 : x2 - w; rr(ctx, bx, y2 - size * 0.5 - 14, w, size + 28, 14); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke(); txt(ctx, label, bx + w / 2, y2 + 1, { size, color }); }
  });
}

module.exports = { paper, termCard, callout, W, H, BEAT, C, SKY, LOOKS, clamp, lerp, prog, E, win, rng, mix, alpha, rr, circle, ell, line, poly, txt, measure, pop, card, tag, band, sky, skyMix, sun, cloud, stars, mountain, sea, ground, field, house, palm, fire, shadow, person, danceLine, danceCircle, taiwan, twProject, fish, note, jar, betel, bagIcon, wave, check, cross, feather, nightTint, vignette, fontStr };
