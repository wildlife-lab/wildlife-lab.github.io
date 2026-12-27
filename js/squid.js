/* 動畫簡介：海洋與大氣如何影響西南大西洋的阿根廷魷（Ko et al. 2024, Environmental Research 250: 118444）
   相關係數與比例取自論文內文與表 1；歷年捕獲量由圖 1a 讀出（約略值）；地圖與洄游路線為示意。
   播放器與共用工具在 film.js。 */
makeFilm('squid', K => {
const { g, cl, ez, rnd, spline, measure, at, trace, back, hop, big, layer, pop, text, tag, squid } = K, PI = Math.PI;
const CARD = 1.2 /* 文字出現後，畫面晚幾秒啟動 */, S = [0, 11.5, 22, 32, 42, 53, 62], END = 76;
const INK = '#1d3b48', CREAM = '#fffaf0', CORAL = '#e4572e', TEAL = '#0f7d8c', COLD = '#2f7fd0', SUN = '#ffc83d';
const cards = [
 [S[0], '阿根廷魷的壽命約一年：幼年南下成長，成熟後北上產卵。', 'Argentine shortfin squid live about a year: they grow while moving south, then return north to spawn.'],
 [S[1], '牠們的數量，每年起伏很大。', 'Their numbers swing widely from year to year.'],
 [S[2], '漁季前的 1、2 月，海水較冷的年份，魷魚較多。', 'Squid are more abundant in years when the sea is cooler in January and February, before the fishing season.'],
 [S[3], '3 至 5 月的漁季，海洋渦流較強時，魷魚也較多。', 'From March to May, the fishing season, stronger ocean eddies also go with more squid.'],
 [S[4], '海溫與渦流的變化，背後是海洋與大氣的交互作用。', 'Behind both lies the interaction of ocean and atmosphere.'],
 [S[5], '未來海水變暖，可能抵銷這些有利的條件。', 'In the future, warmer seas may cancel out these favorable conditions.']];
/* 圖 1a：1998–2018 年全球捕獲量（萬噸，由圖讀出） */
const CATCH = [70, 116, 100, 76, 55, 52, 18, 29, 71, 96, 85, 27, 19, 19, 32, 50, 87, 102, 15, 34, 30];

/* ── 魷魚與海 ── */
const swirls = [], dots = []; { const r = rnd(5); for (let i = 0; i < 60; i++) swirls.push([r() * 1900 - 450, r() * 1400 - 420, 26 + r() * 46, r() * 6]); for (let i = 0; i < 90; i++) dots.push([r() * 1900 - 450, r(), 3 + r() * 7, .02 + r() * .04, r() * 6]) }
const water = (top, a, b) => { const q = g.createLinearGradient(0, top, 0, 800); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-900, -900, 2800, 2400) };
const ripple = (t, al = .4) => { g.save(); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 2.4; for (const [x, y, l, p] of swirls) { const X = x + Math.sin(t * .5 + p) * 14; g.globalAlpha = al * (.3 + .7 * Math.sin(t * .8 + p) ** 2); g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + l / 2, y - 8, X + l, y); g.stroke() } g.restore() };
const bubbles = (t, top, a = -450, b = 1450) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (const [x, p, r, k, q] of dots) { if (x < a || x > b) continue; const u = (p + t * k) % 1; g.beginPath(); g.arc(x + Math.sin(t + q) * 7, 840 - u * (860 - top), r, 0, 7); g.stroke() } g.restore() };
const thermo = (x, y, u, c, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.lineWidth = 28; g.strokeStyle = g.fillStyle = CREAM; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, 50); g.stroke(); g.beginPath(); g.arc(0, 62, 25, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = c; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 55); g.lineTo(0, 40 - 105 * u); g.stroke(); g.beginPath(); g.arc(0, 62, 16, 0, 7); g.fill(); g.restore() };
const sun = (x, y, r, t) => { g.save(); g.translate(x, y); g.rotate(t * .3); g.fillStyle = SUN; for (let i = 0; i < 12; i++) { g.rotate(PI / 6); g.beginPath(); g.moveTo(-r * .16, -r * 1.2); g.lineTo(0, -r * (1.5 + .12 * Math.sin(t * 4 + i))); g.lineTo(r * .16, -r * 1.2); g.fill() } g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore() };
/* 渦流：轉動的螺旋，u 是強度 */
const eddy = (x, y, r, t, u, c = 'rgba(255,255,255,.85)') => { if (u <= 0) return; g.save(); g.translate(x, y); g.scale(1, .86); g.rotate(t); g.strokeStyle = c; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.rotate(PI * 2 / 3); g.lineWidth = 3 + 3 * u; g.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26, a = q * 3.6, d = r * (.16 + .84 * q) * (.55 + .45 * u); i ? g.lineTo(Math.cos(a) * d, Math.sin(a) * d) : g.moveTo(Math.cos(a) * d, Math.sin(a) * d) } g.stroke() } g.restore() };

