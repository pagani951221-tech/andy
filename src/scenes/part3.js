// 場景 9–12：服飾與情人袋、參加祭典的禮儀、回家、片尾
const L = require('../lib');
const { W, H, C, clamp, lerp, prog, E, win, rng, mix, alpha, rr, circle, ell, line, poly, txt, measure, pop, card, tag, band, sky, skyMix, sun, cloud, stars, mountain, sea, ground, field, house, palm, fire, person, danceLine, danceCircle, note, jar, wave, paper, termCard, callout, cross, check, nightTint, betel, bagIcon } = L;

// ---------------------------------------------------------------- 服飾與情人袋
function attire(ctx, t, S) {
  paper(ctx, t, '#F4E8D2');
  // 人物站的圓台
  ell(ctx, 620, 912, 520, 60, '#E3D2AE');
  const SC = 2.55, MX = 410, FX = 830, FY = 900;
  const tt = E.io(prog(t, S.cue(3) - 0.4, 0.8)) * (1 - E.io(prog(t, S.cue(4) - 0.4, 0.8)));  // 臺東配色
  const bagOn = t > S.cue(4) - 0.2, sway = Math.sin(t * 1.4) * 0.6, inP = E.out(prog(t, 2.9, 0.8));
  const pair = look => c => { person(c, MX, FY, SC, { look, skin: 1, bag: bagOn, sway, bob: (1 - inP) * -20 }); person(c, FX, FY, SC, { g: 'f', look, skin: 0, sway }); };
  S.layer(inP * (1 - tt), pair('hualien')); S.layer(inP * tt, pair('taitung'));

  const RX = 1420;
  txt(ctx, '最正式的傳統服飾', RX, 300, { size: 72, serif: true, a: win(t, S.cue(0) + 0.3, S.cue(1) + 0.2, 0.5) });
  txt(ctx, '祭典上的盛裝', RX, 400, { size: 44, color: C.grey, a: win(t, S.cue(0) + 1.2, S.cue(1) + 0.2, 0.5) });
  const swatch = (cols, a) => cols.forEach((c, i) => alpha(ctx, a * prog(t - 0.15 * i, 0, 1), () => { rr(ctx, RX - cols.length * 55 + i * 110 + 10, 420, 90, 90, 20); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; ctx.stroke(); }));
  // 花蓮（第 1–2 句）
  const a1 = S.seg(1, 2);
  if (a1 > 0) {
    tag(ctx, '花蓮一帶', RX, 240, { size: 54, bg: C.red, a: a1, padX: 44, padY: 18 });
    txt(ctx, '以紅色為主', RX, 350, { size: 52, color: C.ink, a: a1 * prog(t, S.cue(1) + 0.8, 0.5) });
    if (t > S.cue(1) + 1.0) swatch([C.red, '#FFFFFF', C.black, C.gold], a1);
    const p2 = a1 * prog(t, S.cue(2) + 0.3, 0.6), p3 = a1 * prog(t, S.cue(2) + 3.0, 0.6);
    const lab = (x, s, p) => pop(ctx, x, 236, p, () => { tag(ctx, s, x, 236, { size: 38, bg: C.black, padX: 26, padY: 14 }); poly(ctx, [[x - 16, 268], [x + 16, 268], [x, 292]], C.black); });
    lab(MX, '潔白的羽毛頭冠', p2); lab(FX + 20, '絨球與珠串的頭飾', p3);
  }
  // 臺東（第 3 句）
  const a3 = S.seg(3);
  if (a3 > 0) {
    tag(ctx, '臺東一帶', RX, 240, { size: 54, bg: '#2A2326', a: a3, padX: 44, padY: 18 });
    txt(ctx, '配色更加多樣', RX, 350, { size: 52, color: C.ink, a: a3 * prog(t, S.cue(3) + 0.8, 0.5) });
    if (t > S.cue(3) + 1.0) swatch(['#2A2326', C.pink, '#3DB6B1', C.gold], a3);
    txt(ctx, '各部落都有自己的特色', RX, 640, { size: 46, color: C.red, a: a3 * prog(t, S.cue(3) + 2.6, 0.5) });
    txt(ctx, '（圖為示意，實際樣式依部落而異）', RX, 720, { size: 30, color: C.grey, bold: false, a: a3 * prog(t, S.cue(3) + 2.8, 0.5) });
  }
  // 情人袋（第 4–6 句）
  const a4 = S.seg(4, 6);
  if (a4 > 0) {
    const big = prog(t, S.cue(4) + 0.5, 0.6);
    callout(ctx, MX - SC * 30, FY - SC * 70, 150, 560, 'alofo', a4 * prog(t, S.cue(4) + 1.8, 0.5), { size: 44, color: C.teal });
    // 第 4 句：詞卡＋大袋子
    S.layer(a4 * (1 - prog(t, S.cue(5) - 0.3, 0.5)), c => {
      termCard(c, RX - 330, 170, 660, 290, 'alofo', '阿魯富', big, { accent: C.teal, romanSize: 120, zhSize: 50 });
      pop(c, RX, 720, prog(t, S.cue(4) + 1.2, 0.6), () => bagIcon(c, RX, 740, 1.15));
      pop(c, RX + 300, 620, prog(t, S.cue(4) + 3.6, 0.5), () => tag(c, '情人袋', RX + 300, 620, { size: 50, bg: C.red, padX: 34, padY: 16 }));
    });
    // 第 5 句：母親縫給孩子 → 定情信物
    S.layer(a4 * win(t, S.cue(5) - 0.2, S.cue(6) + 0.2, 0.5), c => {
      const p1 = prog(t, S.cue(5) + 0.3, 0.6), p2 = prog(t, S.cue(5) + 4.0, 0.6);
      pop(c, RX, 360, p1, () => {
        card(c, RX - 370, 170, 740, 330);
        person(c, RX - 190, 440, 1.0, { g: 'f', look: 'elder', skin: 1, armR: [62, -110], noShadow: true }); person(c, RX + 70, 444, 0.68, { skin: 2, crown: false, armL: [-62, -150], noShadow: true });
        bagIcon(c, RX - 60, 330 + Math.sin(t * 2) * 4, 0.3);
        txt(c, '母親為孩子', RX + 240, 300, { size: 40, color: C.ink }); txt(c, '縫製的背袋', RX + 240, 356, { size: 40, color: C.ink });
      });
      alpha(c, p2, () => { line(c, RX, 520, RX, 560, C.ink, 8); poly(c, [[RX, 580], [RX - 18, 554], [RX + 18, 554]], C.ink); });
      pop(c, RX, 740, p2, () => {
        card(c, RX - 370, 600, 740, 290);
        person(c, RX - 200, 850, 0.95, { skin: 1, bag: true, noShadow: true }); person(c, RX - 40, 850, 0.95, { g: 'f', skin: 0, noShadow: true });
        // 愛心
        const hx = RX - 120, hy = 640 + Math.sin(t * 3) * 5; c.fillStyle = C.red; c.beginPath(); c.moveTo(hx, hy + 22); c.bezierCurveTo(hx - 40, hy - 8, hx - 18, hy - 36, hx, hy - 14); c.bezierCurveTo(hx + 18, hy - 36, hx + 40, hy - 8, hx, hy + 22); c.fill();
        txt(c, '男女互贈的', RX + 200, 716, { size: 40, color: C.ink }); txt(c, '定情信物', RX + 200, 776, { size: 52, color: C.red });
      });
    });
    // 第 6 句：把檳榔放進情人袋
    S.layer(a4 * prog(t, S.cue(6) - 0.2, 0.5), c => {
      txt(c, '表達好感的方式', RX, 220, { size: 60, color: C.ink });
      txt(c, '在一些部落的祭典裡', RX, 296, { size: 36, color: C.grey, bold: false });
      bagIcon(c, RX - 60, 720, 1.25);
      const cyc = ((t - S.cue(6) - 2.2) % 2.6) / 2.6, on = t > S.cue(6) + 2.2;
      if (on) { const q = E.io(clamp(cyc / 0.7)), bx = lerp(RX + 330, RX - 60, q), by = lerp(430, 640, q) - Math.sin(q * Math.PI) * 130; alpha(c, cyc < 0.78 ? 1 : 1 - (cyc - 0.78) / 0.1, () => betel(c, bx, by, 1.9, q * 3)); }
      person(c, RX + 400, 900, 1.25, { g: 'f', skin: 0, armL: [-66, -170] });
      pop(c, RX + 150, 380, prog(t, S.cue(6) + 2.0, 0.5), () => tag(c, '檳榔', RX + 150, 380, { size: 44, bg: C.green, padX: 30, padY: 14 }));
    });
  }
  // 結語（第 7 句）
  const a7 = S.seg(7, 99);
  txt(ctx, '穿的是身分', RX, 400, { size: 96, serif: true, color: C.ink, a: a7 * prog(t, S.cue(7) + 0.2, 0.6) });
  txt(ctx, '也是對祭典的敬意', RX, 540, { size: 80, serif: true, color: C.red, a: a7 * prog(t, S.cue(7) + 1.8, 0.6) });
  alpha(ctx, a7 * prog(t, S.cue(7) + 0.4, 0.6), () => band(ctx, RX - 300, 640, 600, 24, { shift: t * 30 }));
}

