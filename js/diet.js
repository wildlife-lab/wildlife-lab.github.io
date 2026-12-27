/* 動畫簡介：阿根廷魷的食性與誤食的人造物（Chang et al. 2021, Frontiers in Marine Science 8: 675560）
   出現率（PO %）取自表 2，人造物取自內文與表 3、5，平均體長取自內文；畫面為示意。
   播放器與共用工具在 film.js。 */
makeFilm('diet', K => {
const { g, cl, ez, rnd, hop, big, layer, pop, text, tag, squid, RED } = K, { drawDissection, drawScissors, drawKrill, drawFish, drawBit } = filmKit, PI = Math.PI;
const CARD = 1.2 /* 文字出現後，畫面晚幾秒啟動 */, S = [0, 12, 22.5, 34, 44, 55], END = 69;
const INK = '#1d3b48', CREAM = '#fffaf0', CORAL = '#e4572e', TEAL = '#0f7d8c', BLUE = '#2f7fb0';
const cards = [
 [S[0], '296 隻阿根廷魷的胃裡，有些什麼？', 'What was inside the stomachs of 296 Argentine shortfin squid?'],
 [S[1], '甲殼類是牠們最主要的食物。', 'Crustaceans are their main food.'],
 [S[2], '從二月到四月，吃魚類與頭足類的比例逐漸增加。', 'From February to April, more of them had eaten fish and cephalopods.'],
 [S[3], '大約每五隻，就有一隻的胃裡有人造物。', 'About one squid in five had artifacts in its stomach.'],
 [S[4], '找到的 75 件人造物中，有 6 件確認為類塑膠材質。', 'Of the 75 artifacts found, six were identified as plastic-like.']];

/* ── 背景：實驗桌與海水 ── */
const water = (top, a, b) => { const q = g.createLinearGradient(0, top, 0, 800); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-900, -900, 2800, 2400) };
const dots = []; { const r = rnd(9); for (let i = 0; i < 70; i++) dots.push([r() * 1900 - 450, r(), 3 + r() * 7, .02 + r() * .04, r() * 6]) }
const bubbles = (t, top) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (const [x, p, r, k, q] of dots) { const u = (p + t * k) % 1; g.beginPath(); g.arc(x + Math.sin(t + q) * 7, 840 - u * (860 - top), r, 0, 7); g.stroke() } g.restore() };
const desk = top => { water(top, '#ffe6b8', '#ffd09c'); g.save(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; for (let i = -900; i < 1900; i += 90) { g.beginPath(); g.moveTo(i, -900); g.lineTo(i, 1500); g.moveTo(-900, i + 40); g.lineTo(1900, i + 40); g.stroke() } g.restore() };
const COLORS = ['#e4483a', '#2f9d8f', '#2b5fc4', '#8450a8', '#e0a020', '#3b4a52'];
const bit = (i, x, y, k, t) => drawBit(g, x, y, k, i * 1.7 + Math.sin(t + i) * .15, i % 3, COLORS[i % 6]);

/* ── 一、解剖：劃開外套膜，找到胃 ── */
const open = (s, t, v) => { desk(v.top); const y = v.wide ? 300 : 230, cut = ez((s - .6) / 2.6), wide = ez((s - 3.4) / 1.3), near = ez((s + .4) / .9), away = ez((s - 3.1) / .7); g.fillStyle = 'rgba(120,70,20,.22)'; g.beginPath(); g.roundRect(108, y - 172, 800, 360, 44); g.fill(); g.fillStyle = '#e7f1f3'; g.beginPath(); g.roundRect(100, y - 182, 800, 360, 44); g.fill(); g.fillStyle = '#b8dbe2'; g.beginPath(); g.roundRect(124, y - 158, 752, 312, 30); g.fill();
 g.save(); g.translate(118, y + 8); g.scale(4.2, 4.2); g.fillStyle = 'rgba(20,70,90,.18)'; g.beginPath(); g.ellipse(80, 7, 76, 17 + 10 * wide, 0, 0, 7); g.fill(); drawDissection(g, RED, cut, wide, t); if (near > 0 && away < 1) { g.globalAlpha *= near * (1 - away); drawScissors(g, 92 - 82 * cut + 26 * (1 - near) + 14 * away, -26 * (1 - near) - 26 * away, -.5, 1, .06 + .2 * Math.abs(Math.sin(s * 5))) } g.restore();
 const mx = 118 + 46 * 4.2, my = y + 8; layer(ez((s - 4.8) / .4), () => { g.strokeStyle = CORAL; g.lineWidth = 7; g.beginPath(); g.ellipse(mx, my, 74 + 4 * Math.sin(t * 4), 47 + 4 * Math.sin(t * 4), 0, 0, 7); g.stroke() }); tag('胃', 'Stomach', mx, my - (v.wide ? 105 : 130), (s - 5) / .5, CREAM, CORAL, 30, 15);
 const n = Math.round(296 * ez((s - 6) / 1.6)); pop(v.wide ? 330 : 500, v.wide ? 565 : 560, (s - 5.9) / .5, () => text(`${n} 隻 squid`, 0, 0, big(44, 21), TEAL)); layer((s - 6.2) / .4, () => text('2018、2019 年 2 至 4 月採集 Collected February–April', v.wide ? 700 : 500, v.wide ? 560 : 640, big(22, 11.5), INK)) };

/* ── 二、三類食物：出現在多少比例的胃裡 ── */
const FOOD = [['甲殼類', 'Crustaceans', 97, CORAL], ['魚類', 'Fish', 16, BLUE], ['頭足類', 'Cephalopods', 6, '#8450a8']];
const swarm = []; { const r = rnd(31); for (let i = 0; i < 9; i++) swarm.push([(i % 3 - 1) * 58 + (r() - .5) * 16, (Math.floor(i / 3) - 1) * 46 + (r() - .5) * 12, r() * .8 - .4, r() * 6]) }
const foods = (s, t, v) => { water(v.top, '#9fe6df', '#3aa9bb'); bubbles(t, v.top); [175, 500, 825].forEach((x, i) => { const k = s - i * 1.7, y = v.wide ? 225 : 190, [zh, en, p, c] = FOOD[i], q = ez((k - .3) / 1.4), R = 122;
 pop(x, y, (k + .3) / .5, () => { g.fillStyle = 'rgba(10,60,80,.2)'; g.beginPath(); g.arc(5, 9, R + 18, 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, R + 18, 0, 7); g.fill(); g.fillStyle = '#d5eef0'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 17; g.beginPath(); g.arc(0, 0, R + 8, -PI / 2, -PI / 2 + PI * 2 * p / 100 * q); g.stroke();
  if (i === 0) swarm.forEach(([a, b, r, h], j) => { const u = ez((k - .2 - j * .1) / .5); if (u > 0) drawKrill(g, a, b + Math.sin(t * 2 + h) * 5, 1.75 * u, r) }); else if (i === 1) drawFish(g, Math.sin(t) * 8, Math.sin(t * 1.6) * 6, 4, Math.sin(t * 1.3) * .08); else { g.save(); squid(Math.sin(t) * 6, 0, -.35 + Math.sin(t) * .05, 170, t * 4); g.restore() } });
 tag(zh, en, x, y + 180, (k - .1) / .5, c); pop(x, y + (v.wide ? 285 : 310), (k - .3) / .5, () => text(Math.round(p * q) + '%', 0, 0, big(66, 26), c)) }); layer((s - 4.8) / .5, () => text(v.wide ? '出現在多少比例的胃裡（有食物的 257 個胃） Share of the 257 stomachs with food' : '有食物的 257 個胃中，出現的比例', 500, v.wide ? 580 : 610, big(22, 12), INK)); if (!v.wide) layer((s - 4.8) / .5, () => text('Share of the 257 stomachs with food', 500, 660, big(20, 11.5), INK)) };

/* ── 三、逐月的變化：體型變大，魚類與頭足類增加（表 2 的 PO %） ── */
const PURPLE = '#8450a8', MONTH = [['2 月', 'Feb', 22, 99, 12, 0], ['3 月', 'Mar', 26, 99, 16, 10], ['4 月', 'Apr', 29, 91, 23, 11]];
const CUT = 26, SKIP = 88, GAP = 16; /* 甲殼類的長條在 26% 斷開，從 88% 接續，比例尺與其他長條相同 */
const months = (s, t, v) => { water(v.top, '#ffe9b8', '#ffcf9f'); const base = v.wide ? 502 : 500, U = v.wide ? 6.6 : 9.2; g.fillStyle = '#d9a764'; g.beginPath(); g.roundRect(40, base, 920, 12, 6); g.fill();
 const bar = (x, h, c, r = 14) => { if (h <= 0) return; g.fillStyle = 'rgba(120,70,20,.18)'; g.beginPath(); g.roundRect(x - 32, base - h + 6, 76, h - 6, 12); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x - 37, base - h, 74, h, [r, r, 0, 0]); g.fill() };
 /* 斷開處：兩條斜的波浪線，中間露出背景 */ const tear = (x, y) => { const edge = d => { for (let i = 0; i <= 12; i++) g.lineTo(x - 46 + i * 7.7, y + d + Math.sin(i / 12 * PI * 2) * 6 - (i - 6) * .9) }; g.fillStyle = '#ffdca9'; g.beginPath(); edge(-GAP / 2); g.lineTo(x + 47, y + GAP / 2); for (let i = 12; i >= 0; i--) g.lineTo(x - 46 + i * 7.7, y + GAP / 2 + Math.sin(i / 12 * PI * 2) * 6 - (i - 6) * .9); g.closePath(); g.fill(); g.strokeStyle = CORAL; g.lineWidth = 3; for (const d of [-GAP / 2, GAP / 2]) { g.beginPath(); edge(d); g.stroke() } };
 MONTH.forEach(([zh, en, ml, crab, fish, ceph], i) => { const x = 190 + i * 310, k = s - i * 2.1, size = ml * (v.wide ? 6 : 7.4), sy = v.wide ? 84 : -95; if (k > -.4) { squid(x - (1 - ez((k + .4) / .9)) * 260, sy + Math.sin(t * 1.5 + i) * 5, 0, size, t * 5 + i, ez((k + .4) / .5)); layer((k - .3) / .4, () => text(`平均 ${ml} cm`, x, sy + (v.wide ? 62 : 92), big(22, 12), INK)) }
  [[crab, CORAL, -92], [fish, BLUE, 0], [ceph, PURPLE, 92]].forEach(([p, c, d], j) => { const q = ez((k - .4 - j * .3) / 1), long = p > SKIP, h = (long ? (CUT + p - SKIP) * U + GAP : p * U) * q, cy = base - CUT * U - GAP / 2; bar(x + d, h, c); if (long && h > CUT * U + GAP) tear(x + d, cy);
   layer((k - .5 - j * .3) / .4, () => { text(Math.round(p * q) + '%', x + d, base - h - 12, big(30, 14.5), c); if (j === 0) drawKrill(g, x + d - 2, base - 60 * q, 1.35, Math.sin(t * 2 + i) * .1); else if (j === 1) drawFish(g, x + d, base - h / 2, 1.3, -.15 + Math.sin(t * 2 + i) * .1); else if (p > 5) squid(x + d, base - h / 2, -PI / 2, Math.min(62, h * .8), t * 4, q) }) });
  text(`${zh} ${en}`, x, base + big(42, 24), big(26, 13.5), INK) });
 layer(ez((s + .4) / .5), () => { [['甲殼類 Crustaceans', CORAL, 5, 590, 90, 622], ['魚類 Fish', BLUE, 232, 590, 600, 622], ['頭足類 Cephalopods', PURPLE, 372, 590, 90, 676]].forEach(([n, c, x, y, px, py]) => { if (!v.wide) { x = px; y = py } g.fillStyle = c; g.beginPath(); g.roundRect(x, y - 20, 24, 24, 6); g.fill(); text(n, x + 34, y, big(22, 12), INK, 'left') }) }); tag('甲殼類始終在九成以上（長條省略中段）', 'Crustaceans stayed above 90% (bars cut short)', v.wide ? 815 : 500, v.wide ? 583 : 768, (s - 1.6) / .5, CORAL, CREAM, 19, 12.5) };

