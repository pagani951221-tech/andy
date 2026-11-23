// 場景 1–4：片頭、認識阿美族、豐年祭是什麼、什麼時候舉行
const L = require('../lib');
const { W, H, C, clamp, lerp, prog, E, win, rng, mix, alpha, rr, circle, ell, line, poly, txt, measure, pop, card, tag, band, sky, skyMix, sun, cloud, mountain, sea, ground, field, house, palm, person, danceLine, taiwan, fish, note, jar, wave, paper, termCard, check } = L;

// 東海岸的岬角：從畫面左側延伸入海
function headland(ctx, x1, top, base, color, seed) {
  ctx.beginPath(); ctx.moveTo(-20, base);
  for (let x = -20; x <= x1; x += 14) { const p = clamp(x / x1); ctx.lineTo(x, base - top * Math.pow(1 - p, 0.75) * (0.86 + 0.14 * Math.sin(x * 0.011 + seed)) - Math.sin(x * 0.04 + seed) * 5 * (1 - p)); }
  ctx.lineTo(x1, base); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

function coast(ctx, t, o = {}) {
  // 共用的東海岸風景：p=0 黎明、p=1 白天
  const { p = 0, sunY = 520, fieldKind = 'rice', lights = 0, wind = 0 } = o;
  sky(ctx, skyMix('dawn', 'day', p), 640);
  sun(ctx, 1290, sunY, 62, mix('#FFD98A', '#FFF3C4', p));
  cloud(ctx, 380 + t * 6, 170, 1.3, 0.75, mix('#FFD9C2', '#FFFFFF', p)); cloud(ctx, 1560 + t * 4, 240, 0.9, 0.6, mix('#FFD9C2', '#FFFFFF', p)); cloud(ctx, 980 + t * 8, 110, 0.7, 0.5, mix('#FFD9C2', '#FFFFFF', p));
  sea(ctx, 600, 830, t, mix('#E79A7A', '#57B4CF', p), mix('#2E5878', '#176489', p), 0.55);
  // 太陽在海面的倒影
  alpha(ctx, 0.35, () => { const g = ctx.createLinearGradient(0, 600, 0, 830); g.addColorStop(0, '#FFE9A8'); g.addColorStop(1, 'rgba(255,233,168,0)'); ctx.fillStyle = g; poly(ctx, [[1250, 600], [1330, 600], [1470, 830], [1110, 830]]); ctx.fill(); });
  headland(ctx, 1180, 250, 612, mix('#7C6B9A', '#8FB4C4', p), 1.2);
  headland(ctx, 900, 330, 640, mix('#5F5486', '#5E9A8E', p), 2.6);
  headland(ctx, 620, 420, 700, mix('#3F3D69', '#3F7F63', p), 4.1);
  // 陸地與稻田
  ground(ctx, 800, mix('#3E5A45', '#6FAE5A', p), 14, 2);
  ground(ctx, 860, mix('#34503C', '#5E9F52', p), 8, 5);
  house(ctx, 250, 842, 0.9, { light: lights }); house(ctx, 470, 826, 0.7, { light: lights }); house(ctx, 96, 868, 0.75, { light: lights });
  palm(ctx, 610, 850, 0.8, t, 1); palm(ctx, 30, 880, 1.0, t, 2.3); palm(ctx, 1830, 900, 1.05, t, 4);
  field(ctx, 660, 1900, 900, 1085, t, fieldKind, 11, 1.1);
  if (wind > 0) {
    const r = rng(5); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = 150 + r() * 520, sp = 500 + r() * 300, x = ((t * sp + r() * 2600) % 2600) - 400, len = 220 + r() * 200;
      alpha(ctx, wind * 0.55, () => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + len * 0.3, y - 26, x + len * 0.6, y + 22, x + len, y - 6); ctx.stroke(); });
    }
  }
}