/* ── 西南大西洋的地圖 ── */
const geo = ([lon, lat]) => [310 + (lon + 65) * 17, (-31 - lat) * 23], line = (P, n = 5) => spline(P.map(geo), false, n);
const LAND = [[-60, -5], [-36, -5], [-38.9, -14], [-39.2, -18], [-41, -22], [-43.5, -23], [-46.3, -24], [-48.5, -26], [-48.7, -28.5], [-50.2, -30.5], [-52.2, -32.7], [-53.6, -34], [-55, -34.9], [-57, -34.5], [-58.3, -34.2], [-57.2, -35.5], [-56.7, -36.6], [-57.7, -38.1], [-60, -38.9], [-62.1, -39.2], [-62.4, -40.6], [-64.9, -41], [-63.9, -42.3], [-65.1, -43.2], [-65.6, -45], [-67.4, -46], [-65.9, -47.4], [-67.4, -49.4], [-69, -50.6], [-68.4, -52.3], [-66.8, -54], [-65.4, -54.7], [-68, -55.4], [-71.5, -54.8], [-74.5, -52.5], [-75.4, -49.5], [-75, -46], [-73.5, -42], [-73.4, -37], [-71.6, -32], [-71.3, -27], [-70.3, -18], [-77, -12], [-80, -5]];
const land = line(LAND), shelf = line([[-46, -26], [-48, -30], [-51, -34], [-54, -37.5], [-56.5, -40], [-59, -43], [-60, -46], [-60.5, -49], [-56, -50], [-55, -52.5], [-60, -54.5], [-65, -56], [-69, -55.4], [-71, -50], [-68, -41], [-60, -34], [-52, -27]], 8);
/* 洄游路線（示意）：大部分在福克蘭群島北方折返，少數繞到群島南方 */
const way = (a, b) => { const A = spline(a.map(geo)), B = spline(b.map(geo)); return [A, measure(A), B, measure(B)] };
const MAIN = way([[-54, -36.5], [-57.3, -39.8], [-60.6, -43], [-62.2, -46], [-61, -48.3]], [[-61, -48.3], [-58.6, -49], [-56.2, -47.4], [-55.2, -44.4], [-53, -40.8], [-50, -36.5]]);
const FAR = way([[-54, -36.5], [-57.5, -39.8], [-61.4, -43.5], [-63.5, -47], [-63.6, -50.4]], [[-63.6, -50.4], [-61.6, -53.5], [-57, -53.2], [-54.4, -49.6], [-54.6, -45.4], [-52.6, -41], [-50, -36.5]]);
const isle = (a, b, r, k) => { const [x, y] = geo([a, b]); g.beginPath(); g.ellipse(x, y, r, r * .62, k, 0, 7); g.fill() };
const map = (t, v) => { water(v.top, '#5fcbd0', '#1b86a6'); g.save(); trace(shelf, true); g.fillStyle = 'rgba(190,245,232,.4)'; g.fill(); g.restore(); ripple(t); g.save(); g.lineJoin = 'round'; trace(land, true); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 22 + 4 * Math.sin(t * 1.3); g.stroke(); g.strokeStyle = '#fff3d2'; g.lineWidth = 11; g.stroke(); g.fillStyle = '#e8cf94'; g.fill(); g.clip(); g.fillStyle = 'rgba(126,156,92,.5)'; for (const [x, y, l] of swirls) { g.beginPath(); g.ellipse(x * .62 - 20, y, l * .8, l * .42, .3, 0, 7); g.fill() } g.restore();
 g.fillStyle = '#fff3d2'; isle(-60.4, -51.7, 25, .2); isle(-58.4, -51.7, 24, -.2); g.fillStyle = '#c9c07f'; isle(-60.4, -51.7, 19, .2); isle(-58.4, -51.7, 18, -.2) };

