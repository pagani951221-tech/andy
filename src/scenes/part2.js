// 場景 5–8：年齡階級、祭典的準備、迎靈・宴靈・送靈、歌與舞
const L = require('../lib');
const { W, H, C, clamp, lerp, prog, E, win, rng, mix, alpha, rr, circle, ell, line, poly, txt, measure, pop, card, tag, band, sky, skyMix, sun, cloud, stars, mountain, sea, ground, field, house, palm, fire, person, danceLine, danceCircle, fish, note, jar, wave, paper, termCard, cross, nightTint, feather, bagIcon, shadow } = L;

// ---------------------------------------------------------------- 年齡階級
const STEP = i => ({ x: 150 + i * 330, top: 850 - i * 82 });
function age(ctx, t, S) {
  paper(ctx, t, '#F4E8D2');
  // 階梯
  for (let i = 4; i >= 0; i--) {
    const st = STEP(i), rise = E.out(prog(t, 0.5 + i * 0.25, 0.7)), top = lerp(H + 20, st.top, rise);
    ctx.fillStyle = ['#E6D3AC', '#DFC79A', '#D7BC8A', '#CFB07B', '#C6A56D'][i]; ctx.fillRect(st.x, top, W - st.x + 10, H - top);
    band(ctx, st.x, top, i === 4 ? W - st.x : 330, 18, { shift: 0 });
  }
  // 晉升：每一組往上一階
  const promo = E.io(prog(t, S.cue(4) + 1.0, 2.2)), hop = Math.sin(Math.PI * promo) * 70;
  const pos = (i, k, n) => { const a = STEP(i), b = STEP(i + 1), x = lerp(a.x, b.x, promo) + 165 + (k - (n - 1) / 2) * 92, y = lerp(a.top, b.top, promo) - hop; return [x, y]; };
  const beat = Math.abs(Math.sin(S.T * Math.PI / L.BEAT));
  const groups = [
    { step: 0, n: 3, s: 0.66, crown: false, at: [S.cue(1) + 0.8, S.cue(2) + 0.8, S.cue(2) + 1.6] },
    { step: 1, n: 3, s: 0.78, at: [1.6, 1.7, 1.8] },
    { step: 2, n: 3, s: 0.86, at: [1.9, 2.0, 2.1] },
    { step: 3, n: 3, s: 0.9, at: [2.2, 2.3, 2.4], elder: true },
  ];
  const drawGroup = (g, gi, dim = 1) => {
    for (let k = 0; k < g.n; k++) {
      const p = prog(t, g.at[k], 0.5); if (p <= 0) continue;
      const [x, y] = pos(g.step, k, g.n), old = g.elder ? promo : 0;
      const active = t > S.cue(2) && gi === 0 && promo < 0.01;
      alpha(ctx, p * dim, () => person(ctx, x, y, g.s + (gi === 0 ? 0.06 * promo : 0), {
        look: old > 0.5 ? 'elder' : 'hualien', hair: mix('#1E1917', '#B8B0A8', old), skin: gi + k, crown: g.crown !== false || promo > 0.6,
        bob: active ? beat * 5 : 0, step: active ? Math.sin(S.T * Math.PI / L.BEAT + k) : 0, bag: gi === 2 && k === 1,
      }));
    }
  };
  groups.forEach((g, gi) => drawGroup(g, gi));
  // 第一位少年走進來
  const walk = prog(t, S.cue(1) - 0.6, 1.4);
  if (walk > 0 && walk < 1) { const [tx, ty] = pos(0, 0, 3); person(ctx, lerp(-60, tx, E.out(walk)), ty + 0, 0.66, { look: 'modern', shirt: '#4A90A8', skin: 0, step: Math.sin(t * 12), bob: Math.abs(Math.sin(t * 12)) * 4 }); }
  // 晉升後，新的一批少年加入最低一階
  const nb = prog(t, S.cue(5) - 0.2, 0.6);
  if (nb > 0) for (let k = 0; k < 3; k++) { const st = STEP(0), run = t > S.cue(6) && t < S.cue(7); alpha(ctx, prog(t, S.cue(5) - 0.2 + k * 0.2, 0.5), () => person(ctx, st.x + 165 + (k - 1) * 92 + (run ? Math.sin(t * 2.2 + k * 2) * 26 : 0), st.top, 0.66, { crown: false, skin: k + 1, bob: run ? Math.abs(Math.sin(t * 9 + k)) * 6 : 0, step: run ? Math.sin(t * 9 + k) : 0 })); }

  // ---- 文字與標註 ----
  txt(ctx, '年齡階級', 480, 210, { size: 110, serif: true, color: C.red, a: win(t, 2.9, S.cue(1) + 0.2, 0.5) });
  txt(ctx, '了解豐年祭的鑰匙', 480, 310, { size: 44, color: C.ink, a: win(t, S.cue(0) + 0.6, S.cue(1) + 0.2, 0.5) });
  const head = (s, a, sub = '', sa = 1) => { txt(ctx, s, 110, 190, { size: 66, align: 'left', a }); if (sub) txt(ctx, sub, 112, 268, { size: 38, align: 'left', color: C.grey, bold: false, a: a * sa }); };
  head('十幾歲，加入年齡組織', S.seg(1), '部落裡的男子都要參加');
  head('同一個階級', S.seg(2), '年紀相近的同伴：一起訓練、一起工作');
  head('每個階級，都有自己的名字', S.seg(3), '這個名字會一輩子跟著成員');
  head('每隔幾年，全體晉升一級', S.seg(4), '責任也跟著改變');
  head('不同階級，不同責任', S.seg(5));
  head('豐年祭', S.seg(8), '年齡階級 集合・訓練・晉級 的時刻');
  head('清楚的規矩', S.seg(9), '每個人都知道自己的位置');
  head('秩序與傳承', S.seg(10, 99), '就在這套制度裡運轉');
  // 第 2 句：把同一階級圈起來
  const ring = win(t, S.cue(2) + 1.8, S.cue(3) - 0.2, 0.5);
  if (ring > 0) { const st = STEP(0); alpha(ctx, ring, () => { rr(ctx, st.x + 18, st.top - 190, 294, 200, 40); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 30; ctx.stroke(); ctx.setLineDash([]); }); }
  // 第 3 句：每一階的名字旗
  const fl = S.seg(3);
  if (fl > 0) groups.forEach((g, gi) => { const st = STEP(g.step), p = prog(t, S.cue(3) + 0.5 + gi * 0.35, 0.5), y = st.top - 250 - gi * 6; pop(ctx, st.x + 165, y, p * fl, () => { const col = [C.teal, C.orange, C.red, C.black][gi]; rr(ctx, st.x + 75, y - 30, 180, 60, 14); ctx.fillStyle = col; ctx.fill(); poly(ctx, [[st.x + 155, y + 30], [st.x + 175, y + 30], [st.x + 165, y + 46]], col); txt(ctx, '階級名', st.x + 165, y + 1, { size: 34, color: C.white }); }); });
  // 第 4 句：向上的箭頭
  const up = S.seg(4);
  if (up > 0) for (let i = 0; i < 4; i++) { const a = STEP(i), b = STEP(i + 1), p = prog(t, S.cue(4) + 0.6 + i * 0.15, 0.6); alpha(ctx, up * p, () => { const x1 = a.x + 300, y1 = a.top - 250, x2 = b.x + 30, y2 = b.top - 250; ctx.strokeStyle = C.orange; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 70, x2, y2); ctx.stroke(); poly(ctx, [[x2 + 16, y2 + 4], [x2 - 14, y2 - 14], [x2 - 6, y2 + 18]], C.orange); }); }
  // 第 5 句：三種責任
  const roles = [[0, '跑腿・勞務', '最年輕的階級', S.cue(5) + 0.3, C.teal], [2, '部落的主力', '青壯年', S.cue(5) + 3.4, C.red], [4, '受人敬重', '長者', S.cue(5) + 5.6, C.black]];
  const ra = S.seg(5);
  if (ra > 0) roles.forEach(([i, a, b, at, col]) => { const st = STEP(i), p = prog(t, at, 0.5), y = st.top - 300; pop(ctx, st.x + 165, y, p * ra, () => { card(ctx, st.x + 20, y - 62, 290, 124, { r: 22 }); ctx.fillStyle = col; rr(ctx, st.x + 20, y - 62, 14, 124, 7); ctx.fill(); txt(ctx, a, st.x + 172, y - 18, { size: 42, color: col }); txt(ctx, b, st.x + 172, y + 32, { size: 30, color: C.grey, bold: false }); }); });
  // 第 6 句：Pakarongay
  const pk = S.seg(6);
  if (pk > 0) {
    alpha(ctx, pk * 0.55, () => { ctx.fillStyle = '#F4E8D2'; ctx.fillRect(480, 0, W - 480, H); });
    alpha(ctx, pk, () => { const st = STEP(0); ctx.beginPath(); ctx.arc(st.x + 165, st.top - 80, 190, 0, Math.PI * 2); ctx.strokeStyle = C.teal; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]); });
    termCard(ctx, 620, 150, 860, 330, 'Pakarongay', '巴卡路耐', prog(t, S.cue(6) + 0.6, 0.6) * pk, { accent: C.teal, romanSize: 110, zhSize: 50, sub: '一些部落對最年輕預備階級的稱呼' });
    pop(ctx, 1050, 590, prog(t, S.cue(6) + 4.6, 0.5) * pk, () => tag(ctx, '聽從所有哥哥們的指揮', 1050, 590, { size: 44, bg: C.teal, padX: 40, padY: 18 }));
  }
  // 第 7 句：mama no kapah
  const mk = S.seg(7);
  if (mk > 0) {
    const [lx, ly] = pos(2, 1, 3);
    alpha(ctx, mk, () => { ctx.beginPath(); ctx.arc(lx, ly - 90, 120, 0, Math.PI * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]); });
    termCard(ctx, 110, 150, 900, 330, 'mama no kapah', '媽媽努卡巴', prog(t, S.cue(7) + 0.5, 0.6) * mk, { accent: C.red, romanSize: 96, zhSize: 46, sub: '帶領青年的幹部' });
    pop(ctx, 560, 580, prog(t, S.cue(7) + 3.8, 0.5) * mk, () => tag(ctx, '青年之父', 560, 580, { size: 56, bg: C.red, padX: 48, padY: 20 }));
  }
  // 第 8 句：三個關鍵字
  const k8 = S.seg(8);
  if (k8 > 0) ['集合', '訓練', '晉級'].forEach((s, i) => pop(ctx, 220 + i * 250, 400, prog(t, S.cue(8) + 1.6 + i * 0.7, 0.5) * k8, () => tag(ctx, s, 220 + i * 250, 400, { size: 60, bg: [C.teal, C.orange, C.red][i], padX: 44, padY: 20 })));
  // 第 9 句：誰負責什麼
  const k9 = S.seg(9);
  if (k9 > 0) [['捕魚', 0], ['領唱', 1], ['座位', 2]].forEach(([s, i]) => pop(ctx, 250 + i * 290, 440, prog(t, S.cue(9) + 0.3 + i * 1.5, 0.5) * k9, () => {
    card(ctx, 120 + i * 290, 330, 260, 230, { r: 24 });
    if (i === 0) fish(ctx, 250, 410, 1.4, C.sea); if (i === 1) { note(ctx, 520, 410, 1.7, C.red); note(ctx, 580, 395, 1.2, C.gold); }
    if (i === 2) { rr(ctx, 780, 400, 100, 22, 8); ctx.fillStyle = C.wood; ctx.fill(); line(ctx, 795, 422, 790, 450, C.wood, 10); line(ctx, 865, 422, 870, 450, C.wood, 10); person(ctx, 830, 420, 0.5, { look: 'elder', hair: '#B8B0A8', sit: true, noShadow: true }); }
    txt(ctx, s, 250 + i * 290, 520, { size: 44, color: C.ink });
  }));
  // 第 10 句：照顧與服從
  const k10 = S.seg(10, 99);
  if (k10 > 0) {
    const a = STEP(0), b = STEP(4), p1 = prog(t, S.cue(10) + 0.3, 1.0), p2 = prog(t, S.cue(10) + 2.0, 1.0);
    alpha(ctx, k10 * p1, () => { ctx.strokeStyle = C.teal; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x + 320, a.top - 330); ctx.quadraticCurveTo(900, 250, b.x - 20, b.top - 330); ctx.stroke(); poly(ctx, [[b.x + 6, b.top - 334], [b.x - 30, b.top - 350], [b.x - 24, b.top - 312]], C.teal); tag(ctx, '晚輩服從長輩', 900, 258, { size: 40, bg: C.teal, padX: 30, padY: 14 }); });
    alpha(ctx, k10 * p2, () => { ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(b.x - 20, b.top - 250); ctx.quadraticCurveTo(920, 400, a.x + 330, a.top - 250); ctx.stroke(); poly(ctx, [[a.x + 304, a.top - 246], [a.x + 340, a.top - 268], [a.x + 340, a.top - 230]], C.red); tag(ctx, '長輩照顧晚輩', 850, 436, { size: 40, bg: C.red, padX: 30, padY: 14 }); });
  }
}