// ---------------------------------------------------------------- 參加祭典的禮儀
function etiquette(ctx, t, S) {
  paper(ctx, t);
  // 開場提醒：先在中央，之後縮到上方
  const mv = E.io(prog(t, S.cue(1) - 0.9, 0.8)), hy = lerp(470, 168, mv), hs = lerp(1, 0.56, mv), ha = prog(t, S.cue(0) + 3.4, 0.6);
  alpha(ctx, ha, () => {
    ctx.save(); ctx.translate(W / 2, hy); ctx.scale(hs, hs);
    rr(ctx, -760, -130, 1520, 260, 40); ctx.fillStyle = C.black; ctx.fill(); band(ctx, -760, -130, 1520, 22, { shift: t * 30 }); band(ctx, -760, 108, 1520, 22, { shift: -t * 30 });
    txt(ctx, '這是祭典', -330, 0, { size: 120, color: C.gold, serif: true }); txt(ctx, '不是觀光表演', 300, 0, { size: 104, color: C.white, serif: true });
    ctx.restore();
  });
  txt(ctx, '如果有機會到部落參加豐年祭', W / 2, 250, { size: 56, color: C.ink, a: win(t, S.cue(0) + 0.2, S.cue(1) - 1.0, 0.5) });
  txt(ctx, '請記得', W / 2, 720, { size: 64, color: C.red, a: win(t, S.cue(0) + 2.6, S.cue(1) - 1.0, 0.5) });

  const items = [
    ['先了解部落的規定', '不是所有儀式都對外開放'], ['不擅自走進舞圈', '沒有受邀，請在場外觀禮'], ['拍照前先徵得同意', '攝影、錄影都一樣'],
    ['尊重祭場的禁忌', '聽從部落青年的引導'], ['受邀就大方加入', '跟著族人的腳步'], ['服裝整齊、不喧嘩', '最基本的禮貌'],
  ];
  const fin = E.io(prog(t, S.cue(7) - 0.3, 0.8));
  items.forEach((it, i) => {
    const cx0 = 150 + (i % 3) * 550, cy0 = 270 + Math.floor(i / 3) * 320, p = prog(t, S.cue(i + 1) + 0.15, 0.5);
    const active = win(t, S.cue(i + 1), S.cue(i + 2) - 0.1, 0.3) * (1 - fin);
    pop(ctx, cx0 + 260, cy0 + 150, p, () => alpha(ctx, 1 - fin * 0.8, () => {
      ctx.save(); const k = 1 + 0.04 * active; ctx.translate(cx0 + 260, cy0 + 150); ctx.scale(k, k); ctx.translate(-(cx0 + 260), -(cy0 + 150));
      card(ctx, cx0, cy0, 520, 300, { border: active > 0.3 ? C.gold : null });
      circle(ctx, cx0 + 56, cy0 + 56, 34, C.red); txt(ctx, String(i + 1), cx0 + 56, cy0 + 57, { size: 40, color: C.white });
      const ix = cx0 + 260, iy = cy0 + 120;
      if (i === 0) { rr(ctx, ix - 60, iy - 78, 120, 150, 14); ctx.fillStyle = '#E9D7AE'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); for (let k2 = 0; k2 < 3; k2++) { check(ctx, ix - 36, iy - 42 + k2 * 40, 0.55); line(ctx, ix - 12, iy - 42 + k2 * 40, ix + 40, iy - 42 + k2 * 40, C.grey, 6); } }
      if (i === 1) { for (let k2 = 0; k2 < 10; k2++) { const a = k2 / 10 * Math.PI * 2 + t * 0.4; circle(ctx, ix - 40 + Math.cos(a) * 62, iy + Math.sin(a) * 34, 11, k2 % 2 ? C.red : C.black); } person(ctx, ix + 110, iy + 66, 0.62, { look: 'modern', shirt: '#4A90A8', noShadow: true, armL: [-50, -130] }); line(ctx, ix + 46, iy - 60, ix + 46, iy + 60, C.gold, 7); }
      if (i === 2) { rr(ctx, ix - 76, iy - 46, 152, 104, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(ctx, ix - 30, iy - 66, 60, 26, 8); ctx.fill(); circle(ctx, ix, iy + 6, 36, '#E9D7AE'); circle(ctx, ix, iy + 6, 24, C.sea); circle(ctx, ix + 108, iy - 44, 30, C.gold); txt(ctx, '？', ix + 108, iy - 42, { size: 40, color: C.black }); }
      if (i === 3) { person(ctx, ix - 50, iy + 70, 0.66, { skin: 1, noShadow: true, armR: [70, -140] }); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(ix + 76, iy - 6, 44, 0, Math.PI * 2); ctx.stroke(); line(ctx, ix + 46, iy - 36, ix + 106, iy + 24, C.red, 10); }
      if (i === 4) { const b = Math.abs(Math.sin(S.T * Math.PI / L.BEAT)) * 4; person(ctx, ix - 52, iy + 70, 0.64, { skin: 1, noShadow: true, bob: b, handR: [ix, iy + 14 - b], handL: undefined }); person(ctx, ix + 52, iy + 70, 0.64, { look: 'modern', shirt: '#E8743B', noShadow: true, bob: b, handL: [ix, iy + 14 - b] }); }
      if (i === 5) { poly(ctx, [[ix - 96, iy - 50], [ix - 56, iy - 70], [ix - 30, iy - 54], [ix - 4, iy - 70], [ix + 36, iy - 50], [ix + 18, iy - 20], [ix + 2, iy - 30], [ix + 2, iy + 60], [ix - 62, iy + 60], [ix - 62, iy - 30], [ix - 78, iy - 20]], C.teal); poly(ctx, [[ix + 64, iy - 14], [ix + 84, iy - 14], [ix + 112, iy - 40], [ix + 112, iy + 48], [ix + 84, iy + 22], [ix + 64, iy + 22]], C.ink); cross(ctx, ix + 140, iy + 4, 0.8); }
      txt(ctx, it[0], cx0 + 260, cy0 + 224, { size: 42, color: C.ink }); txt(ctx, it[1], cx0 + 260, cy0 + 270, { size: 28, color: C.grey, bold: false });
      ctx.restore();
    }));
  });
  if (fin > 0) {
    alpha(ctx, fin * 0.86, () => { rr(ctx, 260, 400, 1400, 340, 40); ctx.fillStyle = C.red; ctx.fill(); });
    txt(ctx, '帶著尊重的心', W / 2, 510, { size: 120, color: C.white, serif: true, a: fin });
    txt(ctx, '你會感受到族人最真誠的熱情', W / 2, 650, { size: 56, color: C.cream, a: fin * prog(t, S.cue(7) + 1.6, 0.6) });
  }
}

