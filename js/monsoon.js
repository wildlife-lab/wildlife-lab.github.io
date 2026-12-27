/* 動畫簡介：季風與綠蠵龜產卵（Liu et al. 2025, Global Ecology and Conservation 60: e03600）
   數字取自論文內文、表 1、圖 2；島形與每月風向依論文圖 1 描繪；爬痕位置為示意。
   播放器與共用工具在 film.js。 */
makeFilm('monsoon', K => {
const { g, W, H, cl, ez, fade, rnd, spline, measure, at, trace, say, turtle } = K;
const C = { sea: '#0f5377', reef: '#1f8296', sand: '#ecd9a8', land: '#5d7264', ink: '#fbf8f0', soft: '#dbe9ec', north: '#ff9a4d', south: '#d9c2ff', wind: '#e8f6fa' };
/* 節奏：每一段先出現文字，CARD 秒後畫面接著動；每個月停留 MON 秒，先看風向，再同時看南北岸的數字與長條圖 */
const CARD = 1.2, MON = 4.6, PH = CARD + MON * 2, S = [0, CARD + 6.4, CARD * 2 + 12.6, CARD * 2 + 12.6 + PH * 3, CARD * 3 + 12.6 + PH * 3 + 11.6], END = S[4] + 15;
const cards = [ /* 畫面中的解說：起始秒數、中文、英文 */
 [S[0], '2021 年 4 月到 9 月，我們在太平島夜間巡邏，記錄綠蠵龜上岸的爬痕。', 'From April to September 2021 we patrolled Taiping Island at night and recorded the tracks of green sea turtles coming ashore.'],
 [S[1], '夏季吹起西南季風，南岸迎風，北岸背風。', 'When the southwest monsoon arrives in summer, the south coast faces the wind and the north coast is sheltered.'],
 [S[2], '四、五月：東北季風逐漸轉為西南季風，兩岸都有海龜上岸。', 'April and May: the northeast monsoon gives way to the southwest monsoon, and turtles come ashore on both coasts.'],
 [S[2] + PH, '六、七月：西南季風盛行，北岸的爬痕持續多於迎風的南岸。', 'June and July: the southwest monsoon prevails, and the north coast keeps more tracks than the windward south coast.'],
 [S[2] + PH * 2, '八、九月：季風再度轉換，爬痕集中到北岸。', 'August and September: the monsoon shifts again and tracks concentrate on the north coast.'],
 [S[3], '成功產卵的母龜，上岸後走的路線較長，也較曲折。', 'Turtles that nested successfully took longer, more winding routes on the beach.']];
const months = [ /* 月份、北岸爬痕數、南岸爬痕數、主要風向（度，北為 0）、風的一致程度、風向說明、十六方位風向比例（%，由北順時針，讀自論文圖 1b） */
 ['4 月', 'Apr', 14, 6, 67.5, .9, '東北東風', 'ENE wind', [1, 2, 6, 47, 32, 5, 4, 1, 1, 0, 0, 0, 0, 0, 0, 0]],
 ['5 月', 'May', 51, 39, 79, .5, '風向轉換中', 'Wind shifting', [1, 4, 9, 15, 14, 6, 8, 7, 15, 8, 4, 3, 1, 0, 0, 0]],
 ['6 月', 'Jun', 78, 56, 202.5, .95, '南南西風', 'SSW wind', [0, 0, 0, 0, 1, 2, 3, 8, 28, 33, 23, 4, 0, 0, 0, 0]],
 ['7 月', 'Jul', 122, 81, 225, 1, '西南風', 'SW wind', [2, 3, 3, 2, 2, 1, 1, 1, 3, 21, 36, 14, 1, 0, 0, 0]],
 ['8 月', 'Aug', 206, 76, 188, .7, '南風', 'S wind', [1, 5, 3, 2, 3, 4, 6, 11, 18, 18, 9, 6, 4, 2, 0, 0]],
 ['9 月', 'Sep', 235, 85, 67.5, .7, '東北東風', 'ENE wind', [1, 3, 5, 16, 13, 6, 4, 4, 14, 9, 11, 7, 2, 0, 0, 0]]];
const phases = [['東北季風轉西南季風', 'NE to SW transition'], ['西南季風', 'SW monsoon'], ['西南季風轉東北季風', 'SW to NE transition']];

/* ── 島與礁盤（論文圖 1 的輪廓） ── */
const map = P => P.map(([x, y]) => [(x - 583) * 1.9 + 500, (y - 503) * 1.9 + 318]);
const northP = map([[489, 562], [500, 547], [522, 531], [545, 520], [580, 505], [620, 490], [660, 477], [690, 473]]);
const southP = map([[707, 495], [690, 510], [665, 526], [635, 544], [608, 559], [583, 568], [553, 572]]);
const island = spline([...northP, ...map([[704, 480]]), ...southP, ...map([[525, 577], [500, 576]])], true);
const reef = spline(map([[387, 540], [395, 518], [430, 503], [475, 491], [520, 470], [570, 450], [620, 428], [670, 405], [710, 398], [750, 410], [775, 435], [780, 470], [768, 495], [735, 507], [713, 530], [698, 562], [660, 585], [610, 600], [560, 607], [500, 600], [440, 592], [405, 575]]), true);
const nC = spline(northP), sC = spline(southP), nL = measure(nC), sL = measure(sC), iL = measure([...island, island[0]]), iC = [...island, island[0]];
/* 每一道爬痕一條短線：數量與月份照論文，位置隨機 */
const marks = []; { const r = rnd(77); months.forEach((m, k) => [[m[2], nC, nL, 0], [m[3], sC, sL, 1]].forEach(([n, P, L, s]) => { for (let i = 0; i < n; i++) { const p = at(P, L, .02 + .96 * r()), a = p[2] + Math.PI / 2, l = 9 + r() * 17; marks.push({ k, s, d: r(), x: p[0], y: p[1], dx: Math.cos(a) * l, dy: Math.sin(a) * l }) } })) }
const gusts = []; { const r = rnd(5); for (let i = 0; i < 70; i++) gusts.push([r(), r(), .6 + r() * .8, r()]) }

/* 島上的樹叢與海面波光：位置固定，只算一次 */
const trees = [], glint = []; { const r = rnd(21), p = new Path2D(); island.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); while (trees.length < 230) { const x = 300 + r() * 440, y = 180 + r() * 300; if (g.isPointInPath(p, x, y)) trees.push([x, y, 5 + r() * 8, r()]) } trees.sort((a, b) => a[1] - b[1]); for (let i = 0; i < 90; i++) glint.push([r() * 1700 - 350, r() * 900 - 140, 10 + r() * 18, r() * 6.3]) }
const drawMap = (t, al) => { g.save(); g.globalAlpha = al; const s = g.createRadialGradient(500, 320, 120, 500, 320, 760); s.addColorStop(0, '#1a6f95'); s.addColorStop(1, '#0c4465'); g.fillStyle = s; g.fillRect(-900, -700, W + 1800, H + 1400);
 g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#bfe6ee'; for (const [x, y, l, p] of glint) { g.globalAlpha = al * .3 * Math.max(0, Math.sin(t * .8 + p)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke() }
 g.globalAlpha = al; trace(reef, 1); g.fillStyle = C.reef; g.fill(); g.lineWidth = 3; g.strokeStyle = `rgba(214,244,244,${.35 + .15 * Math.sin(t * 1.1)})`; g.stroke();
 trace(island, 1); g.fillStyle = C.land; g.fill(); g.save(); g.clip(); for (const [x, y, z, k] of trees) { g.fillStyle = '#566b5d'; g.beginPath(); g.arc(x + 1.5, y + 2, z, 0, 7); g.fill(); g.fillStyle = k > .5 ? '#677d6d' : '#61776a'; g.beginPath(); g.arc(x, y, z * .85, 0, 7); g.fill() } g.restore();
 trace(island, 1); g.lineWidth = 13; g.strokeStyle = C.sand; g.stroke(); g.restore() };
/* 風：每條短線沿著風向移動 */
const wind = (t, from, power, al) => { const a = (from + 90) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a); g.save(); g.lineCap = 'round'; g.lineWidth = 2.6; g.strokeStyle = C.wind;
 for (const [x, y, v, p] of gusts) { const u = (t * .17 * v + p) % 1, D = 1300, s = (u - .5) * D, o = (y - .5) * D, l = 34 + 46 * power, X = W / 2 + ux * s - uy * o, Y = H / 2 + uy * s + ux * o;
  g.globalAlpha = al * (.35 + .4 * power) * Math.sin(u * Math.PI) * (x < .35 + power * .65 ? 1 : 0); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + ux * l / 2 - uy * 5, Y + uy * l / 2 + ux * 5, X + ux * l, Y + uy * l); g.stroke() } g.restore() };