// ---------------------------------------------------------------- 祭典的準備
function village(c, t, o = {}) {
  const { skyStops = L.SKY.day, sunY = 200 } = o;
  sky(c, skyStops, 700); sun(c, 1560, sunY, 54);
  cloud(c, 330 + t * 6, 170, 1.2); cloud(c, 1060 + t * 4, 120, 0.8, 0.7);
  mountain(c, 620, 200, '#8DBAC2', 1.9, t * 2); mountain(c, 680, 150, '#5E9A8E', 3.7, t * 3); mountain(c, 720, 80, '#3F7F63', 6.1, t * 4);
  ground(c, 730, '#86BA62', 8, 3); ground(c, 800, '#D8C08A', 6, 7);
}
function shelter(c, x, y, p) {
  // 竹棚：四根柱子與屋頂依序搭起
  const posts = [-260, -90, 90, 260];
  posts.forEach((dx, i) => { const q = E.out(prog(p, i * 0.15, 0.25)); if (q > 0) line(c, x + dx, y, x + dx, y - 250 * q, '#B88C4A', 16); });
  const roof = E.out(prog(p, 0.6, 0.25));
  if (roof > 0) alpha(c, roof, () => { poly(c, [[x - 320, y - 240], [x + 320, y - 240], [x + 270, y - 330 - 10 * roof], [x - 270, y - 330 - 10 * roof]], C.straw); for (let i = -5; i <= 5; i++) line(c, x + i * 54, y - 242, x + i * 46, y - 334, C.strawDark, 4); line(c, x - 322, y - 240, x + 322, y - 240, '#8A5A33', 12); });
  const flags = prog(p, 0.85, 0.15);
  if (flags > 0) alpha(c, flags, () => band(c, x - 250, y - 236, 500, 20));
}
function plate(c, x, y, w, color = '#FFFFFF') { ell(c, x, y, w, w * 0.3, '#D9CBB2'); ell(c, x, y - 5, w * 0.94, w * 0.27, color); }
function greens(c, x, y, s, t = 0, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.3 + Math.sin(t * 1.5 + i) * 0.04, len = (70 + r() * 40) * s, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; line(c, x, y, ex, ey, '#4E8F4A', 5 * s); c.save(); c.translate(ex, ey); c.rotate(a + Math.PI / 2); ell(c, 0, 0, 13 * s, 26 * s, i % 2 ? '#74B25C' : '#5FA24E'); c.restore(); }
}
function prep(ctx, t, S) {
  // A：整理祭場、搭棚架（第 0–1 句）
  S.layer(S.seg(0, 1), c => {
    village(c, t); house(c, 220, 800, 1.1); house(c, 1730, 790, 1.0); palm(c, 60, 830, 0.95, t, 1); palm(c, 1880, 840, 1.0, t, 3);
    const p = prog(t, 3.0, S.end(1) - 4.5);
    shelter(c, 960, 860, p);
    // 扛著竹子的青年
    const wx = lerp(1700, 1240, E.io(prog(t, 3.0, 6.0))), st = Math.sin(t * 8), walking = prog(t, 3.0, 6.0) < 1;
    c.save(); line(c, wx - 150, 860 - 140, wx + 150, 860 - 152, '#B88C4A', 14); c.restore();
    person(c, wx - 90, 870, 0.95, { crown: false, skin: 1, armR: [30, -150], armL: [-34, -86], step: walking ? st : 0, bob: walking ? Math.abs(st) * 3 : 0 });
    person(c, wx + 90, 874, 0.95, { crown: false, skin: 2, armL: [-30, -150], armR: [34, -86], step: walking ? -st : 0, bob: walking ? Math.abs(st) * 3 : 0 });
    // 掃地的青年
    const sw = Math.sin(t * 3.2);
    person(c, 520, 900, 1.0, { crown: false, skin: 0, armL: [-16 + sw * 16, -70], armR: [26 + sw * 16, -96] });
    line(c, 520 + (26 + sw * 16), 900 - 110, 520 - 50 + sw * 34, 900 - 4, '#8A5A33', 7); poly(c, [[470 + sw * 34 - 22, 902], [470 + sw * 34 + 22, 896], [470 + sw * 34 + 8, 872], [470 + sw * 34 - 12, 876]], C.straw);
    tag(c, '整理祭場', 520, 640, { size: 42, bg: C.teal, a: prog(t, S.cue(1) + 0.6, 0.5), padX: 30, padY: 14 });
    tag(c, '搭建棚架', 960, 470, { size: 42, bg: C.red, a: prog(t, S.cue(1) + 1.9, 0.5), padX: 30, padY: 14 });
    txt(c, '整個部落都動了起來', W / 2, 230, { size: 80, serif: true, color: C.ink, a: win(t, S.cue(0), S.cue(1) + 0.3, 0.5), stroke: 'rgba(255,255,255,0.75)', sw: 12 });
  });
  // B：捕魚（第 2 句）
  S.layer(S.seg(2), c => {
    sky(c, L.SKY.day, 560); sun(c, 380, 190, 54); cloud(c, 900 + t * 5, 150, 1.1); mountain(c, 520, 170, '#8DBAC2', 2.4, t * 2); mountain(c, 560, 110, '#5E9A8E', 4.2, t * 3);
    sea(c, 540, H, t, '#63BBD2', '#1E7FA3', 0.6);
    const xs = [520, 760, 1000];
    // 漁網
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(560, 700 + i * 12); c.quadraticCurveTo(760, 760 + i * 16 + Math.sin(t * 2) * 8, 960, 700 + i * 12); c.stroke(); }
    for (let i = 0; i <= 10; i++) { const x = 560 + i * 40; line(c, x, 700, x, 796 + Math.sin(i / 10 * Math.PI) * 60, 'rgba(255,255,255,0.7)', 2.5); }
    xs.forEach((x, i) => person(c, x, 800 + Math.sin(t * 1.4 + i) * 4, 1.05, { crown: false, skin: i, noShadow: true, armL: [-44, -96], armR: [44, -96] }));
    alpha(c, 0.55, () => { c.fillStyle = '#3FA0C0'; c.fillRect(380, 770, 780, 60); });
    for (let i = 0; i < 5; i++) { const ph = (t * 0.45 + i * 0.21) % 1, x = 620 + i * 80, y = 760 - Math.sin(ph * Math.PI) * 150; alpha(c, Math.sin(ph * Math.PI), () => fish(c, x, y, 0.8, i % 2 ? '#F2B33D' : '#F6EBD9', -1.1 + ph * 2.2)); }
    txt(c, '祭典前的捕魚，也是一種儀式', 760, 250, { size: 54, color: C.ink, a: prog(t, S.cue(2) + 0.3, 0.6), stroke: 'rgba(255,255,255,0.8)', sw: 10 });
    pop(c, 1500, 600, prog(t, S.cue(2) + 3.6, 0.6), () => {
      card(c, 1250, 380, 500, 440);
      fish(c, 1500, 540, 2.2, '#9CC7D6'); c.beginPath(); c.arc(1500, 540, 122, 0, Math.PI * 2); c.strokeStyle = C.red; c.lineWidth = 16; c.stroke(); line(c, 1414, 454, 1586, 626, C.red, 16);
      txt(c, '祭典期間不吃魚', 1500, 720, { size: 50, color: C.red }); txt(c, '許多部落的禁忌', 1500, 778, { size: 30, color: C.grey, bold: false });
    });
  });
  // C：酒、糯米、toron（第 3 句）＋傳統滋味（第 4–6 句）
  const table = (c) => { paper(c, t, '#F1E2C6'); c.fillStyle = '#9A6A3C'; rr(c, 120, 760, W - 240, 60, 16); c.fill(); c.fillStyle = '#7C5129'; c.fillRect(220, 820, 40, 240); c.fillRect(W - 260, 820, 40, 240); };
  S.layer(S.seg(3), c => {
    table(c);
    txt(c, '家家戶戶，準備酒和糯米', W / 2, 200, { size: 66, serif: true, a: prog(t, S.cue(3) + 0.2, 0.5) });
    pop(c, 420, 640, prog(t, S.cue(3) + 0.8, 0.5), () => { jar(c, 420, 760, 2.4); tag(c, '酒', 420, 890, { size: 46, bg: C.black, padX: 34, padY: 12 }); });
    pop(c, 900, 640, prog(t, S.cue(3) + 1.5, 0.5), () => {
      // 蒸糯米的木桶
      poly(c, [[790, 560], [1010, 560], [990, 760], [810, 760]], '#B98958'); for (let i = 0; i < 3; i++) line(c, 800 + i * 3, 610 + i * 50, 1000 - i * 3, 610 + i * 50, '#7C5129', 6);
      ell(c, 900, 560, 110, 26, '#FFFDF4'); for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.33) % 1; alpha(c, (1 - ph) * 0.6, () => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(850 + i * 50, 540 - ph * 60); c.quadraticCurveTo(830 + i * 50, 500 - ph * 60, 852 + i * 50, 460 - ph * 60); c.stroke(); }); }
      tag(c, '糯米', 900, 890, { size: 46, bg: C.black, padX: 34, padY: 12 });
    });
    pop(c, 1420, 640, prog(t, S.cue(3) + 2.4, 0.5), () => {
      // 杵臼搗 toron
      const hit = Math.abs(Math.sin(S.T * Math.PI / L.BEAT));
      poly(c, [[1300, 620], [1540, 620], [1500, 760], [1340, 760]], '#8A5A33'); ell(c, 1420, 620, 120, 28, '#6B4226'); ell(c, 1420, 624, 86, 18, '#FFFDF4');
      c.save(); c.translate(1420, 600 - hit * 110); rr(c, -14, -250, 28, 250, 12); c.fillStyle = '#C9A26B'; c.fill(); rr(c, -24, -40, 48, 46, 14); c.fillStyle = '#B98958'; c.fill(); c.restore();
      tag(c, 'toron　都倫（糯米糕）', 1420, 890, { size: 42, bg: C.red, padX: 30, padY: 14 });
    });
  });
  S.layer(S.seg(4, 6), c => {
    table(c);
    const big = S.seg(6);
    txt(c, '阿美族的傳統滋味', W / 2, 190, { size: 66, serif: true, a: 1 - big });
    const dishes = [['siraw', '希撈｜醃豬肉', S.cue(5) + 0.2], ['hakhak', '哈克哈克｜糯米飯', S.cue(5) + 2.2], ['野菜', '山野與海岸的食材', S.cue(5) + 4.4]];
    dishes.forEach((d, i) => {
      const x = 400 + i * 560, p = prog(t, d[2], 0.5);
      pop(c, x, 600, p, () => {
        plate(c, x, 730, 190);
        if (i === 0) for (let k = 0; k < 5; k++) { c.save(); c.translate(x - 100 + k * 50, 706 - (k % 2) * 10); c.rotate(-0.3); rr(c, -34, -16, 68, 32, 10); c.fillStyle = '#E9A0A0'; c.fill(); rr(c, -34, -16, 68, 9, 5); c.fillStyle = '#FBE9DC'; c.fill(); c.restore(); }
        if (i === 1) { c.beginPath(); c.ellipse(x, 712, 130, 70, 0, Math.PI, 0); c.fillStyle = '#FFFDF4'; c.fill(); const r = rng(5); for (let k = 0; k < 40; k++) ell(c, x - 110 + r() * 220, 712 - r() * 56, 5, 2.6, '#EDE5CF', r() * 3); }
        if (i === 2) { greens(c, x - 70, 730, 1.3, t, 2); greens(c, x + 10, 736, 1.5, t, 5); greens(c, x + 86, 730, 1.2, t, 8); }
        alpha(c, 1 - big, () => { txt(c, d[0], x, 380, { size: i === 2 ? 76 : 84, color: [C.red, C.orange, C.green][i], serif: true }); txt(c, d[1], x, 462, { size: 34, color: C.ink }); });
      });
    });
    if (big > 0) {
      txt(c, '「吃草的民族」', W / 2, 300, { size: 130, serif: true, color: C.green, a: big * prog(t, S.cue(6) + 3.0, 0.6) });
      txt(c, '族人的自我調侃：很懂得利用山野和海岸的食材', W / 2, 420, { size: 40, color: C.ink, a: big * prog(t, S.cue(6) + 0.4, 0.6) });
      for (let i = 0; i < 12; i++) { const gp = prog(t, S.cue(6) + 0.3 + i * 0.2, 0.6); alpha(c, big, () => greens(c, 200 + i * 140, 760, 0.9 * E.out(gp), t, i + 20)); }
    }
  });
  // D：趕回家鄉（第 7 句）
  S.layer(S.seg(7), c => {
    village(c, t, { skyStops: skyMix('day', 'dusk', 0.45), sunY: 330 }); house(c, 330, 800, 1.15, { light: 0.6 }); house(c, 620, 780, 0.9, { light: 0.6 }); palm(c, 110, 830, 1.0, t, 1);
    const st = Math.sin(t * 8), q = E.out(prog(t, S.cue(7) - 0.4, 5.5));
    [0, 1, 2].forEach(i => person(c, lerp(2000 + i * 150, 1150 + i * 150, q), 900 + i * 10, 1.05, { look: 'modern', g: i === 1 ? 'f' : 'm', shirt: ['#4A90A8', '#E8743B', '#6B8E5A'][i], skin: i, flip: -1, step: q < 0.98 ? st * (i % 2 ? -1 : 1) : 0, bob: q < 0.98 ? Math.abs(st) * 3 : 0 }));
    const wv = Math.sin(t * 7) * 18;
    person(c, 800, 890, 1.05, { g: 'f', look: 'elder', hair: '#B8B0A8', skin: 1, armR: [56 + wv * 0.3, -190 + Math.abs(wv) * 0.4] });
    person(c, 910, 900, 0.7, { skin: 2, crown: false, armR: [50 + wv * 0.3, -180] });
    txt(c, '外地的族人，趕回家鄉', W / 2, 220, { size: 76, serif: true, color: C.ink, a: prog(t, S.cue(7) + 0.3, 0.6), stroke: 'rgba(255,255,255,0.7)', sw: 12 });
  });
  // E：備妥服飾，等待第一個夜晚（第 8 句）
  S.layer(S.seg(8, 99), c => {
    const n = E.io(prog(t, S.cue(8) + 0.5, 4.5));
    sky(c, skyMix('dusk', 'night', n), 800); stars(c, t, 110, 5, 560, n);
    circle(c, 1540, 230, 70, mix('#F8D9A0', '#FFF6D8', n)); alpha(c, 0.9, () => circle(c, 1570, 212, 62, mix('#B5547A', '#0D1B33', n) ));
    mountain(c, 700, 190, mix('#5B4A78', '#14233B', n), 2.2); mountain(c, 760, 110, mix('#3F3D69', '#0C182B', n), 4.9);
    ground(c, 800, mix('#4A5A48', '#101C1F', n), 8, 3);
    // 鋪在草蓆上的服飾
    c.fillStyle = '#E9D7AE'; rr(c, 330, 560, 1260, 380, 30); c.fill(); band(c, 330, 560, 1260, 22); band(c, 330, 918, 1260, 22);
    const p = i => prog(t, S.cue(8) + 0.3 + i * 0.5, 0.5);
    pop(c, 560, 760, p(0), () => { for (let i = -3; i <= 3; i++) feather(c, 560 + i * 34, 720 - (3 - Math.abs(i)) * 8, 1.0, i * 0.2); rr(c, 430, 790, 260, 44, 16); c.fillStyle = C.red; c.fill(); for (let i = -4; i <= 4; i++) circle(c, 560 + i * 26, 812, 7, C.gold); });
    pop(c, 960, 760, p(1), () => bagIcon(c, 960, 770, 0.95));
    pop(c, 1360, 760, p(2), () => { rr(c, 1240, 690, 240, 110, 36); c.fillStyle = C.red; c.fill(); for (let i = -4; i <= 4; i++) circle(c, 1360 + i * 24, 760, 8, i % 2 ? C.gold : C.white); line(c, 1262, 720, 1458, 720, C.black, 7); for (let i = -3; i <= 3; i++) circle(c, 1360 + i * 34, 684 - (3 - Math.abs(i)) * 5, 20, C.white); for (const k of [-1, 1]) { line(c, 1360 + k * 124, 780, 1360 + k * 130, 880, C.gold, 5); circle(c, 1360 + k * 131, 890, 14, C.white); } });
    txt(c, '等待祭典的第一個夜晚', W / 2, 330, { size: 84, serif: true, color: C.white, a: prog(t, S.cue(8) + 1.4, 0.8) });
  });
}