/* ── 四、五隻中的一隻 ── */
const five = (s, t, v) => { water(v.top, '#7fd6e4', '#1f86ac'); bubbles(t, v.top); const y = v.wide ? 235 : 180, hit = ez((s - 2.2) / .8); for (let i = 0; i < 5; i++) { const x = 130 + i * 185 + (i < 3 ? -55 : i > 3 ? 62 : 0) * hit, u = ez((s + .6 - i * .18) / .9), on = i === 3; if (on) { layer(hit, () => { g.fillStyle = 'rgba(255,250,240,.92)'; g.beginPath(); g.arc(x, y, 142 * hit, 0, 7); g.fill(); g.strokeStyle = CORAL; g.lineWidth = 9; g.stroke() }) } g.save(); if (!on) g.globalAlpha *= 1 - .45 * hit; squid(x, y + (1 - u) * 420 + Math.sin(t * 1.6 + i) * 9, -PI / 2, on ? 210 + 24 * hit : 210, t * 4 + i, u); g.restore();
  if (on) for (let j = 0; j < 4; j++) { const w = ez((s - 3 - j * .3) / .8), a = j * 1.6 + .5 + t * .15; if (w > 0) { const X = x + Math.cos(a) * 104 * w, Y = y + Math.sin(a) * 100 * w; bit(j * 2 + 1, X, Y, 2.2 * w, t) } } }
 const q = ez((s - 4.2) / 1.4); tag('296 個胃，59 個有人造物', '59 of 296 stomachs', v.wide ? 330 : 500, v.wide ? 520 : 480, (s - 4) / .5, INK, CREAM, 28, 15); pop(v.wide ? 760 : 500, v.wide ? 540 : 640, (s - 4.2) / .5, () => text((19.9 * q).toFixed(1) + '%', 0, 0, big(80, 32), CORAL)) };