// ---------------------------------------------------------------- 回家
function city(c, t, y, tone = 0) {
  const r = rng(42);
  for (let layer = 0; layer < 2; layer++) {
    let x = -40;
    while (x < W + 40) {
      const w = 110 + r() * 130, h = (layer ? 220 : 340) + r() * (layer ? 260 : 300), col = mix(layer ? '#7F93A6' : '#A9B8C6', '#2A3550', tone);
      c.fillStyle = col; c.fillRect(x, y - h, w, h + 4);
      c.fillStyle = mix(layer ? '#DCE8F0' : '#C4D2DE', '#FFD98A', tone);
      for (let wy = y - h + 26; wy < y - 30; wy += 46) for (let wx = x + 18; wx < x + w - 26; wx += 38) if (r() > 0.25) c.fillRect(wx, wy, 18, 24);
      x += w + 10 + r() * 30;
    }
  }
}
function train(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 4; i++) {
    const cx = -i * 330; rr(c, cx - 300, -120, 310, 110, i === 0 ? 46 : 16); c.fillStyle = '#F4F1EA'; c.fill();
    c.fillStyle = C.red; c.fillRect(cx - 300, -46, 310, 16); c.fillStyle = C.gold; c.fillRect(cx - 300, -30, 310, 6);
    c.fillStyle = '#2E4A66'; for (let k = 0; k < (i === 0 ? 4 : 5); k++) { rr(c, cx - 280 + k * 56, -100, 42, 40, 8); c.fill(); }
    if (i === 0) { c.beginPath(); c.moveTo(cx - 36, -104); c.quadraticCurveTo(cx + 8, -100, cx + 8, -62); c.lineTo(cx - 36, -62); c.closePath(); c.fill(); }
    circle(c, cx - 240, -6, 14, '#3A3230'); circle(c, cx - 60, -6, 14, '#3A3230');
  }
  c.restore();
}
function home(ctx, t, S) {
  // A：都市（第 0 句）
  S.layer(S.seg(0), c => {
    sky(c, ['#9FC4DA', '#C4DCE8', '#E4EEF0', '#F0F1EA'], 800); cloud(c, 400 + t * 5, 150, 1.1, 0.8); cloud(c, 1300 + t * 4, 210, 0.9, 0.6);
    city(c, t, 830); c.fillStyle = '#8D959C'; c.fillRect(0, 830, W, 250); c.fillStyle = '#B8BEC2'; c.fillRect(0, 830, W, 26);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#F4F1EA'; c.fillRect(((i * 300 - t * 40) % (W + 300) + W + 300) % (W + 300) - 150, 990, 150, 12); }
    const st = Math.sin(t * 8);
    [[520, 0, '#4A90A8', 'm'], [860, 1, '#E8743B', 'f'], [1240, 2, '#6B8E5A', 'm'], [1500, 0, '#B8607A', 'f']].forEach(([x, sk, sh, g], i) => person(c, x + (i % 2 ? -1 : 1) * t * 26, 940 + (i % 2) * 20, 1.05, { look: 'modern', g, shirt: sh, skin: sk, flip: i % 2 ? -1 : 1, step: st * (i % 2 ? -1 : 1), bob: Math.abs(st) * 3, pants: i % 2 ? '#4A4A5A' : '#3B5B8C' }));
    txt(c, '在都市裡工作、求學', W / 2, 230, { size: 80, serif: true, color: C.ink, a: prog(t, S.cue(0) + 0.3, 0.6), stroke: 'rgba(255,255,255,0.8)', sw: 12 });
  });
  // B：搭火車回部落（第 1–2 句）
  S.layer(S.seg(1, 2), c => {
    sky(c, L.SKY.day, 640); sun(c, 1560, 190, 56); cloud(c, 500 - t * 20, 160, 1.2); cloud(c, 1500 - t * 14, 240, 0.8, 0.7);
    mountain(c, 560, 200, '#8DBAC2', 2.1, t * 30); mountain(c, 580, 120, '#5E9A8E', 4.3, t * 60);
    sea(c, 560, 730, t, '#63BBD2', '#2A8EB0', 0.6);
    ground(c, 720, '#7CB45E', 8, 3);
    c.fillStyle = '#8A7A66'; c.fillRect(0, 838, W, 16); for (let i = 0; i < 32; i++) { const x = ((i * 70 - t * 520) % (W + 140) + W + 140) % (W + 140) - 70; c.fillStyle = '#6B4226'; c.fillRect(x, 846, 16, 22); }
    train(c, lerp(-200, 1980, E.io(prog(t, S.cue(1) - 1.4, S.end(2) - S.cue(1) + 2.6)) * 0.62 + 0.14) + Math.sin(t * 30) * 1.2, 840, 1.25);
    for (let i = 0; i < 5; i++) { const x = ((i * 520 - t * 760) % (W + 600) + W + 600) % (W + 600) - 300; palm(c, x, 1010, 1.25, t, i); }
    field(c, -40, W + 40, 960, 1090, t, 'rice', 6, 1.2);
    txt(c, '每到夏天，搭上火車', W / 2, 220, { size: 76, serif: true, color: C.ink, a: win(t, S.cue(1) + 0.3, S.cue(2) + 0.1, 0.5), stroke: 'rgba(255,255,255,0.8)', sw: 12 });
    const hp = prog(t, S.cue(2) + 1.4, 0.6);
    pop(c, W / 2, 330, hp, () => { rr(c, W / 2 - 330, 190, 660, 280, 40); c.fillStyle = C.red; c.fill(); band(c, W / 2 - 330, 190, 660, 24, { bg: C.black, c1: C.gold, c2: C.red }); txt(c, '回家', W / 2, 344, { size: 190, color: C.white, serif: true, ls: 20 }); });
  });
  // C：回到部落（第 3 句）
  S.layer(S.seg(3), c => {
    sky(c, L.SKY.day, 700); sun(c, 1560, 200, 54); cloud(c, 360 + t * 5, 170, 1.2);
    mountain(c, 620, 200, '#8DBAC2', 1.9); mountain(c, 680, 150, '#5E9A8E', 3.7); ground(c, 730, '#86BA62', 8, 3); ground(c, 800, '#D8C08A', 6, 7);
    house(c, 300, 800, 1.15); house(c, 1650, 790, 1.0); palm(c, 90, 830, 1.0, t, 1); palm(c, 1860, 840, 1.0, t, 3);
    const q = E.out(prog(t, S.cue(3) - 0.5, 2.2)), st = Math.sin(t * 9), wv = Math.sin(t * 7) * 14;
    person(c, lerp(1560, 1010, q), 920, 1.15, { look: 'modern', shirt: '#E8743B', skin: 2, flip: -1, step: q < 0.98 ? st : 0, bob: q < 0.98 ? Math.abs(st) * 4 : 0, armL: q > 0.9 ? [-70, -150] : undefined, armR: q > 0.9 ? [60, -150] : undefined });
    person(c, 830, 920, 1.15, { g: 'f', look: 'elder', hair: '#B8B0A8', skin: 1, armR: [70, -150], armL: [-56, -150 + wv * 0.3] });
    [520, 640].forEach((x, i) => person(c, x, 890, 1.0, { skin: i, armL: [-50 + wv * 0.4, -190], bob: Math.abs(Math.sin(t * 5 + i)) * 4 }));
    txt(c, '回到自己的年齡階級，回到長輩身邊', W / 2, 240, { size: 64, serif: true, color: C.ink, a: prog(t, S.cue(3) + 0.2, 0.6), stroke: 'rgba(255,255,255,0.8)', sw: 12 });
  });
  // D：向耆老學習（第 4–5 句）
  S.layer(S.seg(4, 5), c => {
    paper(c, t, '#F1E2C6'); ell(c, W / 2, 900, 800, 90, '#E3D2AE');
    person(c, 520, 880, 1.5, { look: 'elder', hair: '#B8B0A8', skin: 1, sit: true, sing: Math.abs(Math.sin(t * 3)) * 0.9, armR: [70, -130 + Math.sin(t * 2) * 10] });
    [[960, 0, 'm'], [1180, 2, 'f'], [1400, 1, 'm']].forEach(([x, sk, g], i) => person(c, x, 900, 1.2, { look: 'modern', g, shirt: ['#4A90A8', '#E8743B', '#6B8E5A'][i], skin: sk, sit: true, flip: -1, sing: Math.abs(Math.sin(t * 3 + 1.2)) * 0.5 }));
    for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + i * 0.2) % 1; alpha(c, Math.sin(ph * Math.PI), () => note(c, 620 + ph * 620, 560 - Math.sin(ph * Math.PI) * 120 + (i % 2) * 40, 1.3, i % 2 ? C.red : C.ink, Math.sin(t + i) * 0.3)); }
    txt(c, '年輕人回到部落，向耆老學習', W / 2, 220, { size: 68, serif: true, a: prog(t, S.cue(4) + 0.3, 0.6) });
    [['歌謠', C.red], ['語言', C.teal], ['責任', C.black]].forEach(([s, col], i) => pop(c, 700 + i * 260, 360, prog(t, S.cue(5) + 0.6 + i * 1.3, 0.5), () => tag(c, s, 700 + i * 260, 360, { size: 60, bg: col, padX: 46, padY: 20 })));
  });
  // E：都市裡的豐年祭（第 6 句）
  S.layer(S.seg(6), c => {
    sky(c, L.SKY.dusk, 800); city(c, t, 800, 0.55); c.fillStyle = '#6E6A72'; c.fillRect(0, 800, W, 280);
    const list = []; for (let i = 0; i < 11; i++) list.push({ x: 260 + i * 140, y: 950 - Math.sin(i / 10 * Math.PI) * 40, s: 1.05, g: i % 2 ? 'f' : 'm', skin: i, look: i % 4 === 2 ? 'taitung' : 'hualien' });
    danceLine(c, list, S.T, { sing: 1 });
    txt(c, '在都市裡，也舉辦豐年祭', W / 2, 220, { size: 76, serif: true, color: C.white, a: prog(t, S.cue(6) + 0.3, 0.6), stroke: 'rgba(40,20,50,0.5)', sw: 12 });
    txt(c, '讓離鄉的人，不忘記自己的根', W / 2, 320, { size: 48, color: '#FFE9B0', a: prog(t, S.cue(6) + 3.2, 0.6) });
  });
  // F：形式改變，精神不變（第 7 句）
  S.layer(S.seg(7), c => {
    paper(c, t);
    [['形式', '隨著時代改變', C.grey, 0.3], ['精神', '沒有改變', C.red, 2.8]].forEach(([a, b, col, at], i) => pop(c, 560 + i * 800, 520, prog(t, S.cue(7) + at, 0.6), () => {
      card(c, 220 + i * 800, 260, 680, 520, { border: i ? C.gold : null });
      txt(c, a, 560 + i * 800, 400, { size: 150, color: col, serif: true }); txt(c, b, 560 + i * 800, 560, { size: 60, color: C.ink });
      if (i === 0) for (let k = 0; k < 3; k++) { const a2 = t * 1.2 + k * 2.1; alpha(c, 0.7, () => { c.strokeStyle = C.grey; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(430 + k * 130, 680, 34, a2, a2 + 4.4); c.stroke(); }); }
      else { const k = 1 + 0.06 * Math.sin(t * 4); c.save(); c.translate(1360, 680); c.scale(k, k); c.fillStyle = C.red; c.beginPath(); c.moveTo(0, 44); c.bezierCurveTo(-80, -16, -36, -72, 0, -28); c.bezierCurveTo(36, -72, 80, -16, 0, 44); c.fill(); c.restore(); }
    }));
  });
  // G：一代一代傳下去（第 8 句）
  S.layer(S.seg(8, 99), c => {
    sky(c, L.SKY.dusk, 760); sun(c, 1500, 610, 80, '#FFD98A', 3.4); mountain(c, 700, 180, '#5B4A78', 2.9); mountain(c, 750, 110, '#3F3D69', 5.3); ground(c, 770, '#4E5A44', 8, 2);
    // 祖先（金色剪影）→ 長者 → 成人 → 孩子
    const gen = [
      { x: 210, s: 1.25, sil: 'rgba(255,225,150,0.5)', g: 'm' }, { x: 380, s: 1.25, sil: 'rgba(255,225,150,0.62)', g: 'f' },
      { x: 560, s: 1.2, look: 'elder', hair: '#B8B0A8', g: 'm' }, { x: 730, s: 1.2, look: 'elder', hair: '#B8B0A8', g: 'f', skin: 1 },
      { x: 910, s: 1.15, g: 'm', skin: 2 }, { x: 1080, s: 1.15, g: 'f', skin: 0 }, { x: 1240, s: 0.95, g: 'm', skin: 1 }, { x: 1385, s: 0.82, g: 'f', skin: 2 }, { x: 1515, s: 0.66, g: 'm', skin: 0 }, { x: 1620, s: 0.52, g: 'f', skin: 1 },
    ].map((g, i) => ({ ...g, y: 930, noShadow: !!g.sil }));
    const shown = gen.filter((g, i) => prog(t, S.cue(8) - 0.2 + i * 0.32, 0.4) > 0);
    danceLine(c, shown, S.T, { amp: 0.7 });
    ['祖先', '長者', '成人', '孩子'].forEach((s, i) => tag(c, s, [295, 645, 995, 1440][i], 620 + (i === 3 ? 90 : 0) - (i === 0 ? 10 : 0), { size: 40, bg: 'rgba(20,16,14,0.6)', a: prog(t, S.cue(8) + 0.2 + i * 0.7, 0.5), padX: 28, padY: 12 }));
    txt(c, '一代，一代，傳下去', W / 2, 260, { size: 100, serif: true, color: C.white, a: prog(t, S.cue(8) + 2.2, 0.8), stroke: 'rgba(40,20,50,0.45)', sw: 12 });
  });
}