// ---------------------------------------------------------------- 迎靈・宴靈・送靈
function orbs(c, t, n, dir, a, seed = 3) {
  // 祖靈的光點：dir=1 由天而降，dir=-1 向上飛升
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x0 = 300 + r() * 1320, sp = 0.07 + r() * 0.05, ph = (t * sp + r()) % 1, y = dir > 0 ? lerp(60, 560, ph) : lerp(620, 40, ph), x = x0 + Math.sin(t * 0.8 + i * 1.7) * 40;
    alpha(c, a * Math.sin(ph * Math.PI), () => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, 'rgba(255,240,190,0.9)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120); c.restore(); circle(c, x, y, 7, '#FFFBE8'); });
  }
}
function ritual(ctx, t, S) {
  const names = ['迎靈', '宴靈', '送靈'], cols = [C.navy, C.red, C.orange], subs = ['迎接祖靈', '款待祖靈', '送走祖靈'];
  // 第 0 句：三個階段
  S.layer(S.seg(0), c => {
    paper(c, t);
    txt(c, '傳統豐年祭的三個階段', W / 2, 220, { size: 76, serif: true, a: prog(t, S.cue(0) + 0.2, 0.5) });
    names.forEach((n, i) => {
      const x = 430 + i * 530, p = prog(t, S.cue(0) + 3.4 + i * 0.95, 0.5);
      pop(c, x, 580, p, () => {
        circle(c, x, 560, 190, cols[i]); c.strokeStyle = C.gold; c.lineWidth = 6; c.beginPath(); c.arc(x, 560, 168, 0, Math.PI * 2); c.stroke();
        txt(c, n, x, 540, { size: 110, color: C.white, serif: true }); txt(c, subs[i], x, 640, { size: 38, color: C.cream });
        tag(c, ['第一個夜晚', '接下來幾天', '最後一天'][i], x, 810, { size: 36, bg: C.black, padX: 28, padY: 12 });
      });
      if (i < 2) alpha(c, prog(t, S.cue(0) + 4.0 + i * 0.95, 0.5), () => { line(c, x + 215, 560, x + 300, 560, C.ink, 10); poly(c, [[x + 322, 560], [x + 292, 542], [x + 292, 578]], C.ink); });
    });
  });
  // 迎靈（第 1–2 句）
  S.layer(S.seg(1, 2), c => {
    sky(c, L.SKY.night, 760); stars(c, t, 150, 12, 600);
    circle(c, 1580, 190, 64, '#FFF6D8'); circle(c, 1608, 174, 58, '#0A1528');
    mountain(c, 660, 210, '#142640', 2.2); mountain(c, 720, 130, '#0E1C30', 4.4);
    ground(c, 700, '#3E4A3A', 8, 2);
    c.save(); danceCircle(c, W / 2, 800, 560, 16, S.T, { ky: 0.22, s: 0.95, rot: 0.06, sing: 1, make: i => ({ g: 'm', skin: i }) }); c.restore();
    nightTint(c, 0.5, '#1A2A5C');
    fire(c, W / 2, 800, 1.25, t);
    orbs(c, t, 14, 1, prog(t, S.cue(2) + 1.0, 1.5));
    tag(c, '只有男子參加（許多部落的傳統）', W / 2, 330, { size: 40, bg: 'rgba(0,0,0,0.55)', padX: 34, padY: 14, a: win(t, S.cue(1) + 3.0, S.cue(2) + 0.4, 0.5) });
    txt(c, '迎接祖靈和神靈來到部落', W / 2, 330, { size: 52, color: '#FFE9B0', a: prog(t, S.cue(2) + 2.6, 0.7) });
  });
  // 宴靈（第 3–4 句）
  S.layer(S.seg(3, 4), c => {
    village(c, t); shelter(c, 960, 700, 1);
    // 棚下的長者與酒甕
    [-150, 0, 150].forEach((dx, i) => person(c, 960 + dx, 700, 0.85, { look: 'elder', hair: '#B8B0A8', g: i === 1 ? 'f' : 'm', sit: true, skin: i })); jar(c, 1200, 706, 0.9); jar(c, 720, 706, 0.8, '#7C4A28');
    const men = []; for (let i = 0; i < 9; i++) men.push({ x: 320 + i * 160, y: 860, s: 1.0, g: 'm', skin: i });
    danceLine(c, men, S.T, { sing: 1 });
    const join = prog(t, S.cue(4) - 0.2, 1.2);
    if (join > 0) { const fam = []; for (let i = 0; i < 10; i++) fam.push({ x: 240 + i * 160, y: 950, s: i % 3 === 2 ? 0.72 : 1.08, g: i % 3 === 2 ? (i % 2 ? 'm' : 'f') : 'f', skin: i + 1, crown: i % 3 !== 2 }); alpha(c, join, () => danceLine(c, fam, S.T, { sing: 1, phase: 0.5 })); }
    txt(c, '用歌舞和美食款待祖靈', W / 2, 250, { size: 60, color: C.ink, a: win(t, S.cue(3) + 2.2, S.cue(4) + 0.3, 0.5), stroke: 'rgba(255,255,255,0.8)', sw: 10 });
    txt(c, '婦女、孩子和親友陸續加入', W / 2, 250, { size: 60, color: C.red, a: prog(t, S.cue(4) + 0.5, 0.5), stroke: 'rgba(255,255,255,0.85)', sw: 10 });
  });
  // 送靈（第 5 句）
  S.layer(S.seg(5), c => {
    sky(c, L.SKY.dusk, 760); sun(c, 960, 640, 80, '#FFD98A', 3.4);
    cloud(c, 420 + t * 5, 210, 1.2, 0.6, '#F7C9B0'); cloud(c, 1460 + t * 4, 280, 0.9, 0.5, '#F7C9B0');
    mountain(c, 700, 180, '#5B4A78', 2.9); mountain(c, 750, 110, '#3F3D69', 5.3);
    ground(c, 760, '#4E5A44', 8, 2);
    const women = []; for (let i = 0; i < 11; i++) women.push({ x: 260 + i * 140, y: 900 - Math.sin(i / 10 * Math.PI) * 50, s: 1.05, g: 'f', skin: i, back: false });
    danceLine(c, women, S.T, { sing: 1 });
    orbs(c, t, 16, -1, prog(t, S.cue(5) + 3.0, 1.5), 8);
    txt(c, '多半由婦女以歌舞送走祖靈', W / 2, 250, { size: 58, color: C.white, a: prog(t, S.cue(5) + 2.4, 0.6), stroke: 'rgba(60,20,60,0.5)', sw: 10 });
  });
  // 上方的階段指示（第 1–5 句）
  const hud = win(t, S.cue(1) - 0.2, S.cue(6) - 0.1, 0.5);
  if (hud > 0) {
    const cur = t < S.cue(3) ? 0 : t < S.cue(5) ? 1 : 2;
    names.forEach((n, i) => { const x = W / 2 - 300 + i * 300, on = i === cur; alpha(ctx, hud * (on ? 1 : 0.7), () => { rr(ctx, x - 125, 110, 250, 84, 42); ctx.fillStyle = on ? C.gold : 'rgba(20,16,14,0.6)'; ctx.fill(); txt(ctx, n, x, 153, { size: 50, color: on ? C.black : '#E8DCC6' }); }); if (i < 2) alpha(ctx, hud * 0.9, () => poly(ctx, [[x + 162, 152], [x + 140, 138], [x + 140, 166]], '#E8DCC6')); });
  }
  // Pakelang（第 6–7 句）
  S.layer(S.seg(6, 7), c => {
    sky(c, L.SKY.day, 520); sun(c, 1500, 190, 54); cloud(c, 500 + t * 5, 160, 1.1); mountain(c, 500, 170, '#8DBAC2', 3.3, t * 2); mountain(c, 540, 110, '#5E9A8E', 5.6, t * 3);
    sea(c, 520, 760, t, '#63BBD2', '#2A8EB0', 0.6);
    ground(c, 750, '#E3CFA0', 10, 4);
    // 水裡捕魚的人
    [1180, 1400].forEach((x, i) => person(c, x, 690 + Math.sin(t * 1.4 + i) * 4, 0.9, { crown: false, skin: i + 1, noShadow: true, armL: [-44, -100], armR: [44, -100] }));
    alpha(c, 0.6, () => { c.fillStyle = '#4AA7C6'; c.fillRect(1080, 660, 440, 50); });
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.3) % 1; alpha(c, Math.sin(ph * Math.PI), () => fish(c, 1240 + i * 70, 650 - Math.sin(ph * Math.PI) * 120, 0.7, '#F2B33D', -1 + ph * 2)); }
    // 岸邊圍著鍋子吃魚
    fire(c, 620, 900, 0.5, t, { glow: 0.25 }); ell(c, 620, 838, 80, 22, '#3A3230'); c.fillStyle = '#3A3230'; c.beginPath(); c.ellipse(620, 838, 80, 56, 0, 0, Math.PI); c.fill(); ell(c, 620, 834, 66, 15, '#D8E8E0');
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.33) % 1; alpha(c, (1 - ph) * 0.5, () => circle(c, 590 + i * 30, 800 - ph * 90, 12 + ph * 14, '#FFFFFF')); }
    [[380, 0], [860, 1], [500, 2], [760, 3]].forEach(([x, i]) => person(c, x, i < 2 ? 930 : 960, 1.0, { crown: false, skin: i, sit: true, g: i === 3 ? 'f' : 'm', look: i === 2 ? 'elder' : 'hualien', hair: i === 2 ? '#B8B0A8' : '#1E1917', flip: x < 620 ? 1 : -1 }));
    termCard(c, 110, 130, 700, 300, 'Pakelang', '巴歌浪', prog(t, S.cue(6) + 0.6, 0.6), { accent: C.sea, romanSize: 110, zhSize: 50 });
    const q = prog(t, S.cue(7) + 3.0, 0.6);
    pop(c, 1380, 300, q, () => { card(c, 1060, 220, 640, 160); txt(c, '告一段落', 1220, 300, { size: 52, color: C.sea }); line(c, 1350, 300, 1410, 300, C.ink, 8); poly(c, [[1430, 300], [1404, 284], [1404, 316]], C.ink); txt(c, '回到日常', 1560, 300, { size: 52, color: C.red }); });
  });
  // 結語（第 8 句）
  S.layer(S.seg(8, 99), c => {
    paper(c, t);
    txt(c, '每個部落的流程不完全相同', W / 2, 260, { size: 64, color: C.ink, a: prog(t, S.cue(8) + 0.2, 0.6) });
    names.forEach((n, i) => { const x = 560 + i * 400, p = prog(t, S.cue(8) + 0.5 + i * 0.3, 0.5); pop(c, x, 480, p, () => { circle(c, x, 480, 110, cols[i]); txt(c, n, x, 482, { size: 64, color: C.white, serif: true }); }); });
    txt(c, '敬天、敬祖的心意，是一樣的', W / 2, 720, { size: 88, color: C.red, serif: true, a: prog(t, S.cue(8) + 3.0, 0.7) });
  });
}