/* ── 五、顯微鏡下的 75 件人造物 ── */
const spot = []; { const r = rnd(77), D = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < 75; i++) { const q = Math.sqrt((i + .6) / 75) * .9; spot.push([Math.cos(i * D) * q, Math.sin(i * D) * q, r()]) } }
const SIX = [7, 18, 29, 41, 56, 68];
const scope = (s, t, v) => { water(v.top, '#ffe6b8', '#ffc894'); const x = v.wide ? 310 : 500, y = v.wide ? 306 : 105, R = v.wide ? 258 : 300, hit = ez((s - 3.4) / .9); g.fillStyle = 'rgba(120,70,20,.22)'; g.beginPath(); g.arc(x + 8, y + 12, R + 22, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, R + 20, 0, 7); g.fill(); const q = g.createRadialGradient(x, y, 20, x, y, R); q.addColorStop(0, '#fffdf6'); q.addColorStop(1, '#dcebe8'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
 spot.forEach(([a, b, h], i) => { const u = ez((s - .1 - i * .034) / .4); if (u <= 0) return; const six = SIX.indexOf(i), X = x + a * R, Y = y + b * R + (1 - u) * -30; g.save(); if (six < 0) g.globalAlpha *= u * (1 - .68 * hit); else if (hit > 0) { g.fillStyle = '#fff'; g.strokeStyle = CORAL; g.lineWidth = 5; g.beginPath(); g.arc(X, Y, (29 + 1.5 * Math.sin(t * 5 + i)) * hit, 0, 7); g.fill(); g.stroke() } bit(i, X, Y, (six < 0 ? 1.25 + h * .3 : 1.35 + .35 * hit) * u, t); g.restore() });
 const X = v.wide ? 780 : 500, n = Math.round(75 * ez((s - .1) / 2.6)); layer(ez((s + .3) / .5), () => { text(`${n} 件`, v.wide ? X : 260, v.wide ? 120 : 545, big(64, 26), INK); text('artifacts found', v.wide ? X : 260, v.wide ? 158 : 595, big(22, 12), INK) }); pop(v.wide ? X : 740, v.wide ? 275 : 545, (s - 3.6) / .5, () => { text('6 件', 0, 0, big(64, 26), CORAL); }); layer((s - 3.8) / .4, () => text('類塑膠 plastic-like', v.wide ? X : 740, v.wide ? 313 : 595, big(22, 12), CORAL)); tag('其餘大多無法辨識材質', 'Most others could not be identified', X, v.wide ? 415 : 680, (s - 5.4) / .5, INK, CREAM, 23, 12.5); tag('體型較大的魷魚，人造物也較多', 'Larger squid held more artifacts', X, v.wide ? 520 : 780, (s - 7.2) / .5, TEAL, CREAM, 23, 12.5) };

const swim = (s, t, v) => { water(v.top, '#4cc3cb', '#127f9e'); if (v.wide) for (let i = 0; i < 6; i++) { const u = (i * .37 + t * (.035 + i % 3 * .008)) % 1; squid(-260 + 1520 * u, 602 + Math.sin(t + i) * 12, .06 * Math.sin(t + i), 90, t * 4 + i) } };
const parts = [open, foods, months, five, scope, swim];
/* ── 結論頁（版面與圖的畫法在 film.js 的 board、chart） ── */
const finale = K.board([
 { t: ['吃了什麼？', 'What did they eat?'], draw: K.chart.bars([['甲殼類', 'Crustaceans', 97, '97%', '#e4572e'], ['魚類', 'Fish', 16, '16%', '#2f7fb0'], ['頭足類', 'Cephalopods', 6, '6%', '#8450a8']], 110), r: ['甲殼類遠多於|魚類與頭足類', 'Crustaceans far exceed|fish and cephalopods'] },
 { t: ['隨著成長的變化', 'Change as they grow'], draw: K.chart.line([['2 月', 'Feb', 0], ['4 月', 'Apr', 1]], [['甲殼類', '#e4572e', [99, 99, 91]], ['魚類', '#2f7fb0', [12, 16, 23]], ['頭足類', '#8450a8', [0, 10, 11]]], 105, '%'), d: 1, r: ['吃魚類與頭足類的|比例增加', 'More fish and|cephalopods over time'] },
 { t: ['胃裡的人造物', 'Artifacts in stomachs'], draw: K.chart.ring(19.9, '19.9%', '#0f7d8c', '296 個胃中的 59 個', '59 of 296 stomachs'), d: 1, r: ['約每五隻有一隻；|體型越大，數量越多', 'About one in five;|larger squid held more'] }],
 [['魷魚的食性會隨成長而改變；', '胃裡的人造物也提醒我們，這片海域需要持續監測。'], ['Squid shift their diet as they grow, and the artifacts in their stomachs', 'show that these waters need continued monitoring.'], ['魷魚的食性會隨成長而改變；胃裡的人造物', '也提醒我們，這片海域需要持續監測。'], ['Squid shift their diet as they grow, and the artifacts', 'show that these waters need continued monitoring.']]);
return { S, END, CARD, cards, finale, scene: K.sweep(S, CARD, parts), REST: S[2] - .7, words: '長條省略段胃隻年至月採集甲殼類魚類頭足類出現在多少比例的胃裡（有食物的個胃）中，平均始終九成以上個有人造物件類塑膠其餘大多無法辨識材質體型較大的魷魚也較多' };
});