// ---------------------------------------------------------------- 片尾
function end(ctx, t, S) {
  const k = 1.06 - 0.06 * prog(t, 0, S.dur);
  ctx.save(); ctx.translate(W / 2, H * 0.6); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.6);
  sky(ctx, L.SKY.night, 700); stars(ctx, t, 190, 33, 600);
  sea(ctx, 600, 830, t, '#1F3F63', '#0D2238', 0.35);
  alpha(ctx, 0.3, () => { const g = ctx.createLinearGradient(0, 600, 0, 830); g.addColorStop(0, '#FFF6D8'); g.addColorStop(1, 'rgba(255,246,216,0)'); ctx.fillStyle = g; poly(ctx, [[1470, 600], [1530, 600], [1650, 830], [1350, 830]]); ctx.fill(); });
  const head = (x1, top, base, col, seed) => { ctx.beginPath(); ctx.moveTo(-20, base); for (let x = -20; x <= x1; x += 14) { const p = clamp(x / x1); ctx.lineTo(x, base - top * Math.pow(1 - p, 0.75) * (0.86 + 0.14 * Math.sin(x * 0.011 + seed))); } ctx.lineTo(x1, base); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  head(1180, 250, 612, '#1A2D49', 1.2); head(900, 330, 640, '#13233B', 2.6); head(620, 420, 700, '#0C1930', 4.1);
  ground(ctx, 800, '#1B2A28', 14, 2); ground(ctx, 860, '#15211F', 8, 5);
  house(ctx, 250, 842, 0.9, { light: 1 }); house(ctx, 470, 826, 0.7, { light: 1 }); house(ctx, 96, 868, 0.75, { light: 1 });
  nightTint(ctx, 0.35, '#22305C');
  // 海邊的舞圈與火堆
  danceCircle(ctx, 1120, 850, 430, 18, S.T, { ky: 0.2, s: 0.6, rot: 0.05, sing: 1, make: i => ({ g: i % 2 ? 'f' : 'm', skin: i }) });
  nightTint(ctx, 0.3, '#1A2A5C');
  fire(ctx, 1120, 852, 0.7, t, { glow: 1.2 });
  alpha(ctx, 0.22, () => circle(ctx, 1500, 210, 124, '#FFF6D8')); circle(ctx, 1500, 210, 74, '#FFF6D8'); alpha(ctx, 0.12, () => { circle(ctx, 1476, 190, 16, '#B9A97A'); circle(ctx, 1522, 236, 22, '#B9A97A'); circle(ctx, 1530, 180, 10, '#B9A97A'); });
  const r = rng(21); for (let i = 0; i < 12; i++) { const life = (t * 0.13 + r()) % 1, x = 760 + r() * 720 + Math.sin(t * 1.2 + i) * 22, y = 820 - life * 460, sz = 0.9 + r() * 0.5; alpha(ctx, (1 - life) * 0.8, () => note(ctx, x, y, sz, '#FFE9B0', Math.sin(t + i) * 0.25)); }
  ctx.restore();

  // 三個關鍵字
  const a0 = win(t, S.cue(0) - 0.1, S.cue(1) + 0.2, 0.6);
  [['感謝', 1.2], ['團聚', 2.4], ['新年', 4.2]].forEach(([s, at], i) => pop(ctx, 560 + i * 400, 330, prog(t, S.cue(0) + at, 0.6) * a0, () => { circle(ctx, 560 + i * 400, 330, 150, 'rgba(193,39,45,0.9)'); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(560 + i * 400, 330, 132, 0, Math.PI * 2); ctx.stroke(); txt(ctx, s, 560 + i * 400, 332, { size: 100, color: C.white, serif: true }); }));
  txt(ctx, '那是阿美族人迎接新一年的聲音', W / 2, 330, { size: 80, serif: true, color: '#FFE9B0', a: win(t, S.cue(2) + 1.0, S.cue(4) - 0.2, 0.7), stroke: 'rgba(0,0,20,0.5)', sw: 12 });
  // Aray
  const ar = win(t, S.cue(4) - 0.1, S.end(4) + 2.4, 0.6);
  txt(ctx, 'Aray', W / 2, 300, { size: 230, serif: true, color: C.gold, a: ar, stroke: 'rgba(0,0,20,0.4)', sw: 14 });
  txt(ctx, '謝謝你的收看', W / 2, 470, { size: 72, color: C.white, a: ar * prog(t, S.cue(4) + 0.9, 0.6), ls: 8 });
  // 片尾字幕
  const cr = prog(t, S.end(4) + 2.8, 0.9);
  if (cr > 0) {
    alpha(ctx, cr * 0.72, () => { ctx.fillStyle = '#060B16'; ctx.fillRect(0, 0, W, H); });
    alpha(ctx, cr, () => { band(ctx, W / 2 - 360, 250, 720, 22, { shift: t * 30 }); band(ctx, W / 2 - 360, 440, 720, 22, { shift: -t * 30 }); });
    txt(ctx, '阿美族豐年祭', W / 2, 350, { size: 120, serif: true, color: C.white, a: cr });
    txt(ctx, '旁白：AI 語音合成（臺灣華語）　｜　動畫與配樂：程式生成', W / 2, 560, { size: 38, color: C.cream, a: cr });
    txt(ctx, '配樂為原創合成樂段，並非阿美族傳統祭典歌謠；人物與服飾為示意畫法。', W / 2, 640, { size: 32, color: '#C9BFAE', bold: false, a: cr });
    txt(ctx, '本片為概括性介紹，各部落的名稱、流程與禁忌不盡相同，請以各部落的說明為準。', W / 2, 700, { size: 32, color: '#C9BFAE', bold: false, a: cr });
  }
}

module.exports = { attire, etiquette, home, end };
