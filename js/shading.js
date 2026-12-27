/* 動畫簡介：自然遮蔭與綠蠵龜巢溫（Liu et al. 2024, Biological Conservation 299: 110807）
   巢數、孵化比例、平均巢溫與雌性比例取自論文內文、表 1、圖 3；溫度曲線由圖 3d 的平均線讀出，為近似值；巢與植物為示意。
   播放器與共用工具在 film.js。 */
makeFilm('shading', K => {
const { g, cl, ez, fade, rnd, spline, trace, say, turtle } = K;
const CARD = 1.2 /* 文字出現後，畫面晚幾秒啟動 */, S = [0, 8.2, 18, 28.2, 43.4], END = 58.4;
const INK = '#fbf8f0', SOFT = '#dbe9ec', GY = 262; /* GY：沙面高度 */
const cards = [
 [S[0], '沙灘越來越熱。有樹蔭的地方，海龜的巢會比較涼嗎？', 'Beaches are warming. Do sea turtle nests stay cooler under natural shade?'],
 [S[1], '遮蔭越多，巢裡的溫度越低。', 'The more shade, the lower the temperature inside the nest.'],
 [S[2], '遮蔭多的地方，成功孵化的巢比例也較高。', 'Where there was more shade, a higher proportion of clutches hatched.'],
 [S[3], '孵化中期決定稚龜的性別，但這時的巢溫仍偏高。', 'The sex of hatchlings is determined during mid-incubation, and nests were still too warm at that time.']];
const sites = [ /* 位置、中文、英文、觀察的巢數（扣除被海浪沖毀的 2 窩）、孵化的巢數、孵化比例、平均巢溫、顏色、日照強度 */
 { x: 172, zh: '樹林下', en: 'Under trees', n: 3, h: 2, p: 67, t: 30.38, c: '#8fdcec', sun: .1 },
 { x: 500, zh: '灌叢旁', en: 'Beside bushes', n: 12, h: 7, p: 58, t: 31.53, c: '#ffd98a', sun: .5 },
 { x: 828, zh: '無遮蔭', en: 'No shade', n: 14, h: 6, p: 43, t: 31.94, c: '#ff9d78', sun: 1 }];
const curves = [ /* 圖 3d：孵化期由 0 到 1，低、中、高日照的平均巢溫 */
 [[0, 28.6], [.17, 29], [.33, 29.15], [.42, 29.35], [.5, 29.7], [.58, 30.5], [.67, 31.55], [.75, 32.15], [.83, 32.15], [.92, 31.65], [1, 30.8]],
 [[0, 28.8], [.17, 30.35], [.33, 30.9], [.5, 31.35], [.58, 32.15], [.67, 32.75], [.75, 33], [.83, 32.95], [.92, 32.5], [1, 31.75]],
 [[0, 28.6], [.17, 30.3], [.33, 31], [.5, 31.7], [.58, 32.4], [.67, 33.1], [.75, 33.4], [.83, 33.5], [.92, 33.35], [1, 32.95]]];

/* ── 沙灘剖面 ── */
const specks = [], leaves = [[], []]; { const r = rnd(12); for (let i = 0; i < 520; i++) specks.push([r() * 1900 - 450, GY + 14 + r() * 760, r()]);
 for (let i = 0; i < 95; i++) { const a = r() * 6.3, q = Math.sqrt(r()); leaves[0].push([Math.cos(a) * q * 150, 78 + Math.sin(a) * q * 52, 15 + r() * 15, r()]) } leaves[0].sort((a, b) => a[1] - b[1]);
 for (let i = 0; i < 42; i++) { const a = -r() * 3.14, q = Math.sqrt(r()); leaves[1].push([-92 + Math.cos(a) * q * 54, GY + 2 + Math.sin(a) * q * 104, 10 + r() * 11, r()]) } leaves[1].sort((a, b) => a[1] - b[1]) }
const eggs = []; { const r = rnd(4); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const X = (x - 2.5 + (y % 2) * .5) * 19, Y = (y - 2) * 16; if ((X / 62) ** 2 + (Y / 43) ** 2 < 1) eggs.push([X, Y + r() * 3]) } }
const land = (t, warm) => { let q = g.createLinearGradient(0, -120, 0, GY); q.addColorStop(0, '#16587d'); q.addColorStop(1, '#4a93a8'); g.fillStyle = q; g.fillRect(-900, -700, 2800, 700 + GY + 4);
 q = g.createLinearGradient(0, GY, 0, 760); q.addColorStop(0, '#a58a60'); q.addColorStop(.35, '#7d6646'); q.addColorStop(1, '#43372a'); g.fillStyle = q; g.fillRect(-900, GY, 2800, 1300);
 g.fillStyle = 'rgba(255,240,205,.2)'; for (const [x, y, k] of specks) g.fillRect(x, y, 1.5 + k * 1.5, 1.5 + k * 1.5); g.fillStyle = '#ecd9a8'; g.fillRect(-900, GY - 3, 2800, 9);
 for (const s of sites) { /* 陽光 */ const w = 118, b = g.createLinearGradient(0, -80, 0, GY); b.addColorStop(0, 'rgba(255,226,140,0)'); b.addColorStop(1, `rgba(255,226,140,${.1 + .42 * s.sun})`); g.fillStyle = b; g.beginPath(); g.moveTo(s.x - w * .55, -80); g.lineTo(s.x + w * .85, -80); g.lineTo(s.x + w, GY - 3); g.lineTo(s.x - w * .8, GY - 3); g.fill();
  if (warm > 0) { const k = warm * cl((s.t - 29.6) / 2.4), h = g.createRadialGradient(s.x, 395, 20, s.x, 395, 150); h.addColorStop(0, `rgba(255,96,44,${.75 * k})`); h.addColorStop(1, 'rgba(255,96,44,0)'); g.fillStyle = h; g.fillRect(s.x - 160, GY + 6, 320, 300) } }
 const sway = Math.sin(t * .7) * 3; g.lineCap = 'round'; const x0 = sites[0].x, x1 = sites[1].x, x2 = sites[2].x;
 g.strokeStyle = '#5b4d3d'; for (const [a, b, w] of [[-104, -70, 13], [-34, -46, 9], [58, 46, 11], [116, 84, 14]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x0 + a, GY + 4); g.quadraticCurveTo(x0 + a * 1.1, 180, x0 + b, 96); g.stroke() }
 const tuft = (L, x, m) => { for (const [dx, y, r, k] of L) { g.fillStyle = k > .6 ? '#5f8464' : k > .3 ? '#527657' : '#46694d'; g.beginPath(); g.arc(x + dx + sway * m, y, r, 0, 7); g.fill() } }; tuft(leaves[0], x0, 1); tuft(leaves[1], x1, .5);
 g.fillStyle = 'rgba(20,34,40,.34)'; g.beginPath(); g.ellipse(x0, GY + 1, 138, 7, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x1 - 70, GY + 1, 74, 6, 0, 0, 7); g.fill();
 g.strokeStyle = '#6d8a62'; g.lineWidth = 3; for (let i = 0; i < 15; i++) { const X = x2 - 126 + i * 18 + (i % 3) * 5; if (Math.abs(X - x2) < 38) continue; g.beginPath(); g.moveTo(X, GY); g.quadraticCurveTo(X + 1, GY - 10, X + 4 + sway * .4 + (i % 2) * 4, GY - 15 - (i % 4) * 3); g.stroke() } };
const sun = (t, al) => { g.save(); g.globalAlpha = al; const x = 660, y = 40, h = g.createRadialGradient(x, y, 10, x, y, 95 + 5 * Math.sin(t)); h.addColorStop(0, 'rgba(255,236,170,.95)'); h.addColorStop(.3, 'rgba(255,224,140,.4)'); h.addColorStop(1, 'rgba(255,224,140,0)'); g.fillStyle = h; g.fillRect(x - 110, y - 110, 220, 220); g.fillStyle = '#ffeebb'; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); g.restore() };
const nest = (s, al) => { g.save(); g.globalAlpha *= al; g.fillStyle = '#2c241b'; g.beginPath(); g.ellipse(s.x, 395, 74, 54, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(236,217,168,.5)'; g.lineWidth = 2; g.stroke(); for (const [x, y] of eggs) { g.fillStyle = '#cfc6b2'; g.beginPath(); g.arc(s.x + x, 397 + y, 10, 0, 7); g.fill(); g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(s.x + x - 1.5, 395 + y, 7.6, 0, 7); g.fill() } g.restore() };
/* 溫度計：液柱由 28 到 33 °C */
const thermo = (s, v, al) => { const x = s.x + 100, y0 = 352, y1 = 436, u = cl((v - 28) / 5); g.save(); g.globalAlpha *= al; g.lineCap = 'round'; g.lineWidth = 17; g.strokeStyle = 'rgba(251,248,240,.9)'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.fillStyle = 'rgba(251,248,240,.9)'; g.beginPath(); g.arc(x, y1 + 8, 15, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#d6472b'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y1 + 4); g.lineTo(x, y1 - (y1 - y0) * u); g.stroke(); g.beginPath(); g.arc(x, y1 + 8, 10, 0, 7); g.fill(); g.restore() };
/* 一顆蛋代表一窩：孵化的破殼，探出小海龜 */
const clutch = (x, y, k, open) => { g.save(); g.translate(x, y); g.fillStyle = k ? '#f3ecdc' : '#a59c8b'; g.beginPath(); g.ellipse(0, 0, 17, 20, 0, 0, 7); g.fill(); if (k && open > 0) { g.globalAlpha *= open; g.fillStyle = '#2c241b'; g.beginPath(); g.ellipse(0, 0, 18, 21, 0, 0, 7); g.fill(); turtle(0, 1 - 5 * open, -Math.PI / 2, 40, 2.2 + open * 2); g.fillStyle = '#f3ecdc'; g.beginPath(); g.moveTo(-17, 5); for (let i = 0; i <= 6; i++) g.lineTo(-17 + i * 34 / 6, i % 2 ? 1 : 8); g.ellipse(0, 4, 17, 17, 0, 0, Math.PI); g.fill() } g.restore() };

/* ── 孵化期的溫度曲線 ── */
const X = u => 120 + 730 * u, Y = v => 452 - (v - 28) * 58, lines = curves.map(c => spline(c.map(([u, v]) => [X(u), Y(v)])));
const chart = (s, al, wide) => { g.save(); g.globalAlpha = al; g.fillStyle = '#0e3a54'; g.fillRect(-900, -700, 2800, 2000);
 const band = ez((s - 5.6) / .8), row = ez((s - 8.6) / .7); g.fillStyle = `rgba(255,214,150,${.05 + .17 * band})`; g.fillRect(X(1 / 3), Y(34.2), X(2 / 3) - X(1 / 3), Y(28) - Y(34.2)); g.fillStyle = 'rgba(219,233,236,.5)'; g.fillRect(X(0), Y(28), 730, 1.5);
 [28, 30, 32, 34].forEach(v => say(v + '°', X(0) - 12, Y(v) + 7, 20, SOFT, 'right', 11)); say('孵化初期 First', X(1 / 6), Y(28) + Math.max(30, 15 / K.px), 21, SOFT, 'center', 10.5); say('中期 Middle', X(.5), Y(28) + Math.max(30, 15 / K.px), 21, INK, 'center', 10.5); say('後期 Last', X(5 / 6), Y(28) + Math.max(30, 15 / K.px), 21, SOFT, 'center', 10.5);
 g.setLineDash([9, 8]); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.globalAlpha = al * ez((s - .3) / .8); g.beginPath(); g.moveTo(X(0), Y(29)); g.lineTo(X(1), Y(29)); g.stroke(); g.setLineDash([]); say('29°C 雌雄各半 equal sexes', X(1), Y(29) + Math.max(27, 13.5 / K.px), 21, INK, 'right', 11);
 const u = ez((s - 1.6) / 4) * 1.001; lines.forEach((P, i) => { const n = Math.max(2, Math.ceil(P.length * u)); g.globalAlpha = al * (u > 0 ? 1 : 0); g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = sites[i].c; trace(P.slice(0, n)); g.stroke(); g.globalAlpha = al * ez((s - 5) / .6); const e = P[P.length - 1]; say(sites[i].zh, e[0] + 12, e[1] + [16, 9, 0][i], 22, sites[i].c, 'left', 11.5) });
 g.globalAlpha = al * band; say('決定性別的時期 Sex-determining period', X(.5), Y(34.2) - 12, 24, '#ffdf8c', 'center', 12.5);
 /* 15 窩孵化的巢：12 窩預測有 86% 以上是雌性 */
 if (row > 0) { const y = wide ? 566 : 640; g.globalAlpha = al * row; const sp = wide ? 30 : 46, x0 = wide ? X(0) + 14 : 178; for (let i = 0; i < 15; i++) { const q = i < 12 ? ez((s - 9.4 - i * .12) / .4) : 0; g.fillStyle = '#6f8b98'; g.beginPath(); g.ellipse(x0 + i * sp, y, 11, 13.5, 0, 0, 7); g.fill(); if (q > 0) { g.save(); g.globalAlpha *= q; g.fillStyle = '#ff9fb0'; g.beginPath(); g.ellipse(x0 + i * sp, y, 11, 13.5, 0, 0, 7); g.fill(); g.restore() } }
  const tx = wide ? x0 + 15 * sp + 4 : 500, ty = wide ? y - 4 : y + 64, a = wide ? 'left' : 'center', z = say('15 窩中有 12 窩，預測 86% 以上是雌性', tx, ty, 22, INK, a, 13); say('12 of 15 clutches: over 86% female predicted', tx, ty + z * 1.15, 19, SOFT, a, 11.5) } g.restore() };

/* ── 每一秒的畫面 ── */
const scene = (t, { wide, L }) => { const part = t < S[1] ? 0 : t < S[2] ? 1 : t < S[3] ? 2 : t < S[4] ? 3 : 4, s = t - S[part] - CARD, ca = part === 3 ? fade(t, S[3], S[4] + .8, .8) : part === 4 ? 1 - ez((t - S[4]) / .8) : 0;
 if (ca < 1) { land(t, part === 1 ? ez(s / 5) : part > 1 ? .4 : 0); sun(t, 1); const v = s < -.2 || part > 2 ? 0 : fade(s, -.2, S[part + 1] - S[part] - CARD, .5), step = [1.4, 2.2, 2.2][part] || 1, all = ez((s - step * 3) / .5);
  sites.forEach((o, i) => { const f = v * ez((s - i * step) / .5), foc = .42 + .58 * Math.max(all, 1 - ez((s - (i + 1) * step) / .4)); if (part === 2 && s > -.3) {
    const r = Math.min(5, o.n), go = ez((s - i * step - .5) / .9); g.save(); g.globalAlpha = f * foc; for (let j = 0; j < o.n; j++) { const row = Math.floor(j / 5), c = Math.min(5, o.n - row * 5); clutch(o.x + (j % 5 - (c - 1) / 2) * 44, 318 + row * 50, j < o.h, go) } g.restore() } else nest(o, 1);
   if (v <= 0) return; g.save(); g.globalAlpha = f * foc; const ly = wide ? 488 : 500, z = say(o.zh, o.x, ly, 28, INK, 'center', 14); say(o.en, o.x, ly + z * .92, 20, SOFT, 'center', 11.5); const by = ly + z * .92 + Math.max(60, 27 / K.px), q = ez((s - i * step - .2) / 1.5), big = (a, b) => { say(a, o.x, by, 48, o.c, 'center', 21); say(b, o.x, by + Math.max(25, 13.5 / K.px), 20, INK, 'center', 11) };
   if (part === 0) big(String(Math.round(o.n * q)), '窩 clutches'); if (part === 1) { const T = 28 + (o.t - 28) * q; thermo(o, T, 1); big(T.toFixed(1) + '°C', '平均巢溫 mean') } if (part === 2) big(Math.round(o.p * ez((s - i * step - .5) / 1.3)) + '%', `${o.h} / ${o.n} 窩 clutches`); g.restore() });
  if (v > 0 && part === 0) { g.save(); g.globalAlpha = v; const x = wide ? 466 : L, y = wide ? 50 : -110, a = wide ? 'center' : 'left', z = say('太平島 2021 年：29 窩卵', x, y, 27, INK, a, 15); say('29 clutches on Taiping Island, 2021', x, y + z * 1.05, 20, SOFT, a, 12.5); g.restore() } }
 if (ca > 0) chart(part === 3 ? s : 99, ca, wide) };
/* ── 結論頁（版面與圖的畫法在 film.js 的 board、chart） ── */
const finale = K.board([
 { t: ['平均巢溫（長條由 28°C 起）', 'Mean nest temperature (from 28°C)'], draw: K.chart.bars([['樹林下', 'Under trees', 30.4, '30.4°C', '#2f7fb0'], ['灌叢旁', 'By bushes', 31.5, '31.5°C', '#b87d14'], ['無遮蔭', 'No shade', 31.9, '31.9°C', '#e4572e']], 32.4, 28), d: -1, r: ['遮蔭越多，|巢溫越低', 'More shade,|cooler nests'] },
 { t: ['孵化成功的巢', 'Clutches that hatched'], draw: K.chart.bars([['樹林下', 'Under trees', 67, '67%', '#2f7fb0'], ['灌叢旁', 'By bushes', 58, '58%', '#b87d14'], ['無遮蔭', 'No shade', 43, '43%', '#e4572e']], 75), d: 1, r: ['遮蔭越多，|孵化的比例越高', 'More shade,|more clutches hatched'] },
 { t: ['預測的稚龜性別', 'Predicted hatchling sex'], draw: K.chart.count(15, 12, '#d9708a', 5, '15 窩中，12 窩 86% 以上是雌性', '12 of 15 clutches over 86% female'), r: ['大多數的巢|仍明顯偏向雌性', 'Most nests were still|strongly female-biased'] }],
 [['自然遮蔭有幫助，但還不足以改善雌性化；', '在關鍵時期為巢澆水，或許能進一步降溫。'], ['Natural shade helps but is not enough to offset feminization.', 'Watering nests at the right time may cool them further.'], ['自然遮蔭有幫助，但還不足以改善雌性化；', '在關鍵時期為巢澆水，或許能進一步降溫。'], ['Natural shade helps but cannot offset feminization.', 'Watering nests at the right time may cool them further.']]);
return { S, END, CARD, cards, finale, scene, REST: S[2] - 1, words: sites.map(o => o.zh + o.en).join('') + '太平島年窩卵平均巢溫孵化初期中後雌雄各半決定性別的時預測以上是' };
});