// ---------------------------------------------------------------- 歌與舞
function dance(ctx, t, S) {
  const night = E.io(prog(t, S.cue(3) + 1.6, 4.0)), out = E.io(prog(t, S.cue(10) - 0.6, 3.2));
  // 場地
  sky(ctx, skyMix('day', 'night', night), 700); stars(ctx, t, 130, 21, 520, night);
  alpha(ctx, 1 - night, () => { sun(ctx, lerp(1500, 1750, prog(t, 0, S.cue(3) + 3)), lerp(200, 330, prog(t, 0, S.cue(3) + 3)), 54); cloud(ctx, 380 + t * 5, 170, 1.2); cloud(ctx, 1160 + t * 4, 130, 0.8, 0.7); });
  alpha(ctx, night, () => { circle(ctx, 320, 200, 60, '#FFF6D8'); circle(ctx, 346, 184, 54, '#0C1830'); });
  mountain(ctx, 560, 190, mix('#8DBAC2', '#142640', night), 1.7); mountain(ctx, 610, 130, mix('#5E9A8E', '#0E1C30', night), 3.9);
  ground(ctx, 600, mix('#86BA62', '#3E4A3A', night), 8, 3);
  // 鏡頭：最後一句拉遠
  const zoom = lerp(1, 0.74, out);
  ctx.save(); ctx.translate(W / 2, 740); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -740);
  const cx = W / 2, cy = 740;
  ell(ctx, W / 2, 760, 760 + 330 * out, 230 + 110 * out, mix('#D8C08A', '#6A5E48', night));
  if (out > 0.02) alpha(ctx, out, () => danceCircle(ctx, cx, cy - 10, 900, 30, S.T, { ky: 0.3, s: 0.84, rot: -0.04, sing: 1, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i, look: i % 5 === 0 ? 'taitung' : 'hualien' }) }));
  // 中央：長者與酒甕／夜裡的火堆
  const eld = prog(t, S.cue(2) - 0.2, 0.8);
  const back = c2 => danceCircle(c2, cx, cy, 540, 20, S.T, { ky: 0.3, s: 0.92, rot: 0.05, sing: t > S.cue(1) ? 1 : 0.4, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i, look: i % 6 === 3 ? 'taitung' : 'hualien' }) });
  back(ctx);
  if (eld > 0) alpha(ctx, eld * (1 - night * 0.0), () => { [-130, 0, 130].forEach((dx, i) => person(ctx, cx + dx, cy + 26 + (i === 1 ? 14 : 0), 0.88, { look: 'elder', hair: '#B8B0A8', g: i === 2 ? 'f' : 'm', sit: true, skin: i })); jar(ctx, cx + 235, cy + 36, 0.7); });
  ctx.restore();
  nightTint(ctx, 0.5 * night, '#1A2A5C');
  if (night > 0.02) { ctx.save(); ctx.translate(W / 2, 740); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -740); alpha(ctx, night, () => fire(ctx, cx - 250, cy + 40, 0.75, t, { glow: 1.1 })); ctx.restore(); }

  // ---- 文字與標註 ----
  const T2 = (s, y, a, o = {}) => txt(ctx, s, W / 2, y, Object.assign({ size: 64, color: night > 0.5 ? C.white : C.ink, a, stroke: night > 0.5 ? 'rgba(0,0,20,0.5)' : 'rgba(255,255,255,0.8)', sw: 10 }, o));
  T2('歌舞，是豐年祭的靈魂', 250, win(t, S.cue(0) - 0.1, S.cue(1) + 0.2, 0.5), { size: 92, serif: true });
  T2('手牽著手，圍成圓圈', 230, S.seg(1), { size: 72 });
  const l1 = S.seg(1);
  if (l1 > 0) { alpha(ctx, l1 * prog(t, S.cue(1) + 2.6, 0.6), () => { ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.setLineDash([24, 16]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(cx, cy - 80, 640, 250, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }); T2('隨著節奏，一步一步移動', 320, l1 * prog(t, S.cue(1) + 2.8, 0.5), { size: 44 }); }
  const l2 = S.seg(2);
  if (l2 > 0) { tag(ctx, '長者：坐在中央', cx, cy - 190, { size: 40, bg: C.black, a: l2 * prog(t, S.cue(2) + 0.5, 0.5), padX: 30, padY: 14 }); tag(ctx, '青年：在外圍唱跳', 330, 560, { size: 40, bg: C.red, a: l2 * prog(t, S.cue(2) + 2.6, 0.5), padX: 30, padY: 14 }); }
  const l3 = S.seg(3);
  if (l3 > 0) { T2('從白天，跳到深夜', 230, l3, { size: 76 }); T2('考驗體力，也考驗意志', 322, l3 * prog(t, S.cue(3) + 4.2, 0.6), { size: 46 }); }
  // 領唱與應答（第 4–5 句）
  const l4 = S.seg(4, 5);
  if (l4 > 0) {
    const cyc = ((t - S.cue(4)) % 3.0) / 3.0, lead = cyc < 0.45, pulse = lead ? cyc / 0.45 : (cyc - 0.5) / 0.5;
    alpha(ctx, l4, () => {
      person(ctx, 250, 930, 1.55, { look: 'elder', hair: '#8A8580', skin: 1, sing: lead ? 1 : 0, armR: [50, -150], bag: true });
      if (lead) for (let i = 0; i < 3; i++) wave(ctx, 290, 690, 70 + i * 50 + pulse * 40, -0.9, 0.5, C.gold, 10, (1 - pulse) * 0.95);
      else if (pulse > 0) for (let i = 0; i < 4; i++) wave(ctx, cx, cy - 60, 420 + i * 60 + pulse * 60, Math.PI * 1.1, Math.PI * 1.9, '#FF8A70', 10, (1 - pulse) * 0.9);
      tag(ctx, '領唱', 250, 590, { size: 48, bg: lead ? C.gold : 'rgba(0,0,0,0.5)', fg: lead ? C.black : C.white, padX: 34, padY: 14 });
      tag(ctx, '眾人應答', cx + 430, 340, { size: 48, bg: !lead ? C.red : 'rgba(0,0,0,0.5)', padX: 34, padY: 14 });
    });
    T2('一個人領唱，眾人應答', 210, l4, { size: 64 });
    tag(ctx, '通常是熟悉歌謠的長輩或幹部', 560, 500, { size: 38, bg: 'rgba(0,0,0,0.6)', a: l4 * prog(t, S.cue(5) + 0.6, 0.5), padX: 28, padY: 14 });
  }
  // 襯詞（第 6 句）
  const l6 = S.seg(6);
  if (l6 > 0) {
    T2('襯詞', 220, l6, { size: 84, serif: true }); T2('沒有字面意義的音節，卻承載最深的情感', 310, l6 * prog(t, S.cue(6) + 1.6, 0.6), { size: 42 });
    const syl = ['ho', 'hay', 'yan', 'ha', 'hi', 'yo', 'ho', 'hay', 'yan'], r = rng(13);
    syl.forEach((s, i) => { const ph = (t * 0.2 + i / syl.length + r() * 0.1) % 1, x = 260 + i * 175 + Math.sin(t + i) * 30, y = 700 - ph * 330; alpha(ctx, l6 * Math.sin(ph * Math.PI), () => { circle(ctx, x, y, 58, i % 3 === 0 ? C.gold : i % 3 === 1 ? C.red : '#FFFFFF'); txt(ctx, s, x, y, { size: 44, color: i % 3 === 1 ? C.white : C.black, serif: true }); }); });
  }
  // 不是表演（第 7–8 句）
  const l7 = S.seg(7);
  if (l7 > 0) pop(ctx, W / 2, 300, prog(t, S.cue(7) + 0.2, 0.5) * l7, () => { card(ctx, W / 2 - 330, 200, 660, 200, { fill: 'rgba(20,16,14,0.82)', shadow: false }); txt(ctx, '不是表演', W / 2, 290, { size: 110, color: C.white, serif: true }); line(ctx, W / 2 - 230, 372, W / 2 + 230, 372, C.red, 10); });
  const l8 = S.seg(8);
  if (l8 > 0) [['祈禱', C.gold, C.black], ['訓練', C.red, C.white], ['和祖靈說話', C.teal, C.white]].forEach(([s, bg, fg], i) => pop(ctx, [470, 800, 1260][i], 280, prog(t, S.cue(8) + [0.3, 1.6, 2.9][i], 0.5) * l8, () => tag(ctx, s, [470, 800, 1260][i], 280, { size: 68, bg, fg, padX: 50, padY: 24 })));
  // 只在豐年祭期間吟唱（第 9 句）
  const l9 = S.seg(9);
  if (l9 > 0) pop(ctx, W / 2, 290, prog(t, S.cue(9) + 0.3, 0.5) * l9, () => {
    card(ctx, W / 2 - 520, 180, 1040, 230, { fill: 'rgba(20,16,14,0.82)', shadow: false });
    note(ctx, W / 2 - 420, 290, 2.2, C.gold);
    // 鎖頭
    ctx.strokeStyle = C.gold; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(W / 2 - 300, 268, 30, Math.PI, 0); ctx.stroke(); rr(ctx, W / 2 - 346, 268, 92, 74, 14); ctx.fillStyle = C.gold; ctx.fill(); circle(ctx, W / 2 - 300, 300, 10, C.black);
    txt(ctx, '許多祭典歌謠', W / 2 + 120, 258, { size: 56, color: C.white }); txt(ctx, '只在豐年祭期間吟唱', W / 2 + 120, 336, { size: 56, color: C.gold });
  });
  T2('把每一個人都牽在一起', 190, prog(t, S.cue(10) + 2.0, 0.8), { size: 76, serif: true, color: C.white, stroke: 'rgba(0,0,20,0.5)' });
}

module.exports = { age, prep, ritual, dance };