function open(ctx, t, S) {
  const k = 1 + 0.07 * prog(t, 0, S.dur), p = E.io(prog(t, 1, 20));
  ctx.save(); ctx.translate(W / 2, H * 0.6); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.6);
  coast(ctx, t, { p, sunY: lerp(596, 380, E.out(prog(t, 0, 24))), lights: 1 - p, wind: win(t, S.cue(0) - 0.4, S.end(0) + 0.6, 0.5) });
  // 歌聲：從部落飄起的音符
  const na = win(t, S.cue(1) + 2.6, S.cue(3) + 4, 0.8);
  if (na > 0) { const r = rng(21); for (let i = 0; i < 11; i++) { const life = (t * 0.16 + r()) % 1, x = 120 + r() * 520 + Math.sin(t * 1.2 + i) * 22, y = 800 - life * 420, sz = 0.9 + r() * 0.5; alpha(ctx, na * (1 - life) * 0.9, () => note(ctx, x, y, sz, '#FFFFFF', Math.sin(t + i) * 0.25)); } }
  ctx.restore();

  // 片頭標題
  const a = win(t, 1.0, S.cue(0) - 0.5, 0.7);
  if (a > 0) {
    alpha(ctx, a * 0.34, () => { ctx.fillStyle = '#1A1024'; ctx.fillRect(0, 0, W, H); });
    const up = (1 - E.out(prog(t, 1.0, 1.2))) * 40;
    txt(ctx, 'ILISIN', W / 2, 330 + up, { size: 58, color: C.gold, ls: 30, a });
    alpha(ctx, a, () => band(ctx, W / 2 - 330, 384 + up, 660, 20, { shift: t * 30 }));
    txt(ctx, '阿美族豐年祭', W / 2, 520 + up, { size: 176, color: C.white, serif: true, a, stroke: 'rgba(60,10,10,0.55)', sw: 14 });
    alpha(ctx, a, () => band(ctx, W / 2 - 330, 640 + up, 660, 20, { shift: -t * 30 }));
    txt(ctx, '太平洋岸的年度祭典', W / 2, 716 + up, { size: 52, color: C.cream, ls: 10, a: a * prog(t, 1.8, 0.8) });
  }
  // 「豐年祭」字卡
  const b = win(t, S.cue(2) + 1.6, S.dur + 5, 0.6);
  if (b > 0) {
    const e = E.back(prog(t, S.cue(2) + 1.6, 0.7));
    ctx.save(); ctx.translate(W / 2, 380); ctx.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    alpha(ctx, b * 0.9, () => { rr(ctx, -430, -150, 860, 300, 30); ctx.fillStyle = C.red; ctx.fill(); band(ctx, -430, -150, 860, 26, { bg: C.black, c1: C.gold, c2: C.red, shift: t * 30 }); band(ctx, -430, 124, 860, 26, { bg: C.black, c1: C.gold, c2: C.red, shift: -t * 30 }); });
    txt(ctx, '豐年祭', 0, -16, { size: 170, color: C.white, serif: true, a: b, ls: 16 });
    txt(ctx, '阿美族一年中最重要的祭典', 0, 92, { size: 40, color: C.cream, a: b });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- 認識阿美族
function people(ctx, t, S) {
  paper(ctx, t);
  const mapIn = E.io(prog(t, 0.6, 2.2));
  // 海
  alpha(ctx, mapIn, () => { rr(ctx, 90, 110, 600, 840, 40); ctx.fillStyle = '#CFE6EA'; ctx.fill(); });
  const amis = E.io(prog(t, S.cue(1) - 0.2, 2.4));
  const P = taiwan(ctx, 170, 150, 222, { draw: mapIn, fill: prog(t, 1.6, 1.2), amis });
  txt(ctx, '太平洋', 610, 560, { size: 30, color: '#5C97A6', a: mapIn * 0.9, bold: false });
  txt(ctx, '臺灣海峽', 165, 430, { size: 26, color: '#5C97A6', a: mapIn * 0.9, bold: false });
  const city = (lon, lat, name, at, dx, dy) => { const [x, y] = P(lon, lat), p = prog(t, at, 0.5); pop(ctx, x, y, p, () => { circle(ctx, x, y, 11, C.white); circle(ctx, x, y, 7, C.black); }); tag(ctx, name, x + dx, y + dy, { size: 30, bg: C.black, a: p, padX: 18, padY: 8 }); };
  city(121.6, 23.98, '花蓮', S.cue(1) + 1.0, 78, -8); city(121.14, 22.76, '臺東', S.cue(1) + 1.5, 82, 6); city(120.75, 22.0, '恆春半島', S.cue(1) + 6.3, -112, 14);
  // 「北方」箭頭
  const na = win(t, S.cue(3) + 1.6, S.cue(4) + 0.2, 0.5);
  if (na > 0) {
    const [x1, y1] = P(121.42, 22.5), [x2, y2] = P(121.98, 23.5), q = E.out(prog(t, S.cue(3) + 1.8, 1.4));
    alpha(ctx, na, () => {
      const ex = lerp(x1, x2, q), ey = lerp(y1, y2, q); line(ctx, x1, y1, ex, ey, C.teal, 10);
      const ang = Math.atan2(y2 - y1, x2 - x1); ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang); poly(ctx, [[26, 0], [-8, -18], [-8, 18]], C.teal); ctx.restore();
      tag(ctx, '卑南族', x1 + 40, y1 + 44, { size: 28, bg: C.teal, padX: 18, padY: 8 });
      txt(ctx, '北', x2 + 44, y2 - 6, { size: 46, color: C.teal, a: q });
    });
  }

  // 右側資訊區
  const RX = 1260;
  // 0：人口
  S.layer(S.seg(0), c => {
    const q = E.out(prog(t, S.cue(0) + 0.3, 2.4));
    txt(c, '臺灣人口最多的原住民族', RX, 250, { size: 56, color: C.ink });
    txt(c, '約', RX - 330, 470, { size: 70, color: C.ink });
    txt(c, (23.5 * q).toFixed(1), RX - 40, 440, { size: 250, color: C.red, serif: true });
    txt(c, '萬人', RX + 330, 470, { size: 80, color: C.ink });
    // 每 10 位原住民族人中，約 4 位是阿美族
    for (let i = 0; i < 10; i++) { const on = i < 4 && prog(t, S.cue(0) + 2.6 + i * 0.12, 0.3) > 0; person(c, RX - 315 + i * 70, 760, 0.52, { look: on ? 'hualien' : 'modern', shirt: '#CDBFA8', pants: '#B5A791', hair: on ? '#1E1917' : '#A89A86', skin: on ? i : 2, crown: on, g: i % 2 ? 'f' : 'm', noShadow: true }); }
    txt(c, '約占全臺原住民族人口的 37%（2025 年底）', RX, 820, { size: 32, color: C.grey, bold: false, a: prog(t, S.cue(0) + 3.2, 0.6) });
  });
  // 1：分布
  S.layer(S.seg(1), c => {
    txt(c, '主要分布', RX, 240, { size: 56 });
    const items = [['花東縱谷', '中央山脈與海岸山脈之間', C.green], ['東海岸', '面向太平洋的海岸線', C.sea], ['恆春半島', '屏東的最南端', C.orange]];
    items.forEach((it, i) => { const p = prog(t, S.cue(1) + 2.2 + i * 2.0, 0.5), y = 350 + i * 170; pop(c, RX, y + 60, p, () => { card(c, RX - 400, y, 800, 130); circle(c, RX - 330, y + 65, 30, it[2]); txt(c, it[0], RX - 270, y + 46, { size: 48, align: 'left' }); txt(c, it[1], RX - 270, y + 98, { size: 30, align: 'left', color: C.grey, bold: false }); }); });
  });
  // 2：Pangcah
  S.layer(S.seg(2), c => {
    txt(c, '族人的自稱', RX, 250, { size: 50, color: C.grey });
    termCard(c, RX - 380, 320, 760, 300, 'Pangcah', '邦查', prog(t, S.cue(2) + 0.4, 0.6), { romanSize: 130, zhSize: 54 });
    const p2 = prog(t, S.cue(2) + 3.2, 0.5), p3 = prog(t, S.cue(2) + 4.6, 0.5);
    pop(c, RX - 200, 740, p2, () => tag(c, '人', RX - 200, 740, { size: 64, bg: C.red, padX: 60, padY: 22 }));
    pop(c, RX + 170, 740, p3, () => tag(c, '同族的人', RX + 170, 740, { size: 64, bg: C.black, padX: 44, padY: 22 }));
  });
  // 3：Amis
  S.layer(S.seg(3), c => {
    txt(c, '「阿美」的由來', RX, 250, { size: 50, color: C.grey });
    termCard(c, RX - 380, 320, 760, 300, "'Amis", '阿美', prog(t, S.cue(3) + 0.3, 0.6), { romanSize: 130, zhSize: 54, accent: C.teal });
    const p2 = prog(t, S.cue(3) + 2.4, 0.5);
    pop(c, RX, 730, p2, () => tag(c, '北方', RX, 730, { size: 64, bg: C.teal, padX: 60, padY: 22 }));
    txt(c, '一般認為是南方的卑南族對他們的稱呼', RX, 830, { size: 32, color: C.grey, bold: false, a: prog(t, S.cue(3) + 4.2, 0.6) });
  });
  // 4：山與海
  S.layer(S.seg(4), c => {
    txt(c, '靠山面海的生活', RX, 240, { size: 56 });
    const p1 = prog(t, S.cue(4) + 0.5, 0.6), p2 = prog(t, S.cue(4) + 2.6, 0.6);
    pop(c, RX - 210, 560, p1, () => {
      card(c, RX - 400, 330, 380, 470); c.save(); rr(c, RX - 400, 330, 380, 300, 26); c.clip(); c.fillStyle = '#BFE0C8'; c.fillRect(RX - 400, 330, 380, 300); mountain(c, 560, 90, '#5E9A6E', 2, 0, RX - 400, RX - 20, 630); field(c, RX - 380, RX - 30, 600, 640, t, 'rice', 4, 1.3); c.restore();
      txt(c, '農耕', RX - 210, 690, { size: 60, color: C.green }); txt(c, '小米・稻米', RX - 210, 754, { size: 32, color: C.grey, bold: false });
    });
    pop(c, RX + 210, 560, p2, () => {
      card(c, RX + 20, 330, 380, 470); c.save(); rr(c, RX + 20, 330, 380, 300, 26); c.clip(); c.fillStyle = '#9DD2E2'; c.fillRect(RX + 20, 330, 380, 300); c.fillStyle = '#2C86A8'; c.fillRect(RX + 20, 470, 380, 160);
      fish(c, RX + 140 + Math.sin(t * 1.4) * 20, 540, 1.1, '#F2B33D'); fish(c, RX + 290 + Math.sin(t * 1.1 + 2) * 16, 590, 0.8, '#F6EBD9', 0, -1); fish(c, RX + 250, 500 + Math.sin(t * 2) * 6, 0.6, '#FFFFFF'); c.restore();
      txt(c, '漁撈', RX + 210, 690, { size: 60, color: C.sea }); txt(c, '溪流・海洋', RX + 210, 754, { size: 32, color: C.grey, bold: false });
    });
  });
  // 5：母系社會與年齡組織
  S.layer(S.seg(5), c => {
    txt(c, '部落的兩個支柱', RX, 240, { size: 56 });
    const p1 = prog(t, S.cue(5) + 0.5, 0.6), p2 = prog(t, S.cue(5) + 5.0, 0.6);
    pop(c, RX - 210, 560, p1, () => {
      card(c, RX - 400, 330, 380, 470); house(c, RX - 250, 610, 0.75); person(c, RX - 120, 620, 0.85, { g: 'f', look: 'elder', skin: 1 }); person(c, RX - 60, 626, 0.55, { g: 'f', skin: 2 });
      txt(c, '家', RX - 210, 690, { size: 60, color: C.red }); txt(c, '母系傳承', RX - 210, 754, { size: 36, color: C.ink });
    });
    pop(c, RX + 210, 560, p2, () => {
      card(c, RX + 20, 330, 380, 470); [0, 1, 2].forEach(i => person(c, RX + 110 + i * 100, 620, 0.78, { skin: i, bob: Math.abs(Math.sin(t * 2 + i)) * 3 }));
      txt(c, '部落', RX + 210, 690, { size: 60, color: C.black }); txt(c, '男子年齡組織', RX + 210, 754, { size: 36, color: C.ink });
    });
  });
  // 6：豐年祭把一切凝聚在一起
  S.layer(S.seg(6, 99), c => {
    const p = E.back(prog(t, S.cue(6) + 0.2, 0.8)), cx = RX, cy = 530;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + t * 0.4; alpha(c, prog(t, S.cue(6) + 0.5, 0.6), () => circle(c, cx + Math.cos(a) * 330, cy + Math.sin(a) * 330, i % 2 ? 9 : 14, i % 3 === 0 ? C.gold : i % 3 === 1 ? C.red : C.black)); }
    c.save(); c.translate(cx, cy); c.scale(p, p); circle(c, 0, 0, 260, C.red); circle(c, 0, 0, 226, null); c.strokeStyle = C.gold; c.lineWidth = 6; c.stroke();
    txt(c, '豐年祭', 0, -14, { size: 130, color: C.white, serif: true }); txt(c, '凝聚整個部落', 0, 96, { size: 40, color: C.cream }); c.restore();
  });
}