const coastNames = (n, m = n) => { g.save(); g.globalAlpha = n; say('北岸 North', 372, 196, 25, '#ffc496', 'right'); g.globalAlpha = m; say('南岸 South', 690, 478, 25, C.south); g.restore() };
/* 目前要看的海岸：沿岸打一圈柔光 */
const glow = (P, color, al) => { if (al <= 0) return; g.save(); g.lineCap = 'round'; g.strokeStyle = color; for (const [w, a] of [[54, .16], [34, .26]]) { g.globalAlpha = al * a; g.lineWidth = w; trace(P); g.stroke() } g.restore() };

/* 風向盤：淺色區塊是當月各方位的比例，箭頭是主要風向 */
const mixRose = (a, b, m) => a.map((v, i) => v + (b[i] - v) * m);
const dial = (x, y, R, rose, from, sure, zh, en, al) => { g.save(); g.globalAlpha = al; g.fillStyle = 'rgba(8,46,68,.62)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(232,246,250,.55)'; g.stroke();
 g.beginPath(); rose.forEach((v, i) => { const a = (i * 22.5 - 90) * Math.PI / 180, q = R * .94 * Math.sqrt(v / 50); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) }); g.closePath(); g.fillStyle = 'rgba(191,230,238,.5)'; g.fill();
 g.save(); g.translate(x, y); g.rotate((from + 180) * Math.PI / 180); g.globalAlpha = al * (.35 + .65 * sure); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, R * .62); g.lineTo(0, -R * .4); g.stroke(); g.beginPath(); g.moveTo(0, -R * .72); g.lineTo(R * .2, -R * .32); g.lineTo(-R * .2, -R * .32); g.fill(); g.restore();
 say('北 N', x, y - R - 10, 19, C.soft, 'center', 11); const z = say(zh, x, y + R + Math.max(26, 13 / K.px), 24, C.ink, 'center', 12.5); if (en) say(en, x, y + R + Math.max(26, 13 / K.px) + z, 19, C.soft, 'center', 11); g.restore() };