/* ── 一、一年的旅程 ── */
const school = [[0, 0], [-.07, 20], [-.09, -19], [-.16, 6], [-.2, 27], [-.22, -21], [-.29, 2], [-.33, 24], [-.02, 0, FAR], [-.17, 0, FAR]];
const dash = (P, L, u, c, w = 6) => { if (u <= 0) return; const n = Math.floor(u * 60); g.save(); g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w; g.setLineDash([2, 15]); g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = at(P, L, i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.restore() };
const trip = (s, t, v) => { map(t, v); const a = ez(s / 4.2), b = ez((s - 4.7) / 4.4); layer(.6, () => { dash(FAR[0], FAR[1], a, CREAM, 4); dash(FAR[2], FAR[3], b, SUN, 4) }); dash(MAIN[0], MAIN[1], a, CREAM); dash(MAIN[2], MAIN[3], b, SUN); const u = a + b; const [sx, sy] = geo(v.wide ? [-69, -33] : [-68.6, -36.5]); layer(ez(s + 1), () => { text('南美洲', sx, sy, big(26, 13), INK); text('South America', sx, sy + big(25, 15), big(19, 11.5), INK) }); const [fx, fy] = geo([-59.4, -55.2]); layer(ez((s - 3) / .6), () => { text('福克蘭群島', fx + 45, fy + 14, big(22, 12), INK); text('Falkland Islands', fx + 45, fy + 14 + big(21, 13), big(17, 11), INK) });
 school.forEach(([d, w, R = MAIN], i) => { const q = u + d, k = s > 0 ? q : -.1 + d, m = cl(k + .12, 0, 2), [x, y, r] = m < 1 ? at(R[0], R[1], m) : at(R[2], R[3], m - 1), size = 38 + 40 * ez(m), o = w * (.7 + .5 * ez(m)); squid(x - Math.sin(r) * o, y + Math.cos(r) * o, r, size, t * 5 + i, cl((k + .32) * 6)) });
 const X = v.wide ? 790 : 735; tag('幼年：南下成長', 'Young squid grow, moving south', X, v.wide ? 70 : -135, (s - .3) / .5, TEAL); tag('成熟：北上產卵', 'Adults return north to spawn', X, v.wide ? 190 : 0, (s - 4.9) / .5, CORAL); tag('大多在福克蘭群島以北折返', 'Most turn back north of the Falklands', v.wide ? 790 : 610, v.wide ? 330 : 715, (s - 5.4) / .5, INK, CREAM, 23, 13) };

/* ── 二、每年的捕獲量：浪一樣的起伏，高峰處魷魚躍起 ── */
const CX = i => 130 + i * 38.5, CY = v => 500 - v * 3.35, PEAK = [1, 9, 17], LOW = [6, 18];
const years = (s, t, v) => { water(v.top, '#ffe9b8', '#ffc98f'); sun(870, v.wide ? 70 : -130, 44, t); const n = cl(s / 5.6) * 20, P = []; for (let q = 0; q <= n + .001; q += .1) { const i = Math.min(19, Math.floor(q)), f = ez(q - i); P.push([CX(q), CY(CATCH[i] + (CATCH[i + 1] - CATCH[i]) * f)]) } const tip = P[P.length - 1] || [CX(0), CY(70)];
 [50, 100].forEach(k => { g.fillStyle = 'rgba(29,59,72,.18)'; g.fillRect(CX(0), CY(k), 770, 2); text(String(k), CX(0) - 12, CY(k) + 8, big(22, 12), INK, 'right') }); text('全球捕獲量（萬噸）', v.wide ? 236 : 30, CY(100) - (v.wide ? 122 : 215), big(24, 13), INK, 'left'); text('Global catch (10,000 t)', v.wide ? 236 : 30, CY(100) - (v.wide ? 96 : 215 - 44), big(19, 11.5), INK, 'left');
 if (P.length > 1) { const w = g.createLinearGradient(0, 110, 0, 520); w.addColorStop(0, '#6fd6d2'); w.addColorStop(1, '#127f9e'); g.fillStyle = w; g.beginPath(); g.moveTo(CX(0), 510); P.forEach(([x, y], i) => g.lineTo(x, y + Math.sin(x * .05 + t * 3) * 3)); g.lineTo(tip[0], 510); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach(([x, y], i) => { const Y = y + Math.sin(x * .05 + t * 3) * 3; i ? g.lineTo(x, Y) : g.moveTo(x, Y) }); g.stroke() }
 g.fillStyle = '#127f9e'; g.fillRect(CX(0), 508, 770, 5); [0, 5, 10, 15, 20].forEach(i => text(String(1998 + i), CX(i), 510 + big(32, 17), big(22, 12), INK));
 if (s > 0 && n < 20) { const q = P[Math.max(0, P.length - 4)] || tip; squid(tip[0], tip[1] - 20, Math.atan2(tip[1] - q[1], tip[0] - q[0] + .01), 78, t * 7) }
 PEAK.forEach((i, k) => { const u = (s - i / 20 * 5.6 - .1) / .5; pop(CX(i) + (i === 17 ? 0 : 6), CY(CATCH[i]) - (v.wide ? 30 : 44), u, () => { text(String(1998 + i), 0, 0, big(28, 14), CORAL) }); if (s > 6) squid(CX(i) + (k ? -40 : 46), CY(CATCH[i]) + 62 - Math.abs(Math.sin(t * 2.4 + k)) * 14, -PI / 2 + .25, 66, t * 5 + k, ez((s - 6) / .4)) });
 LOW.forEach(i => pop(CX(i), CY(CATCH[i]) + (v.wide ? 38 : 56), (s - i / 20 * 5.6 - .1) / .5, () => text(String(1998 + i), 0, 0, big(24, 13), TEAL)));
 tag('高峰與低谷相差數倍', 'Peak years were several times higher than low years', 500, v.wide ? 590 : 700, (s - 6.2) / .5, INK, CREAM, 24, 13) };

/* ── 三、海水較冷與較暖的年份 ── */
const spot = []; { const r = rnd(14); for (let i = 0; i < 12; i++) spot.push([(i % 3 - 1) * 105 + (r() - .5) * 40, (Math.floor(i / 3) - 1.5) * 82 + (r() - .5) * 26, r() * 6, r() - .5]) }
const temps = (s, t, v) => { const mid = 500, lo = v.wide ? 60 : -60; water(v.top, '#7fc8ec', '#2563a8'); g.save(); g.beginPath(); g.moveTo(1900, -900); for (let y = -900; y <= 1500; y += 20) g.lineTo(mid + Math.sin(y * .02 + t * 1.4) * 12, y); g.lineTo(1900, 1500); g.clip(); water(v.top, '#ffd9a0', '#ef8a63'); g.restore(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 7; g.beginPath(); for (let y = -900; y <= 1500; y += 20) g.lineTo(mid + Math.sin(y * .02 + t * 1.4) * 12, y); g.stroke(); bubbles(t, v.top);
 [[270, 11, '海水較冷', 'Cooler sea', '魷魚較多', 'More squid', COLD, .28, 0], [735, 3, '海水較暖', 'Warmer sea', '魷魚較少', 'Fewer squid', CORAL, .92, 2.2]].forEach(([x, n, zh, en, r, ren, c, h, d]) => { const k = s - d; tag(zh, en, x, lo, (k + .7) / .5, c); thermo(n > 3 ? x - 215 : 930, 290, .55 + (h - .55) * ez(k / 1.3), c, .9);
  for (let i = 0; i < n; i++) { const [a, b, p, q] = spot[n === 3 ? [1, 5, 9][i] : i], u = ez((k - .5 - i * .12) / 1.3); if (u <= 0) continue; const dir = -PI / 2 + .35 + q * .3 + Math.sin(t * .8 + p) * .12; squid(x + 35 + a + Math.sin(t * .7 + p) * 12 - (1 - u) * 160, 300 + b + Math.cos(t * .9 + p) * 9 + (1 - u) * 340, dir, 92, t * 5 + p, u) }
  tag(r, ren, x + 20, v.wide ? 520 : 570, (k - 2) / .5, CREAM, c, 30, 15) });
 tag('65% 的漁場海域有此關係', 'Seen across 65% of the fishing ground', 500, v.wide ? 592 : 720, (s - 5.4) / .5, INK, CREAM, 23, 13) };

/* ── 四、渦流漸強，魷魚聚集 ── */
const ED = [[-55.5, -40.8, 78, 1], [-58.2, -46.2, 92, -1], [-50.5, -45.2, 86, 1], [-53, -51, 74, -1]].map(([a, b, r, d]) => [...geo([a, b]), r, d]);
const eddies = (s, t, v) => { map(t, v); const u = ez((s - .3) / 4.5); ED.forEach(([x, y, r, d], i) => { g.save(); const q = g.createRadialGradient(x, y, 4, x, y, r * 1.25); q.addColorStop(0, `rgba(8,82,124,${.55 * u})`); q.addColorStop(1, 'rgba(8,82,124,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.25, 0, 7); g.fill(); g.restore(); eddy(x, y, r, d * (t * .5 + Math.max(0, s) * (.4 + u)), .25 + .75 * u) });
 for (let i = 0; i < 14; i++) { const k = i < 3 ? 1 : ez((s - .8 - (i - 3) * .34) / 1); if (k <= 0) continue; const [x, y, r, d] = ED[i % 4], a = d * (t * .42 + i * 2.1), R = r * (1.02 + (i % 3) * .16) + (1 - k) * 420; squid(x + Math.cos(a) * R, y + Math.sin(a) * R * .86, a + d * PI / 2, 60, t * 5 + i, k) }
 const X = v.wide ? 860 : 790; tag('渦流較強', 'Stronger eddies', X, v.wide ? 70 : -70, (s - .3) / .5, TEAL); tag('魷魚較多', 'More squid', X, v.wide ? 180 : 60, (s - 3) / .5, CREAM, CORAL, 30, 15); pop(X, v.wide ? 300 : 205, (s - 5) / .5, () => text('r = 0.53', 0, 0, big(42, 20), CORAL)) };

/* ── 五、從大氣到魷魚的連鎖 ── */
const cloud = (x, y, k, c) => { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[-34, 6, 24], [-8, -10, 32], [26, 2, 26], [0, 12, 28]]) { g.moveTo(x + (a + r) * k, y + b * k); g.arc(x + a * k, y + b * k, r * k, 0, 7) } g.fill() };
const icons = [
 (s, t) => { g.fillStyle = '#9ad7e8'; g.fillRect(-130, -130, 260, 260); g.fillStyle = '#8fae6a'; g.beginPath(); g.ellipse(0, 128, 170, 70, 0, 0, 7); g.fill(); const u = 1 - .75 * ez((s - .5) / 2); g.strokeStyle = '#2f7fd0'; g.lineCap = 'round'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const q = (t * 1.3 + i * .37) % 1; g.globalAlpha = (i / 9 < u ? 1 : 0) * (1 - q * .5); g.beginPath(); g.moveTo(-60 + i * 15, 0 + q * 62); g.lineTo(-65 + i * 15, 16 + q * 62); g.stroke() } g.globalAlpha = 1; cloud(Math.sin(t) * 5, -28, .75 + .55 * u, '#fff') },
 (s, t) => { g.fillStyle = '#3fb3c4'; g.fillRect(-130, -130, 260, 260); const u = ez((s - .3) / 1.6), k = 1 + .05 * Math.sin(t * 2); g.fillStyle = '#ff9d6b'; g.globalAlpha = u; g.beginPath(); g.ellipse(6, -44, 92 * k, 30 * k, -.08, 0, 7); g.fill(); g.fillStyle = '#2563c4'; g.beginPath(); g.ellipse(-8, 40, 92 * k, 32 * k, -.08, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + t * .9, x = Math.cos(a) * 62, y = Math.sin(a) * 58; g.globalAlpha = u; g.save(); g.translate(x, y); g.rotate(a + PI / 2); g.beginPath(); g.moveTo(-15, 0); g.lineTo(9, 0); g.stroke(); g.beginPath(); g.moveTo(17, 0); g.lineTo(5, -8); g.lineTo(5, 8); g.fill(); g.restore() } g.globalAlpha = 1 },
 (s, t) => { g.fillStyle = '#4a9fe0'; g.fillRect(-130, -130, 260, 260); eddy(28, 6, 68, t * 1.4, ez(s / 1.8)); thermo(-62, 6, .85 - .6 * ez((s - .3) / 1.6), COLD, .78) },
 (s, t) => { g.fillStyle = '#1f93ad'; g.fillRect(-130, -130, 260, 260); for (let i = 0; i < 6; i++) { const u = ez((s - .2 - i * .22) / .7); if (u > 0) squid([-48, 8, 56, -22, 36, -66][i], [30, 6, 34, -42, -52, -20][i] + (1 - u) * 160 + Math.sin(t * 2 + i) * 5, -PI / 2 + .3, 66, t * 5 + i, u) } }];
const LINK = [['南美季風減弱', 'Weaker monsoon', '#b86a16'], ['海氣模態增強', 'Stronger pattern', '#8450a8'], ['海水變冷、渦流變強', 'Cooler sea, stronger eddies', COLD], ['魷魚變多', 'More squid', CORAL]];
const chain = (s, t, v) => { water(v.top, '#c9f0ea', '#7fd0d0'); ripple(t, .7); const at4 = v.wide ? [[130, 235], [377, 235], [624, 235], [871, 235]] : [[265, 20], [735, 20], [265, 430], [735, 430]], R = v.wide ? 105 : 140, step = 1.75;
 at4.forEach(([x, y], i) => { const k = s - i * step; if (i) { const [a, b] = at4[i - 1], u = ez((k + .7) / .6), d = Math.hypot(x - a, y - b), q = Math.atan2(y - b, x - a), p = R + 6, e = d - R - 14; if (u > 0) { g.save(); g.translate(a, b); g.rotate(q); g.strokeStyle = g.fillStyle = CORAL; g.lineCap = 'round'; g.lineWidth = 9; if (e - p > 30) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p + (e - p - 12) * u, 0); g.stroke() } g.beginPath(); const h = p + (e - p) * u; g.moveTo(h + 6, 0); g.lineTo(h - 17, -15); g.lineTo(h - 17, 15); g.fill(); g.restore() } }
  pop(x, y, (k + .3) / .5, () => { g.fillStyle = 'rgba(29,59,72,.2)'; g.beginPath(); g.arc(4, 7, R + 7, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, R + 7, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.scale(R / 115, R / 115); icons[i](k, t); g.restore() }) });
 LINK.forEach(([zh, en, c], i) => { const [x, y] = at4[i]; tag(zh, en, x, y + R + (v.wide ? 52 : 40), (s - i * step - .2) / .5, c, CREAM, v.wide ? 23 : 26, 12.5) });
 tag('模態與魷魚數量：r = 0.61', 'Pattern and squid abundance', 500, v.wide ? 520 : 735, (s - 7) / .5, CREAM, CORAL, 28, 14.5) };

/* ── 六、翹翹板：有利的模態與變暖的海水 ── */
const seesaw = (s, t, v) => { water(v.top, '#ffe9b8', '#ffd09a'); const sea = v.wide ? 500 : 560, wave = d => { g.beginPath(); g.moveTo(-900, 1500); for (let x = -900; x <= 1900; x += 20) g.lineTo(x, sea + d + Math.sin(x * .014 + t * 1.1 + d) * 10); g.lineTo(1900, 1500); g.fill() }; const warm = ez((s - 2.6) / 2.4), tilt = -.17 * ez((s - .5) / .9) * (1 - warm) + .02 * Math.sin(t * 1.7); g.fillStyle = '#fff'; wave(-6);
 g.fillStyle = '#55b9c4'; wave(4); g.save(); g.globalAlpha = warm * .9; g.fillStyle = '#f59b78'; wave(4); g.restore();
 g.fillStyle = '#b06f35'; g.beginPath(); g.moveTo(500, 380); g.lineTo(452, sea + 26); g.lineTo(548, sea + 26); g.fill(); g.save(); g.translate(500, 378); g.rotate(tilt); g.fillStyle = '#d99550'; g.beginPath(); g.roundRect(-370, -13, 740, 26, 13); g.fill(); g.fillStyle = '#b06f35'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill();
 const a = back(cl((s + .2) / .6)); if (s > -.2) { g.save(); g.translate(-265, -13); g.scale(a, a); g.fillStyle = CREAM; g.beginPath(); g.arc(0, -84, 86, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(0, -84, 78, 0, 7); g.clip(); g.translate(0, -84); g.scale(.68, .68); icons[1](9, t); g.restore(); g.restore() }
 const k = (s - 2.2) / .5; if (k > 0) { const q = back(k), r = 44 + 34 * warm; g.save(); g.translate(265, -13 - r * 1.05 - 180 * (1 - ez(k * 1.2))); g.scale(q, q); sun(0, 0, r, t); g.restore() } g.restore();
 for (let i = 0; i < 6; i++) { const [x, y] = [[120, 70], [250, 100], [380, 62], [620, 98], [750, 66], [880, 104]][i]; const gone = i > 2 ? warm * .85 : 0; squid(x + Math.sin(t * .8 + i) * 18, sea + y + (v.wide ? -8 : 20), i % 2 ? -.15 : .15, 74, t * 5 + i, 1 - gone) }
 tag('有利的海氣模態', 'Favorable pattern', 235, v.wide ? 60 : -20, (s - .1) / .5, '#8450a8'); tag('海水持續變暖', 'Warming sea', 765, v.wide ? 60 : -20, (s - 2.4) / .5, CORAL); tag('魷魚數量可能更難預測', 'Squid numbers may become harder to predict', 500, v.wide ? 150 : 95, (s - 5.2) / .5, INK, CREAM, 25, 13.5) };

const swim = (s, t, v) => { water(v.top, '#4cc3cb', '#127f9e'); if (v.wide) for (let i = 0; i < 7; i++) { const u = (i * .37 + t * (.035 + i % 3 * .008)) % 1; squid(-260 + 1520 * u, 602 + Math.sin(t + i) * 14, .06 * Math.sin(t + i), 90, t * 4 + i) } };
const parts = [trip, years, temps, eddies, chain, seesaw, swim];
const scene = K.sweep(S, CARD, parts);
/* ── 結論頁（版面與圖的畫法在 film.js 的 board、chart） ── */
const finale = K.board([
 { t: ['哪些年份魷魚較多？', 'Which years have more squid?'], draw: K.chart.rel([['1、2 月海水越冷', 'Cooler sea, Jan–Feb', '魷魚越多', 'more squid', 1], ['3 至 5 月渦流越強', 'Stronger eddies, Mar–May', '魷魚越多', 'more squid', 1]]), d: 1, r: ['海水冷、渦流強，|魷魚較多', 'Cool water and strong|eddies favor squid'] },
 { t: ['與魷魚數量的相關（r）', 'Correlation with squid (r)'], draw: K.chart.bars([['海洋渦流', 'Eddies', .53, '0.53', '#2f7fb0'], ['海氣模態', 'Ocean–air pattern', .61, '0.61', '#8450a8']], .7), d: 1, r: ['海氣模態越強，|魷魚越多', 'A stronger pattern,|more squid'] },
 { t: ['未來會如何？', 'What comes next?'], draw: K.chart.rel([['有利的海氣模態', 'Favorable pattern', '魷魚可能增加', 'squid may increase', 1], ['海水持續變暖', 'Continued warming', '抵銷有利的條件', 'offsets the gains', -1]]), d: 0, r: ['兩者可能互相抵銷，|數量更難預測', 'They may cancel out,|making squid hard to predict'] }],
 [['海洋與大氣的變化，或許能幫助我們預測魷魚資源；', '但海水持續變暖，可能抵銷有利的環境。'], ['Ocean and atmosphere may help us anticipate squid resources,', 'but continued warming could cancel out favorable conditions.'], ['海洋與大氣的變化，或許能幫助預測魷魚資源；', '但海水持續變暖，可能抵銷有利的環境。'], ['Ocean and atmosphere may help us anticipate squid,', 'but warming could cancel out favorable conditions.']]);
return { S, END, CARD, cards, finale, scene, REST: S[3] - .7, words: '大多在以折返南美洲福克蘭群島幼年下成長熟北上產卵全球捕獲量（萬噸）高峰與低谷相差數倍海水較冷暖魷魚多少的漁場域有此關係渦流強季風減弱氣模態增變利持續可能更難預測' };
});