// ---------------------------------------------------------------- 豐年祭是什麼
function what(ctx, t, S) {
  // A：名稱（第 0–1 句）
  S.layer(S.seg(0, 1), c => {
    paper(c, t);
    txt(c, '豐年祭的名字', W / 2, 200, { size: 76, serif: true, color: C.ink, a: prog(t, 2.6, 0.6) });
    txt(c, '不同地區、不同部落，稱呼不一樣', W / 2, 286, { size: 38, color: C.grey, bold: false, a: prog(t, S.cue(0) + 0.6, 0.6) });
    const names = [['Ilisin', '伊利信', C.red], ['Malalikit', '馬拉利基', C.teal], ["Kiloma'an", '基魯馬安', C.orange]];
    const at = [S.cue(1) + 0.3, S.cue(1) + 1.5, S.cue(1) + 3.1];
    names.forEach((n, i) => termCard(c, 190 + i * 530, 390, 480, 380, n[0], n[1], prog(t, at[i], 0.6), { accent: n[2], romanSize: 84, zhSize: 50 }));
    // 尚未唸到名字時先出現三個空位
    names.forEach((n, i) => alpha(c, (1 - prog(t, at[i], 0.3)) * prog(t, S.cue(0) + 1.2 + i * 0.3, 0.5) * 0.5, () => { rr(c, 190 + i * 530, 390, 480, 380, 28); c.strokeStyle = C.grey; c.lineWidth = 4; c.setLineDash([16, 14]); c.stroke(); c.setLineDash([]); txt(c, '？', 430 + i * 530, 580, { size: 120, color: C.grey }); }));
  });
  // B：小米 → 水稻（第 2–3 句）
  S.layer(S.seg(2, 3), c => {
    sky(c, L.SKY.day, 700); sun(c, 1500, 210, 56);
    cloud(c, 400 + t * 7, 180, 1.2); cloud(c, 1100 + t * 5, 120, 0.8, 0.7);
    mountain(c, 640, 190, '#8DBAC2', 1.3, t * 2); mountain(c, 690, 150, '#5E9A8E', 3.1, t * 4); mountain(c, 740, 90, '#3F7F63', 5.2, t * 6);
    ground(c, 760, '#7CB45E', 10, 3);
    const toRice = E.io(prog(t, S.cue(3) + 0.4, 1.6));
    alpha(c, 1 - toRice, () => field(c, -40, W + 40, 800, 1090, t, 'millet', 8, 1.25));
    alpha(c, toRice, () => field(c, -40, W + 40, 800, 1090, t, 'rice', 9, 1.25));
    // 祖靈的光
    const sp = win(t, S.cue(2) + 5.0, S.cue(3) + 0.3, 0.8);
    if (sp > 0) {
      alpha(c, sp * 0.5, () => { for (let i = 0; i < 5; i++) { const x = 500 + i * 230; const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(255,244,200,0.9)'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; poly(c, [[x - 30, 0], [x + 30, 0], [x + 150 + Math.sin(t + i) * 30, 760], [x - 150 + Math.sin(t + i) * 30, 760]]); c.fill(); } });
      const r = rng(4); for (let i = 0; i < 18; i++) { const x = 300 + r() * 1300, y = 200 + r() * 420 + Math.sin(t * 0.8 + i) * 18; alpha(c, sp * (0.5 + 0.5 * Math.sin(t * 2 + i)), () => { circle(c, x, y, 16, 'rgba(255,246,210,0.35)'); circle(c, x, y, 6, '#FFF8DC'); }); }
    }
    // 感謝的族人（背對觀眾，雙手舉起）
    const pa = prog(t, S.cue(2) + 3.6, 0.8), lift = E.io(prog(t, S.cue(2) + 5.2, 1.2)) * (1 - prog(t, S.cue(3), 0.8));
    alpha(c, pa, () => [[760, 0.95, 'm'], [900, 1.05, 'f'], [1050, 1.0, 'm'], [1190, 0.92, 'f']].forEach(([x, s, g], i) => person(c, x, 890, s, { g, back: true, skin: i, armL: [-36 - lift * 14, -84 - lift * 120], armR: [36 + lift * 14, -84 - lift * 120] })));
    const lab = toRice > 0.5 ? '水稻' : '小米';
    tag(c, lab, 250, 250, { size: 64, bg: toRice > 0.5 ? C.green : C.orange, padX: 44, padY: 18, a: prog(t, S.cue(2) + 1.0, 0.5) });
    txt(c, toRice > 0.5 ? '後來改種水稻，祭典移到稻米收割之後' : '早期的主食，收成後感謝祖靈與神靈', 250 - 110, 340, { size: 34, color: C.ink, align: 'left', a: prog(t, S.cue(2) + 1.4, 0.5), stroke: 'rgba(255,255,255,0.8)', sw: 8 });
  });
  // C：阿美族的新年（第 4–5 句）
  S.layer(S.seg(4, 5), c => {
    paper(c, t, '#F3E6CF');
    const cx = W / 2, cy = 560, R = 270;
    txt(c, '豐年祭 ＝ 阿美族的新年', cx, 150, { size: 64, serif: true, a: prog(t, S.cue(4) + 2.6, 0.6) });
    c.lineCap = 'round';
    c.strokeStyle = '#E3D2AE'; c.lineWidth = 44; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    const oldP = E.io(prog(t, S.cue(4) - 0.4, S.cue(5) - S.cue(4) + 0.6)), newP = E.io(prog(t, S.cue(5) + 2.2, 3.2));
    // 舊的一年：整圈走完；新的一年：重新從頂端開始
    if (newP <= 0) { c.strokeStyle = C.grey; c.lineWidth = 44; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, oldP)); c.stroke(); }
    else { c.strokeStyle = '#CBBFA9'; c.lineWidth = 44; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke(); c.strokeStyle = C.red; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.3 * newP); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI * 2; line(c, cx + Math.cos(a) * (R - 50), cy + Math.sin(a) * (R - 50), cx + Math.cos(a) * (R - 36), cy + Math.sin(a) * (R - 36), C.grey, 4); }
    const ang = -Math.PI / 2 + Math.PI * 2 * (newP > 0 ? 0.3 * newP : oldP);
    sun(c, cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 30, '#FFD25E', 2.2);
    // 頂端的豐年祭標記
    pop(c, cx, cy - R, prog(t, S.cue(4) + 0.4, 0.6), () => { circle(c, cx, cy - R - 2, 54, C.red); L.fire(c, cx, cy - R + 26, 0.3, t, { glow: 0 }); });
    const oa = win(t, S.cue(5) - 0.2, S.cue(6), 0.5), nw = prog(t, S.cue(5) + 2.4, 0.6);
    txt(c, '舊的一年', cx - 560, cy - 30, { size: 66, color: C.grey, a: oa }); txt(c, '在這裡結束', cx - 560, cy + 50, { size: 40, color: C.grey, bold: false, a: oa });
    txt(c, '新的一年', cx + 560, cy - 30, { size: 66, color: C.red, a: nw }); txt(c, '從這裡開始', cx + 560, cy + 50, { size: 40, color: C.red, bold: false, a: nw });
    txt(c, '過年', cx, cy + 6, { size: 150, color: C.ink, serif: true, a: prog(t, S.cue(4) + 3.4, 0.6) });
  });
  // D：部落的大集合（第 6 句）
  S.layer(S.seg(6, 99), c => {
    paper(c, t);
    txt(c, '部落的大集合', W / 2, 210, { size: 76, serif: true, a: prog(t, S.cue(6) + 0.2, 0.5) });
    const items = [['感謝', '謝謝祖靈與神靈', C.red], ['祈福', '祈求來年平安豐收', C.orange], ['教育', '長輩教導晚輩', C.teal], ['團聚', '族人回到部落', C.green]];
    items.forEach((it, i) => {
      const x = 210 + i * 390, p = prog(t, S.cue(6) + 3.0 + i * 0.75, 0.5);
      pop(c, x + 170, 570, p, () => {
        card(c, x, 330, 340, 480); circle(c, x + 170, 480, 100, it[2]);
        if (i === 0) jar(c, x + 170, 536, 1.1, '#F6EBD9');
        if (i === 1) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 0.5; line(c, x + 170 + Math.cos(a) * 52, 480 + Math.sin(a) * 52, x + 170 + Math.cos(a) * 76, 480 + Math.sin(a) * 76, C.cream, 8); } circle(c, x + 170, 480, 40, C.cream); }
        if (i === 2) { person(c, x + 140, 560, 0.72, { look: 'elder', hair: '#B8B0A8', noShadow: true }); person(c, x + 212, 562, 0.5, { skin: 2, noShadow: true, crown: false }); }
        if (i === 3) [0, 1, 2].forEach(k => person(c, x + 110 + k * 60, 558, 0.56, { g: k === 1 ? 'f' : 'm', skin: k, noShadow: true }));
        txt(c, it[0], x + 170, 660, { size: 72, color: it[2] }); txt(c, it[1], x + 170, 740, { size: 32, color: C.grey, bold: false });
      });
    });
  });
}