/* 每月爬痕長條圖：北岸在左、南岸在右 */
const bars = (x, y, w, h, k, f, al) => { g.save(); g.globalAlpha = al; const st = w / 6; g.fillStyle = 'rgba(232,246,250,.6)'; g.fillRect(x, y, w, 1.5);
 months.forEach((m, i) => { const q = i < k ? 1 : i > k ? 0 : f; [[m[2], C.north, 0], [m[3], C.south, 1]].forEach(([n, c, j]) => { g.fillStyle = c; g.globalAlpha = al * (i === k ? 1 : .72); const e = h * n / 235 * q; g.fillRect(x + st * i + st * .12 + j * st * .39, y - e, st * .35, e) }); g.globalAlpha = al; say(String(i + 4), x + st * (i + .5), y + Math.max(24, 13 / K.px), 20, i === k ? C.ink : C.soft, 'center', 11) }); g.restore() };

/* ── 沙灘近景 ── */
const up = spline([[300, 520], [292, 440], [372, 392], [262, 338], [350, 276], [282, 226], [310, 178]]), dn = spline([[310, 178], [236, 214], [196, 300], [206, 410], [190, 525]]);
const nn = spline([[630, 520], [634, 440], [622, 370], [640, 300], [682, 268], [720, 300], [724, 390], [716, 460], [722, 525]]);
const uL = measure(up), dL = measure(dn), nnL = measure(nn);
const track = (P, L, u) => { const n = Math.floor(L[L.length - 1] * u / 13); g.save(); g.strokeStyle = '#d6c39a'; g.lineWidth = 3; g.lineCap = 'round';
 for (let i = 0; i < n; i++) { const [x, y, a] = at(P, L, i * 13 / L[L.length - 1]); g.save(); g.translate(x, y); g.rotate(a); for (const m of [1, -1]) { g.beginPath(); g.moveTo(-5, m * 23); g.quadraticCurveTo(4, m * 19, 5, m * 9); g.stroke() } g.globalAlpha *= .6; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.stroke(); g.restore() } g.restore() };