// ---------------------------------------------------------------- 什麼時候舉行
function when(ctx, t, S) {
  paper(ctx, t);
  alpha(ctx, prog(t, 0.4, 0.8), () => { rr(ctx, 90, 110, 600, 840, 40); ctx.fillStyle = '#CFE6EA'; ctx.fill(); });
  const P = taiwan(ctx, 170, 150, 222, { draw: prog(t, 0.4, 1.4), fill: prog(t, 0.8, 1.0), amis: 0.28 * prog(t, 1.2, 1) });
  // 沿著東部由南到北的部落光點
  const r = rng(77), dots = [];
  for (let i = 0; i < 16; i++) { const p = i / 15, lat = lerp(22.72, 24.02, p) + (r() - 0.5) * 0.03; const lon = lerp(121.12, 121.58, Math.pow(p, 0.9)) + (i % 2 ? 0.07 : -0.05) * (0.4 + r() * 0.6); dots.push([lon, lat, p]); }
  const sweepA = S.cue(1) + 1.6, sweepB = S.end(2) - 0.6;
  dots.forEach(([lon, lat, p], i) => {
    const [x, y] = P(lon, lat), on = prog(t, lerp(sweepA, sweepB, p), 0.4);
    alpha(ctx, prog(t, 2.2 + p * 0.5, 0.4), () => circle(ctx, x, y, 6, mix('#9C8F80', C.red, on)));
    if (on > 0) {
      const late = t > S.cue(5) - 0.5, ph = late ? (t * 0.7 + i * 0.37) % 1 : clamp((t - lerp(sweepA, sweepB, p)) / 1.4);
      alpha(ctx, (1 - ph) * 0.9, () => { ctx.beginPath(); ctx.arc(x, y, 8 + ph * 46, 0, Math.PI * 2); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.stroke(); });
      circle(ctx, x, y, 8, C.red);
    }
  });
  const mk = (lon, lat, name, dx, at) => { const [x, y] = P(lon, lat); tag(ctx, name, x + dx, y, { size: 30, bg: C.black, padX: 18, padY: 8, a: prog(t, at, 0.5) }); };
  mk(121.14, 22.76, '臺東', -86, S.cue(1) + 1.6); mk(121.6, 23.98, '花蓮', 92, S.cue(2) + 0.4);
  // 由南向北的箭頭
  const ar = win(t, S.cue(1) + 3.0, S.cue(3) + 0.5, 0.5);
  if (ar > 0) { const [x1, y1] = P(121.62, 22.72), [x2, y2] = P(121.98, 23.86), q = E.io(prog(t, S.cue(1) + 3.0, 3.5)); alpha(ctx, ar, () => { const ex = lerp(x1, x2, q), ey = lerp(y1, y2, q); line(ctx, x1, y1, ex, ey, C.orange, 10); const a = Math.atan2(y2 - y1, x2 - x1); ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); poly(ctx, [[26, 0], [-8, -18], [-8, 18]], C.orange); ctx.restore(); txt(ctx, '由南向北', x1 + 96, y1 + 50, { size: 30, color: C.orange }); }); }
  // 夏天的音符
  const na = win(t, S.cue(5) - 0.3, S.cue(6) + 0.3, 0.6);
  if (na > 0) { const q = rng(9); for (let i = 0; i < 9; i++) { const life = (t * 0.22 + q()) % 1, [x, y] = P(lerp(121.2, 121.7, q()), lerp(22.8, 24.0, q())); alpha(ctx, na * (1 - life), () => note(ctx, x + 40 + life * 60, y - life * 110, 0.9, C.red, Math.sin(t + i) * 0.3)); } }

  const RX = 1260;
  // 月份卡（第 1–2 句）
  const months = (c, hi, base) => ['7 月', '8 月', '9 月'].forEach((m, i) => {
    const x = RX - 390 + i * 270, on = hi[i];
    card(c, x, base, 240, 250, { fill: mix('#FCF6EA', '#C1272D', on * 0.92) }); c.save(); rr(c, x, base, 240, 250, 26); c.clip(); c.fillStyle = mix('#C1272D', '#221C1A', on); c.fillRect(x, base, 240, 54); c.restore();
    circle(c, x + 60, base + 27, 8, C.cream); circle(c, x + 180, base + 27, 8, C.cream);
    txt(c, m, x + 120, base + 150, { size: 96, color: mix('#2B2422', '#FFFFFF', on), serif: true });
  });
  S.layer(S.seg(0), c => {
    txt(c, '沒有統一的日期', RX, 250, { size: 64 });
    const p = prog(t, S.cue(0) + 1.2, 0.6);
    pop(c, RX, 560, p, () => {
      card(c, RX - 400, 340, 800, 440);
      [0, 1, 2, 3, 4].forEach(i => person(c, RX - 280 + i * 140, 640 + (i % 2) * 14, 1.05, { look: i === 2 ? 'elder' : 'hualien', hair: i === 2 ? '#B8B0A8' : '#1E1917', skin: i, sit: true, noShadow: true }));
      txt(c, '由每個部落自己開會決定', RX, 724, { size: 44, color: C.red });
    });
    pop(c, RX + 290, 350, prog(t, S.cue(0) + 2.2, 0.5), () => { card(c, RX + 200, 300, 190, 100, { fill: C.gold, r: 20 }); txt(c, '哪一天？', RX + 295, 351, { size: 38, color: C.black }); });
  });
  S.layer(S.seg(1, 2), c => {
    txt(c, '每年 7 月 ～ 9 月初', RX, 250, { size: 64 });
    const a = prog(t, S.cue(1) + 0.3, 1.0), b = prog(t, S.cue(2) - 0.1, 0.8), d = prog(t, S.cue(2) + 2.0, 0.8);
    months(c, [a * (1 - b * 0.55), b * (1 - d * 0.55), d], 360);
    const lab = [['從臺東開始', a], ['來到花蓮', b], ['月初結束', d]];
    lab.forEach(([s, p], i) => txt(c, s, RX - 270 + i * 270, 670, { size: 38, color: C.ink, a: p }));
    alpha(c, prog(t, S.cue(1) + 3.0, 0.6), () => { line(c, RX - 380, 760, RX + 360, 760, C.orange, 8); poly(c, [[RX + 392, 760], [RX + 356, 742], [RX + 356, 778]], C.orange); });
    txt(c, '臺東　→　花蓮', RX, 820, { size: 40, color: C.orange, a: prog(t, S.cue(1) + 3.2, 0.6) });
  });
  S.layer(S.seg(3), c => {
    txt(c, '舉行幾天？', RX, 250, { size: 64 });
    const days = clamp(Math.floor(1 + prog(t, S.cue(3) + 1.8, 2.4) * 6.99), 1, 7);
    txt(c, '1', RX - 290, 400, { size: 120, color: C.red, serif: true }); txt(c, '～', RX - 150, 400, { size: 80, color: C.ink }); txt(c, '7', RX - 20, 400, { size: 120, color: C.red, serif: true }); txt(c, '天', RX + 110, 410, { size: 80, color: C.ink });
    for (let i = 0; i < 7; i++) { const on = i < days; rr(c, RX - 392 + i * 114, 510, 100, 100, 20); c.fillStyle = on ? C.red : '#E3D2AE'; c.fill(); txt(c, String(i + 1), RX - 342 + i * 114, 562, { size: 50, color: on ? C.white : C.grey }); }
    const early = prog(t, S.cue(3) + 4.6, 0.6);
    txt(c, '早年甚至長達十幾天', RX, 700, { size: 44, color: C.ink, a: early });
    for (let i = 0; i < 14; i++) alpha(c, prog(t, S.cue(3) + 4.8 + i * 0.07, 0.3), () => { rr(c, RX - 392 + i * 57, 750, 46, 46, 10); c.fillStyle = i < 7 ? C.red : C.orange; c.fill(); });
  });
  S.layer(S.seg(4), c => {
    txt(c, '出發之前', RX, 250, { size: 64 });
    pop(c, RX, 560, prog(t, S.cue(4) + 0.4, 0.6), () => {
      card(c, RX - 400, 340, 800, 440, { border: C.gold });
      c.strokeStyle = C.ink; c.lineWidth = 16; c.beginPath(); c.arc(RX - 230, 520, 78, 0, Math.PI * 2); c.stroke(); line(c, RX - 174, 578, RX - 110, 644, C.ink, 22);
      txt(c, '？', RX - 230, 524, { size: 90, color: C.red });
      txt(c, '先查好', RX + 110, 470, { size: 70, color: C.ink }); txt(c, '當年的日期', RX + 110, 570, { size: 70, color: C.red });
      txt(c, '每個部落、每一年都可能不同', RX, 720, { size: 34, color: C.grey, bold: false });
    });
  });
  S.layer(S.seg(5), c => {
    txt(c, '整個夏天', RX, 250, { size: 64 });
    txt(c, '歌聲此起彼落', RX, 350, { size: 88, color: C.red, serif: true, a: prog(t, S.cue(5) + 0.8, 0.6) });
    for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i * 0.2) % 1; wave(c, RX, 860, 100 + ph * 420, Math.PI * 1.15, Math.PI * 1.85, i % 2 ? C.gold : C.red, 10, (1 - ph) * 0.8); }
    for (let i = 0; i < 6; i++) note(c, RX - 300 + i * 120, 620 + Math.sin(t * 2 + i * 1.1) * 36, 1.6, i % 2 ? C.red : C.ink, Math.sin(t * 1.5 + i) * 0.2);
    txt(c, '一個部落，接著一個部落', RX, 450, { size: 44, color: C.ink, a: prog(t, S.cue(5) + 3.0, 0.6) });
  });
  S.layer(S.seg(6, 99), c => {
    txt(c, '聯合豐年節', RX, 250, { size: 64 });
    txt(c, '有些縣市另外舉辦，各部落的族人齊聚一堂', RX, 330, { size: 34, color: C.grey, bold: false });
    card(c, RX - 440, 400, 880, 440, { fill: '#EFE0C4' });
    const list = []; for (let i = 0; i < 9; i++) list.push({ x: RX - 352 + i * 88, y: 780 + (i % 2) * 8, s: 0.82, g: i % 2 ? 'f' : 'm', look: i % 3 === 0 ? 'taitung' : 'hualien', skin: i });
    alpha(c, prog(t, S.cue(6) + 0.4, 0.8), () => danceLine(c, list, S.T, { sing: 1 }));
  });
}

module.exports = { open, people, what, when };