const beach = (t, s, al) => { g.save(); g.globalAlpha = al; g.fillStyle = '#77654a'; g.fillRect(-400, -400, W + 800, H + 800);
 const r = rnd(9); g.fillStyle = 'rgba(255,244,214,.16)'; for (let i = 0; i < 420; i++) g.fillRect(r() * 1800 - 400, 90 + r() * 420, 2, 2);
 g.fillStyle = '#4d6353'; g.beginPath(); g.moveTo(-400, -400); g.lineTo(-400, 100); for (let x = -400; x <= 1400; x += 40) g.quadraticCurveTo(x + 20, 122 + 16 * Math.sin(x * 1.7), x + 40, 98 + 8 * Math.sin(x)); g.lineTo(1400, -400); g.fill();
 const sea = 500 + 9 * Math.sin(t * .9); for (const [o, c] of [[-13, 'rgba(232,248,250,.55)'], [0, '#14648a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-400, 1100); for (let x = -400; x <= 1400; x += 20) g.lineTo(x, sea + o + 7 * Math.sin(x / 70 + t * .5) + 4 * Math.sin(x / 31)); g.lineTo(1400, 1100); g.fill() }
 g.save(); g.beginPath(); g.rect(-400, -400, 1800, 400 + sea); g.clip(); /* 爬痕只在沙上 */
 const a = ez(s / 4.6) , b = cl((s - 6.6) / 2.8), c = cl((s - .6) / 6.4); track(up, uL, a); if (b > 0) track(dn, dL, b); track(nn, nnL, c); g.restore();
 const dig = ez((s - 4.6) / .8), cover = ez((s - 6) / .7); if (dig > 0) { g.save(); g.fillStyle = `rgba(38,30,20,${.62 * dig * (1 - .55 * cover)})`; g.beginPath(); g.ellipse(310, 172, 37 * dig, 27 * dig, 0, 0, 7); g.fill();
  const e = rnd(3); for (let i = 0; i < 16; i++) { const q = cl((s - 5.1 - i * .05) / .2) * (1 - cover); if (q > 0) { const an = i * 2.4, R = 4.4 * Math.sqrt(i); g.globalAlpha = al * q; g.fillStyle = '#ece6d8'; g.beginPath(); g.arc(310 + Math.cos(an) * R, 172 + Math.sin(an) * R * .72, 5.2, 0, 7); g.fill() } } g.restore() }
 const p = b > 0 ? at(dn, dL, b) : at(up, uL, a), mv = b > 0 ? b * 40 : a * 52; if (dig < .02 || b > 0) turtle(p[0], p[1], p[2], 78, mv, b > .9 ? (1 - b) * 10 : 1); else turtle(310, 116, -Math.PI / 2, 78, Math.sin(s * 5) * .8);
 const q = at(nn, nnL, c); turtle(q[0], q[1], q[2], 78, c * 58, c > .92 ? (1 - c) * 12 : 1);
 const la = ez((s - .6) / .8); g.globalAlpha = al * la; const z = Math.max(25, 13 / K.px), big = Math.max(40, 19 / K.px), y = z * 1.35 + big; say('成功產卵', 408, 208, 25, C.ink); say('Nested', 408, 208 + z * 1.05, 21, C.soft, 'left', 11); say('折返', 776, 258, 25, C.ink); say('Turned back', 776, 258 + z * 1.05, 21, C.soft, 'left', 11);
 g.globalAlpha = al * ez((s - 7) / .8); say('約 41 m', 408, 208 + y, 40, C.ink, 'left', 19); say('約 30 m', 776, 258 + y, 40, C.ink, 'left', 19); g.restore() };

/* ── 每一幕 ── */
const scene = (t, { wide, L, Rt }) => { const px = K.px, inBeach = fade(t, S[3], S[4]); if (inBeach < 1) drawMap(t, 1);
 if (t < S[1]) { /* 巡邏 */ const s = t - CARD, a = fade(s, -.1, S[1] - CARD), u = (.08 + Math.max(0, s) / 7) % 1, p = at(iC, iL, u); g.save(); g.globalAlpha = a; const l = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], 64); l.addColorStop(0, 'rgba(255,240,180,.95)'); l.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = l; g.fillRect(p[0] - 64, p[1] - 64, 128, 128); g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fill();
  say('珊瑚礁 Coral reef', 742, 176, 21, C.soft, 'center', 11); const z = say('太平島 Taiping Island', L, 62, 32, C.ink, 'left', 15), q = ez((s - .8) / 4); say(`${Math.round(201 * q)} 次巡邏 patrols`, L, 62 + z * 1.5, 30, '#ffdf8c', 'left', 14); say(`${Math.round(1049 * q).toLocaleString('en-US')} 道爬痕 tracks`, L, 62 + z * 2.75, 30, '#ffdf8c', 'left', 14); g.restore() }
 const dx = Rt - 104, dy = wide ? 446 : 716, dR = 84;
 if (t >= S[1] && t < S[2]) { /* 先看風，再看背風的北岸，最後看迎風的南岸 */ const s = t - S[1] - CARD, a = fade(t, S[1], S[2]), v = Math.min(a, ez((s + .1) / .8)), n = v * ez((s - 1.5) / .7), m = v * ez((s - 2.7) / .7); glow(nC, C.north, n * (1 - .6 * ez((s - 2.6) / .8))); glow(sC, C.south, m); wind(t, 225, 1, a); const F = 1 - ez((s - 1.4) / .8); dial(dx, dy, dR * (1 + .2 * F), months[3][8], 225, 1, '西南風', 'SW wind', v * (.6 + .4 * F)); coastNames(n, m); g.save(); g.globalAlpha = v; const z = say('西南季風', L, 62, 32, C.ink, 'left', 15); say('Southwest monsoon', L, 62 + z * 1.1, 24, C.soft, 'left', 12);
  g.globalAlpha = n; say('背風 sheltered', 372, 196 + Math.max(25, 13 / px) * 1.25, 22, C.ink, 'right', 11.5); g.globalAlpha = m; say('迎風 windward', 690, 478 + Math.max(25, 13 / px) * 1.25, 22, C.ink, 'left', 11.5); g.restore() }
 if (t >= S[2]) { /* 逐月累積的爬痕；最後一段留在島上 */ const last = t >= S[4], u = t - S[2], ph = cl(Math.floor(u / PH), 0, 2), v = u - ph * PH - CARD, card = v < 0, k = card ? ph * 2 - 1 : ph * 2 + (v >= MON ? 1 : 0), m = card ? MON : v - (k % 2) * MON, va = last ? ez((t - S[4]) / .9) : fade(t, S[2], S[3], .5);
  const nq = ez((m - 1.3) / 2), sq = nq, bq = nq, foc = (a, b) => .42 + .58 * Math.max(ez((m - a) / .4) * ez((b - m) / .4), ez((m - 3.5) / .5)), fw = foc(-1, 1.5), fn = foc(1.1, 99), fs = fn, fb = fn;
  if (!last && va > 0 && k >= 0 && !card) { glow(nC, C.north, va * (fn - .42) / .58 * ez((4 - m) / .5)); glow(sC, C.south, va * (fs - .42) / .58 * ez((4 - m) / .5)) }
  g.save(); g.lineCap = 'round'; g.lineWidth = 2.4; if (va > 0) for (const e of marks) { const o = last || e.k < k ? 1 : e.k > k ? 0 : ez(((e.s ? sq : nq) - e.d * .8) / .2); if (o > 0) { g.globalAlpha = va * o * .85; g.strokeStyle = e.s ? C.south : C.north; g.beginPath(); g.moveTo(e.x - e.dx * .15, e.y - e.dy * .15); g.lineTo(e.x + e.dx * o, e.y + e.dy * o); g.stroke() } } g.restore();
  if (!last && va > 0 && k < 0) wind(t, 67.5, .9, va);
  if (!last && va > 0 && k >= 0) { const all = va, tx = k ? 1 : ez(m / .4); if (tx > 0) { const va = all * tx, c = months[k], b = months[Math.max(0, k - 1)], mix = ez(m / 1.2), from = b[4] + (c[4] - b[4]) * mix, pow = b[5] + (c[5] - b[5]) * mix; wind(t, from, pow, va * (.45 + .55 * fw)); g.save(); g.globalAlpha = va; const z = say(`${c[0]} ${c[1]}`, L, 68, 48, C.ink, 'left', 21); say(phases[k >> 1][0], L, 68 + z * .9, 24, C.soft, 'left', 12); if (wide) say(phases[k >> 1][1], L, 68 + z * 1.48, 20, C.soft);
   const num = Math.max(56, 23 / px) * .95; g.globalAlpha = va * fn; say(String(Math.round(c[2] * nq)), 372, 196 + num, 56, '#ffb27a', 'right', 23); g.globalAlpha = va * fs; say(String(Math.round(c[3] * sq)), 690, 478 + num, 56, C.south, 'left', 23); g.restore(); coastNames(va * fn, va * fs);
   dial(dx, dy, dR * (1 + .2 * (fw - .42) / .58 * ez((3.4 - m) / .5)), mixRose(b[8], c[8], mix), from, pow, c[6], c[7], va * fw); const bw = wide ? 310 : 350, by = wide ? 556 : 780; bars(L, by, bw, wide ? 120 : 150, k, bq, va * fb); g.save(); g.globalAlpha = va * fb; say('每月爬痕數 Tracks per month', L, by - (wide ? 134 : 168), 20, C.ink, 'left', 11); g.restore() } } }
 if (inBeach > 0) beach(t, t - S[3] - CARD, inBeach); };
/* ── 結論頁（版面與圖的畫法在 film.js 的 board、chart） ── */
const finale = K.board([
 { t: ['每月爬痕數', 'Tracks per month'], draw: K.chart.line([['4 月', 'Apr', 0], ['9 月', 'Sep', 1]], [['北岸', '#d9691c', [14, 51, 78, 122, 206, 235]], ['南岸', '#7d5cc0', [6, 39, 56, 81, 76, 85]]], 250), d: 1, r: ['北岸增加得更多，|夏末有 73% 在北岸', 'North coast rose most:|73% of late-summer tracks'] },
 { t: ['上岸後的平均路線', 'Mean route on the beach'], draw: K.chart.bars([['成功產卵', 'Nested', 41, '41 m', '#0f7d8c'], ['折返', 'Turned back', 30, '30 m', '#7b8a92']], 45), d: 1, r: ['成功產卵的母龜|走得較長', 'Nesting females took|longer routes'] },
 { t: ['成功產卵的比例', 'Nesting success'], draw: K.chart.ring(22.6, '22.6%', '#e4572e', '1,049 道爬痕中的 237 道', '237 of 1,049 tracks'), r: ['大約每四到五道爬痕，|有一道成功產卵', 'About one success in every|four to five tracks'] }],
 [['環島都有沙灘，海龜能隨季風選擇上岸地點；', '規劃保育時，應一併考慮季風與各側海岸的條件。'], ['Beaches all around the island let turtles choose where to come ashore as the monsoon shifts.', 'Conservation should take the monsoon and each coast into account.'], ['環島都有沙灘，海龜能隨季風選擇上岸地點；', '保育應一併考慮季風與各側海岸的條件。'], ['Beaches all around let turtles choose with the monsoon;', 'conservation should consider wind and every coast.']]);
return { S, END, CARD, cards, finale, scene, REST: S[3] - .7 /* 沒有播放時停留的畫面：九月 */, words: '珊瑚礁每數盤中轉換北南岸次巡邏道爬痕太平島迎背風月轉成功產卵折返約東西季' };
});
