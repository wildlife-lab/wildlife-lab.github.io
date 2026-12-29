/* 首頁的彩蛋（只在首頁出現，見 index.html 的 body.home）。規則：
   1. 整個首頁最多同時有 MAX 個（包括橫越頁面的小海龜），滿了就等一個消失才輪到下一個；出現與消失的時刻至少相隔 GAP 秒。
   2. 順序隨機：每一輪把所有彩蛋洗牌，都出現過一次才重新洗牌，所以每次造訪的第一個都不同。
   3. 上半頁、下半頁各最多 HALF 個，三個或四個同時出現時一定上下都有。
   不論捲到哪裡都照常輪替，讓訪客自己探索；看不到的彩蛋只計時、不繪圖。
   滑鼠停留時暫停並顯示研究短標題，點一下前往對應的研究成果並播放動畫。 */
(() => {
/* 沙坑的顏色：暗色底用近黑，亮色底用濕沙的褐色 */ const pitch = () => document.documentElement.dataset.look === 'light' ? '134,117,90' : '12,13,14';
const { calm, cl, ez, fade, rnd, spline, measure, at, drawTurtle, drawSquid, SQUID, drawDissection, drawScissors, drawKrill, drawFish, drawBit } = filmKit;
const MAX = 4, HALF = 2, GAP = 3, STAY = 45 /* 畫面本身的長度 */, live = [];
let now = 0, last = -1.5 /* 上一次出現或消失的時刻；開頁約 1.5 秒後出現第一個 */, prev = 0, on = false, deck = [];
const show = e => { e.on = true; e.t = 0; last = now; deck = deck.filter(o => o !== e); e.a.classList.remove('gone') };
const hide = e => { e.on = false; e.free = now + e.rest; e.a.classList.add('gone') };
/* 位在首頁的上半或下半；小遊戲那一區沒有彩蛋，不算進高度 */ const upper = e => { const b = e.a.getBoundingClientRect(), p = document.getElementById('play')?.getBoundingClientRect(), h = p ? p.height : 0, y = b.top + b.height / 2; return y - (p && y > p.bottom - h / 2 ? h : 0) + scrollY < (document.documentElement.scrollHeight - h) / 2 };
const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
const step = d => { now += d;
 for (const e of live) if (e.on) { e.t += d; if (e.t >= e.stay) { hide(e); last = now } else if (e.seen) e.draw() }
 const shown = live.filter(e => e.on); if (shown.length >= MAX || now - last < GAP) return;
 if (!deck.length) deck = shuffle([...live]);
 /* 避開快要消失的，也避開會和別的彩蛋同時消失的 */ const e = deck.find(e => !e.on && e.free <= now && shown.filter(o => upper(o) === upper(e)).length < HALF && shown.every(o => o.stay - o.t > GAP && Math.abs(o.stay - o.t - e.stay) >= GAP)); if (e) { show(e); e.draw() } };
const home = () => document.body.classList.contains('home') && !document.hidden;
const tick = n => { if (!home()) { on = false; return } const d = Math.min(.1, (n - prev) / 1000); prev = n; if (!live.some(e => e.hold)) step(d); requestAnimationFrame(tick) };
const wake = () => { if (on || !home()) return; on = true; prev = performance.now(); requestAnimationFrame(tick) };
document.addEventListener('visibilitychange', wake); new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class'] });
const join = (e, watch) => { live.push(e); new IntersectionObserver(l => { e.seen = l[l.length - 1].isIntersecting }).observe(watch); wake() };
/* id 是連結的 id，stay、rest 是出現與至少要消失的秒數，W、H 是畫布座標，still 是減少動態效果時的靜止畫面，make(g, a) 傳回每一秒的畫法，watch 是看得見哪一塊時才繪圖（預設為畫布本身） */
window.eggArt = {}; /* 研究頁的轉盤（wheel.js）借用同一批圖案 */
const egg = (id, stay, rest, W, H, still, make, watch) => { const a = document.getElementById(id); if (!a) return; eggArt[id] = { W, H, still, make }; const cv = a.querySelector('canvas'), g = cv.getContext('2d'), base = make(g, a), alt = window.ruinEggs?.[id] /* 災難頁面的版本，見 ruin-eggs.js */, other = alt && alt.make(g, base), ruin = () => other && document.documentElement.dataset.look === 'ruin', paint = s => (ruin() ? other : base)(s);
 const draw = s => { const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth; if (!w) return; const n = Math.round(w * dpr); if (cv.width !== n) { cv.width = n; cv.height = Math.round(n * H / W) } g.setTransform(n / W, 0, 0, n / W, 0, 0); g.clearRect(0, 0, W, H); paint(s) };
 const me = { a, stay, rest, free: 0, t: 0, on: false, seen: false, hold: false, draw: () => draw(calm ? ruin() ? alt.still : still : me.t * STAY / stay) };
 a.seek = v => { if (v >= STAY) return hide(me); if (!me.on) show(me); me.t = v * stay / STAY; draw(v) };
 a.addEventListener('click', () => { me.hold = false; if (location.hash === a.hash) openFilm() }); /* 已經在這個網址時，重新展開動畫 */
 join(me, watch ? a.closest(watch) : cv); addEventListener('hashchange', () => me.hold = false);
 for (const [e, v] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) a.addEventListener(e, () => me.hold = v) };

/* ── 橫越頁面的小海龜：和其他彩蛋一起排隊，每次都從左邊界外走進來 ── */
{ const a = document.getElementById('crawler'); if (a) { const me = { a, stay: calm ? STAY : Infinity, rest: 15, free: 0, t: 0, on: false, seen: false, draw() {} }; join(me, a.closest('.band'));
 a.addEventListener('animationend', e => { if (e.animationName !== 'crawl') return; hide(me); last = now }); /* 災難頁面的走法由 ruin.js 控制，走完時通知 */ a.addEventListener('crawlend', () => { hide(me); last = now }) } }

/* ── 關於研究室右下角：母龜撥沙、挖洞、產卵、覆沙 ── */
egg('nester', 35, 25, 260, 230, 28, g => { const W = 260, H = 230;
const X = 130, Y = 96, PX = 130, PY = 162; /* 海龜與卵坑的位置 */
const grains = [], spray = [], eggs = [], heap = []; { const h = rnd(8); for (let i = 0; i < 60; i++) { const q = Math.sqrt(h()) * h(), k = h() * 6.3; heap.push([Math.cos(k) * q * 34, Math.sin(k) * q * 25, 1.6 + h() * 2]) }
 const r = rnd(31); for (let i = 0; i < 260; i++) { const q = Math.sqrt(r()), k = r() * 6.3; grains.push([X + Math.cos(k) * q * 122, 118 + Math.sin(k) * q * 98, 1 - q, r()]) }
 for (let i = 0; i < 46; i++) spray.push([r() * 1.5 - .35, .5 + r() * .8, r() * .16, 2.2 + r() * 2.2]); for (let i = 0; i < 15; i++) eggs.push([(r() - .5) * 25, (r() - .5) * 19]) }
/* 撥沙：每 1.5 秒一次，左右前肢（或後肢）一起往後撥 */
const BEAT = 1.5, arm = s => { const u = (s / BEAT) % 1; return u < .3 ? -.5 * ez(u / .3) : -.5 + 1.05 * ez((u - .3) / .22) - .55 * ez((u - .6) / .4) };
const throwSand = (s, from, to, rear) => { for (let k = Math.floor(s / BEAT) - 1; k <= Math.floor(s / BEAT); k++) { const t0 = k * BEAT + BEAT * .36; if (t0 < from || t0 > to) continue; const age = s - t0; if (age < 0 || age > 1.5) continue;
 for (const m of [1, -1]) for (const [an, v, d, z] of spray) { const q = age - d; if (q <= 0) continue; const e = 1 - Math.exp(-3.2 * q), D = (rear ? 34 : 62) * v * e, th = Math.PI / 2 - m * (rear ? .5 : .75) + an * m * .8; g.globalAlpha = .95 * (1 - ez((q - .55) / .8)); g.fillStyle = z > 3.3 ? '#eadcb8' : '#cbb88f'; g.fillRect(X + m * (rear ? 11 : 27) + Math.cos(th) * D, Y + (rear ? 34 : -6) + Math.sin(th) * D, z, z) } } };
const pile = (x, y, al) => { const q = g.createRadialGradient(x, y, 2, x, y, 34); q.addColorStop(0, 'rgba(184,166,140,.3)'); q.addColorStop(1, 'rgba(184,166,140,0)'); g.globalAlpha = al; g.fillStyle = q; g.fillRect(x - 36, y - 36, 72, 72); g.fillStyle = '#d3c19a'; for (const [dx, dy, z] of heap) g.fillRect(x + dx, y + dy, z, z) };
const draw = (s, o = {}) => {
 const al = o.al ?? fade(s, 0, STAY, 1.4), pit = ez((s - 2) / 13), hole = ez((s - 15) / 3.5), fill = ez((s - 33) / 6), lay = s > 18.5 && s < 33;
 g.save(); g.globalAlpha = al; let q = g.createRadialGradient(X, 116, 10, X, 116, 112); q.addColorStop(0, 'rgba(184,166,140,.2)'); q.addColorStop(.6, 'rgba(184,166,140,.09)'); q.addColorStop(1, 'rgba(184,166,140,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
 for (const [x, y, k, z] of grains) { g.globalAlpha = al * (.15 + .5 * k); g.fillStyle = '#cdbb95'; g.fillRect(x, y, 1.5 + z, 1.5 + z) }
 /* 身體坑與兩側的沙堆 */ g.globalAlpha = al * pit; q = g.createRadialGradient(X, Y + 4, 18, X, Y + 4, 62); q.addColorStop(0, `rgba(${pitch()},.8)`); q.addColorStop(.75, `rgba(${pitch()},.5)`); q.addColorStop(1, `rgba(${pitch()},0)`); g.fillStyle = q; g.beginPath(); g.ellipse(X, Y + 4, 62, 58, 0, 0, 7); g.fill();
 for (const m of [1, -1]) pile(X + m * 72, Y + 42, .85 * al * pit);
 /* 卵坑與卵 */ g.globalAlpha = al * hole * (1 - fill); g.fillStyle = '#0a0b0c'; g.beginPath(); g.ellipse(PX, PY, 27, 21, 0, 0, 7); g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(214,195,154,.7)'; g.stroke();
 eggs.forEach(([x, y], i) => { const k = ez((s - 19.5 - i * .85) / .6); if (k <= 0) return; g.globalAlpha = al * (1 - fill); g.fillStyle = '#efe8d8'; g.beginPath(); g.arc(PX + x * k, Y + 42 + (PY + y - Y - 42) * k, 4.6, 0, 7); g.fill() });
 pile(PX, PY, al * fill);
 const fore = s < 15 || s > 38 ? arm(s) * fade(s, 1.5, STAY - 1, .8) : 0, dig = s > 14.5 && s < 19 ? Math.sin(s * 5) * .5 : s > 33 && s < 39 ? arm(s) : 0, br = lay ? 1 + .012 * Math.sin(s * 3.7) : 1;
 g.globalAlpha = 1; if (!o.bare) drawTurtle(g, X, Y, -Math.PI / 2, 104 * br, [fore, fore], s > 33 && s < 39 ? [dig, dig] : [dig, -dig], al);
 g.save(); g.globalAlpha = al; throwSand(s, 2, 14, false); throwSand(s, 33.5, 38.3, true); throwSand(s, 38.4, 43, false); g.restore(); g.restore() };
return draw });

/* ── 頁尾：小海龜破蛋，休息一下，再爬走 ── */
egg('hatcher', 35, 25, 300, 140, 26, g => { const X = 72, Y = 74, R = 25, BABY = { skin: '#59636b', shell: '#343c43', line: '#7d878e', edge: '#cfc6b5' };
const grains = []; { const r = rnd(17); for (let i = 0; i < 170; i++) { const k = r() * 6.3, q = Math.sqrt(r()); grains.push([X + 50 + Math.cos(k) * q * 118, 78 + Math.sin(k) * q * 50, 1.4 + r() * 1.4, 1 - q]) } }
/* 裂口：由中央往外的鋸齒線，長度隨時間增加 */
const tears = [[-.35, 1], [.5, .9], [2.5, .85], [3.7, .95], [1.5, .6]].map(([a, l], i) => { const r = rnd(40 + i); return [0, .25, .5, .75, 1].map(u => [Math.cos(a + (r() - .5) * .7 * (u > 0)) * R * l * u, Math.sin(a + (r() - .5) * .7 * (u > 0)) * R * l * u]) });
/* 破口的邊緣，不規則 */
const rim = []; { const r = rnd(9); for (let i = 0; i < 13; i++) rim.push([(i % 2 ? .66 : .9) + r() * .14, r() * .6]) }
/* 爬行路線：向右上方，再微微轉下 */
const path = u => { const x = X + 6 + 184 * u, y = Y - 2 - 30 * Math.sin(u * 2.4); return [x, y, Math.atan2(-72 * Math.cos(u * 2.4), 184)] };
/* 爬痕：和首頁成龜一樣，前肢左右交錯的弧形撥痕，內側是後肢的短痕；[起點, 控制點, 終點]，x 沿著路線、y 是離中線的距離 */
const TRACK = [[[0, -15], [6, -14], [8.5, -7.5]], [[13, 15], [19, 14], [21.5, 7.5]], [[5, -4.6], [7.5, -4.2], [10, -3.6]], [[18, 4.6], [20.5, 4.2], [23, 3.6]]], LONG = 200;
const mark = (d, m) => { const [x, y, a] = path(d / LONG); return [x - Math.sin(a) * m, y + Math.cos(a) * m] };
return (s, o = {}) => { const al = o.al ?? fade(s, 0, STAY, 1.4), knock = s > 4 && s < 20 ? Math.max(0, Math.sin(s * 1.25)) ** 6 * Math.sin(s * 22) : 0, crack = ez((s - 6) / 12), open = ez((s - 18) / 4), out = ez((s - 21) / 7), walk = cl((s - 31.5) / 11.5), gone = 1 - ez((s - 42) / 1.2);
 g.save(); g.globalAlpha = al; const q = g.createRadialGradient(0, 0, 4, 0, 0, 60); q.addColorStop(0, 'rgba(184,166,140,.24)'); q.addColorStop(1, 'rgba(184,166,140,0)'); g.save(); g.translate(X, Y + 4); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); g.restore();
 for (const [x, y, z, k] of grains) { g.globalAlpha = al * (.18 + .5 * k) * (x > X + 34 ? .4 : 1) /* 路線上的沙粒較淡，讓爬痕清楚 */; g.fillStyle = '#cdbb95'; g.fillRect(x, y, z, z) }
 g.globalAlpha = al * .6; g.fillStyle = `rgb(${pitch()})`; g.beginPath(); g.ellipse(X, Y + 7, R * 1.25, R * 1.12, 0, 0, 7); g.fill();
 /* 沙上的爬痕，離小海龜越遠越淡 */ g.strokeStyle = '#b8a68c'; g.lineCap = 'round'; for (let d = 12; d < walk * LONG - 8; d += 26) TRACK.forEach((k, i) => { if (d + k[2][0] > walk * LONG - 4) return; const [A, B, C] = k.map(([x, y]) => mark(d + x, y)); g.globalAlpha = al * gone * Math.max(.45, 1 - (walk * LONG - d) / 300); g.lineWidth = i < 2 ? 2.8 : 2; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...B, ...C); g.stroke() });
 g.save(); g.globalAlpha = al; g.translate(X + knock * 1.6, Y); g.rotate(knock * .05);
 /* 蛋 */ g.fillStyle = '#cfc6b2'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(-2, -2.5, R * .86, 0, 7); g.fill();
 if (open > 0) { g.fillStyle = '#17181a'; g.beginPath(); for (let i = 0; i < rim.length; i++) { const a = (i + rim[i][1]) / rim.length * Math.PI * 2, r = R * .9 * (.35 + .65 * open) * rim[i][0]; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill() }
 else if (crack > 0) { g.strokeStyle = '#4b4336'; g.lineWidth = 2.2; g.lineJoin = 'round'; tears.forEach((P, i) => { const u = cl(crack * 1.5 - i * .12) * 4; if (u <= 0) return; g.beginPath(); g.moveTo(0, 0); for (let k = 1; k <= Math.ceil(u); k++) { const f = Math.min(1, u - k + 1), A = P[k - 1], B = P[k]; g.lineTo(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f) } g.stroke() }) } g.restore();
 /* 小海龜：先在蛋裡，慢慢探出來，停一下，再爬走 */
 if (open > 0 && !o.bare) { const [x, y, a] = path(walk), size = 38 + 18 * out + 10 * ez(walk * 4), push = out > 0 && out < 1 ? Math.sin(s * 5) * .4 : 0, w = walk > 0 && walk < 1 ? Math.sin(s * 7) * .5 : push; g.save(); if (out < 1 && walk === 0) { /* 還在蛋裡時，身體不會超出蛋緣的左下側 */ g.beginPath(); g.arc(X, Y, R * .84, 0, 7); g.rect(X, 0, 200, 140); g.rect(0, 0, 300, Y - 6); g.clip() } drawTurtle(g, x - 6 * (1 - out) + 0, y + 2 * (1 - out), a, size, [w, walk > 0 ? -w : w], [-w * .6, walk > 0 ? w * .6 : -w * .6], al * ez((s - 20) / 2) * gone, BABY); g.restore() }
 g.restore() } });

/* ── 關於研究室：五隻阿根廷魷從左邊游進來，在標題下方轉一個彎，再從左下角游回去 ── */
egg('squidder', 40, 20, 220, 220, 15, (g, a) => { const band = a.closest('.band'), R = 110; let P, L, BW, BH, k, HB;
/* 路線依版面大小計算；手機沒有這塊空白，改走標題右邊，從右邊進出 */
const route = () => { const b = band.getBoundingClientRect(), h = band.querySelector('h2').lastElementChild.getBoundingClientRect(), q = band.querySelector('.in>div').getBoundingClientRect(), hb = h.bottom - b.top, x = q.left - b.left; BW = b.width; BH = b.height; HB = hb; k = x < 100 ? .62 : .75; 
 P = spline(x < 100 ? [[BW + 45, hb - 40], [BW * .78, hb - 41], [BW * .56, hb - 34], [BW * .52, hb - 10], [BW * .62, hb + 4], [BW * .8, hb + 6], [BW + 95, hb + 5]] : [[-70, hb + 46], [x * .2, hb + 62], [x * .4, hb + (BH - hb) * .24], [x * .4, hb + (BH - hb) * .42], [x * .2, hb + (BH - hb) * .57], [-130, hb + (BH - hb) * .6]]); L = measure(P) };
new ResizeObserver(route).observe(band); route();
const school = [[0, 0], [28, 19], [38, -17], [66, 5], [92, -13]]; /* 落後的距離與左右的位置 */
return (s, o0 = {}) => { const T = L[L.length - 1], D = s / STAY * T, [cx, cy] = at(P, L, (D - 55 * k) / T); a.style.transform = `translate(${cx - 55}px,${cy - 45}px)`; g.save(); g.translate(R - cx, R - cy); g.beginPath(); g.rect(0, 0, BW, BH); g.clip(); /* 災難頁面在路上加東西：at2(距離) 是路線上的位置，bend 改變每一隻的走法 */ const X = o0.under && { T, D, k, hb: HB, W: BW, at2: v => at(P, L, v / T) }; if (X) o0.under(X);
 school.forEach(([d, w], i) => { if (X) { const beat = s * 2.4 + i * 1.3, q = o0.bend(X, i, D - d * k + Math.sin(beat - 1) * 2.5, (w + Math.sin(s * .7 + i * 2) * 3) * k), [x, y, r] = X.at2(q.d); return drawSquid(g, x - Math.sin(r) * q.o, y + Math.cos(r) * q.o, r + q.r, (44 - i % 3 * 4) * k, beat * q.fast, .9 * q.al) } const beat = s * 2.4 + i * 1.3, [x, y, r] = at(P, L, (D - d * k + Math.sin(beat - 1) * 2.5) / T), o = (w + Math.sin(s * .7 + i * 2) * 3) * k; drawSquid(g, x - Math.sin(r) * o, y + Math.cos(r) * o, r + Math.sin(s * .9 + i) * .08, (44 - i % 3 * 4) * k, beat, .9) });
 if (X) o0.over(X); g.restore() } }, '.band');

/* ── 真實比例右上角：劃開一隻阿根廷魷，看看胃裡有什麼 ── */
egg('dissector', 25, 15, 150, 92, 38, g => { /* 顏色壓低成同一組褐灰與沙色，和游泳的魷魚群同一個色系；食物不另外上色 */
 const DULL = { skin: '#6a544c', fin: '#56453f', spot: '#4a3a35', edge: '#aca18e', inner: '#766259', cavity: '#40332f', gill: '#8d7f70', liver: '#5b463c', ink: '#22262a', stomach: '#b8a68c', rim: '#8a7a62', cut: '#2b201d' }, STEEL = ['#7d7a73', '#a8a397', '#55534e'], PREY = ['#8a7a65', '#6f6353', '#b8a68c', '#8a7a65'];
 const X0 = 10, Y0 = 66, K = .68, food = [[36, 28, (x, y) => drawKrill(g, x, y, .5, 0, PREY)], [69, 25, (x, y) => drawFish(g, x, y, .5, 0, PREY)], [99, 28, (x, y) => drawBit(g, x, y, .62, .4, 1, '#8a7a65')]]; /* 胃裡的東西只畫三樣：蝦、魚、塑膠碎片 */
 return (s, o = {}) => { const v = s * 25 / STAY, al = fade(v, 0, 25, 1), cut = ez((v - 3.4) / 5), open = ez((v - 9.6) / 3), near = ez((v - 1.6) / 1.6), away = ez((v - 8.6) / 1.4);
 g.save(); g.globalAlpha = al; g.save(); g.translate(X0, Y0); g.scale(K, K); drawDissection(g, DULL, cut, open, v);
 if (near > 0 && away < 1) { g.globalAlpha = al * near * (1 - away); drawScissors(g, 92 - 82 * cut + 26 * (1 - near) + 14 * away, -22 * (1 - near) - 22 * away, -.5, 1, .06 + .2 * Math.abs(Math.sin(v * 4)), STEEL) } g.restore();
 (o.food || food).forEach(([x, y, put], i) => { const u = ez((v - 13.2 - i * 1.3) / 1.2); if (u <= 0) return; const sx = X0 + 46 * K; g.globalAlpha = al * u; put(sx + (x - sx) * u, Y0 + (y - Y0) * u + Math.sin(v * 1.6 + i) * 1.4) }); g.restore() } });

/* 頭足類彩蛋共用的低調配色：褐灰與沙色 */
const MUTE = { skin: '#7a665b', fin: '#5f5049', spot: '#4a3c36', edge: '#b9ad99', dark: '#2f2623', eye: '#8d7f70' };

/* ── 真實比例右下角：軟絲從卵裡孵化，一路長成成體，再游走 ── */
egg('grower', 32, 24, 170, 96, 34, g => { const { drawOval } = filmKit, CX = 62, CY = 48;
 return s => { const al = fade(s, 0, STAY, 1.3), out = ez((s - 9) / 2.5), size = 17 + 9 * ez((s - 3) / 5) + 14 * ez((s - 14) / 2) + 18 * ez((s - 20) / 2) + 26 * ez((s - 26) / 2.4), go = ez((s - 38) / 6), wig = s < 9 ? Math.sin(s * 3) * .35 * ez((s - 2) / 3) : Math.sin(s * .8) * .08;
 g.save(); g.globalAlpha = al; /* 卵膜 */ if (out < 1) { g.save(); g.globalAlpha = al * (1 - out); g.translate(CX, CY); g.scale(1 + out * .35, 1 + out * .35); g.fillStyle = 'rgba(184,166,140,.16)'; g.strokeStyle = '#b8a68c'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, 0, 25 + Math.sin(s * 1.7) * .6, 22, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(230,222,205,.55)'; g.lineWidth = 1.4; g.beginPath(); g.arc(-3, -3, 16, 3.5, 4.5); g.stroke(); g.restore() }
 /* 尾端朝右上游走 */ drawOval(g, CX + go * 78 + Math.sin(s * .9) * 1.5, CY - go * 14 + Math.sin(s * 1.3) * 1.8, -.12 + wig, size, s * 3, al * (1 - ez((s - 42) / 2)), MUTE); g.restore() } });

/* ── 關於研究室左下角：停在水中的軟絲，體色一種換過一種 ── */
egg('patterner', 28, 20, 150, 84, 13, g => { const { drawOval } = filmKit, SHOW = [[4, 10, { mb: .9, dh: .8 }], [11, 17, { dm: .9, da: .8 }], [18, 24, { mf: .9, dms: .9, es: .9 }], [25, 31, { dfm: .9, se: .8, dt: .8 }], [32, 39, { mb: .9, dms: .9, da: .7 }]];
 return s => { const al = fade(s, 0, STAY, 1.4), p = {}; for (const [a, b, o] of SHOW) { const u = Math.min(ez((s - a) / .8), ez((b - s) / .8)); if (u > 0) for (const k in o) p[k] = Math.max(p[k] || 0, o[k] * u) } drawOval(g, 72 + Math.sin(s * .6) * 3, 42 + Math.sin(s * 1.1) * 2.4, Math.PI + Math.sin(s * .5) * .07, 92, s * 2.4, al, MUTE, p) } });

/* ── 動手試試右下角：虎斑烏賊從卵長到成體，鏡頭拉近到頭部，看見兩眼內側的視葉一起發育：先充滿細胞，外層成形，中央的神經纖維漸增；再拉遠、游走 ── */
egg('islander', 32, 22, 120, 120, 33, g => { const { drawSepia } = filmKit, DIM = { skin: '#75604f', fin: '#5d5045', stripe: '#4b3c32', edge: '#b9ad99', pale: '#a39580' };
 /* 視葉中央的細胞群與相連的枝條，從朝向腦中央的一側長進去；[起點, 終點, 層次] */ const limb = []; { const r = rnd(29), grow = (x, y, a, l, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; if (n > 2 || (X / 8.6) ** 2 + (Y / 12.6) ** 2 > 1) return; limb.push([x, y, X, Y, n]); grow(X, Y, a - .5 - r() * .3, l * .84, n + 1); grow(X, Y, a + .5 + r() * .3, l * .84, n + 1) }; for (const a of [-1.25, -.45, .45, 1.25]) grow(-7.5, 0, a, 6.8, 0) }
 return s => { const al = fade(s, 0, STAY, 1.4), hatch = ez((s - 6) / 2), size = 26 + 20 * ez((s - 7) / 2.5) + 24 * ez((s - 11) / 2.5) + 30 * ez((s - 15) / 2.5), near = ez((s - 18) / 3) * (1 - ez((s - 36.6) / 2.6)), inside = ez((s - 19.6) / 1.8) * (1 - ez((s - 36.2) / 1.6)), dev = cl((s - 21.5) / 12.5), go = ez((s - 40) / 5), y = 56 - 84 * go, wig = hatch < 1 ? Math.sin(s * 3) * .25 : Math.sin(s * .6) * .05 * (1 - near); g.save();
 if (hatch < 1) { g.globalAlpha = al * (1 - hatch); g.fillStyle = 'rgba(184,166,140,.16)'; g.strokeStyle = '#b8a68c'; g.lineWidth = 2; g.beginPath(); g.ellipse(60, 56, 24 * (1 + hatch * .3), 27 * (1 + hatch * .3), 0, 0, 7); g.fill(); g.stroke() }
 /* 鏡頭朝頭部拉近：畫面收成圓形，頭部移到正中央 */ if (near > 0) { g.beginPath(); g.arc(60, 60, 57 + 30 * cl(1 - near * 2.4), 0, 7); g.clip() }
 g.save(); g.translate(60, 77 - 17 * near); const zoom = 4.3 ** near; g.scale(zoom, zoom); g.translate(-60, -77);
 drawSepia(g, 60, y, -Math.PI / 2 + wig, size, s * 1.4, al, DIM);
 /* 視葉就在原位：緊連兩眼內側，透過頭部的皮膚看見 */ if (inside > 0) for (const m of [-1, 1]) { const k = (.62 + .38 * ez(dev * 1.1)) * .325, ring = ez((dev - .12) / .2), rays = ez((dev - .3) / .25), join = cl((dev - .5) / .5) * 3; g.save(); g.globalAlpha = al * inside; g.translate(60 + m * (8.7 - 13 * k), 76); g.scale(m * k, k); g.rotate(-.12); g.lineCap = 'round'; g.fillStyle = '#1f2123'; g.strokeStyle = '#c4b395'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, 13, 18, 0, 0, 7); g.fill(); g.stroke();
  if (ring > 0) { g.globalAlpha = al * inside * ring; g.strokeStyle = '#8a7a62'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 11, 15.8, 0, 0, 7); g.stroke() } if (rays > 0) { g.globalAlpha = al * inside * rays; g.strokeStyle = '#8a7a62'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; g.moveTo(Math.cos(a) * 10.6, Math.sin(a) * 15.3); g.lineTo(Math.cos(a) * 8.6, Math.sin(a) * 12.9) } g.stroke() }
  g.globalAlpha = al * inside; for (const [a, b, c, d, n] of limb) { const u = cl(join - n * .8); g.fillStyle = '#c9b894'; g.beginPath(); g.arc(c, d, 2.5 - 1.3 * dev, 0, 7); g.fill(); if (u > 0) { g.strokeStyle = '#a8977a'; g.lineWidth = 1.4 - n * .3; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * u, b + (d - b) * u); g.stroke() } } g.restore() }
 g.restore(); /* 鏡頭的外框 */ if (near > .4) { g.globalAlpha = al * cl((near - .4) * 2.5); g.strokeStyle = '#8a7a62'; g.lineWidth = 2; g.beginPath(); g.arc(60, 60, 57 + 30 * cl(1 - near * 2.4) - 1, 0, 7); g.stroke() } g.restore() } });

/* ── 研究主題上緣：大王魷魚從暗處游出來，伸出兩條最長的觸腕（末端膨大），眼睛轉一轉，遠方有抹香鯨經過就縮回去 ── */
egg('peeper', 28, 26, 300, 100, 20, g => { const c = MUTE, PI = Math.PI; return (s, o = {}) => { const al = o.al ?? fade(s, 0, STAY, .9), alone = o.alone ? 0 : 1 /* 0：沒有抹香鯨，也不逃走 */, inn = ez((s - .6) / 5), flee = alone * cl((s - 30) / 2.2), away = flee * flee * (3 - 2 * flee) /* 鯨魚靠得太近，大王魷魚往後噴水逃走 */, near = alone * cl((s - 9) / 21), x = -290 * (1 - inn) + 7 * alone * ez((s - 28.6) / 1.2) * (1 - away) - 330 * away,
  /* 抹香鯨的剪影：遠處只是一個小點，越靠近越大、越清楚 */ /* 魷魚逃走後（on 秒）鯨魚用同樣的速度繼續靠近，中間不停頓：每一項在 30 秒的速度都接得上 */ on = Math.max(0, s - 30), size = .055 * 7.2 ** near + .223 * (1 - Math.exp(-on / 6)), wx = 284 - 52 * near ** 2 - 4.95 * on - .15 * on * on, wy = 17 + 7 * near ** 2 + .67 * on + 19 * (1 - Math.exp(-((on / 6) ** 2))) + Math.sin(s * .5) * 1.5 * near, wa = alone * ez((s - 9) / 2) * (1 - ez((s - 39) / 4)), reach = (.5 + .5 * ez((s - 4) / 4)) * (1 - .18 * alone * ez((s - 28.6) / 1)), slim = 1 - .75 * alone * ez((s - 30) / .8);
 /* 眼睛先看看左右，再盯著鯨魚 */ const track = alone * ez((s - 13) / 2), look = track ? Math.atan2(wy - 60, wx - x - 101) : 0, lx = (Math.sin(s * .9) * .8) * (1 - track) + Math.cos(look) * track, ly = Math.cos(s * .7) * .3 * (1 - track) + Math.sin(look) * track; g.save();
 { const f = Math.sin(s * 1.5) * 10; g.globalAlpha = al * wa * (.5 + .5 * near); g.save(); g.translate(wx, wy); g.scale(size, size); g.rotate(Math.sin(s * .7) * .03); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#4f5a60'; g.strokeStyle = '#98a4a6'; g.lineWidth = .9 / size;
  /* 方形的頭、窄長的下顎、只有一個低矮圓鈍隆起的背鰭、胸鰭與水平的尾鰭 */ g.beginPath(); g.moveTo(-126, -14); g.quadraticCurveTo(-130, -38, -104, -40); g.quadraticCurveTo(-30, -45, 36, -29); g.bezierCurveTo(44, -32, 49, -38, 55, -36); g.bezierCurveTo(61, -34, 62, -25, 72, -21); g.quadraticCurveTo(102, -10, 128, -4 + f); g.quadraticCurveTo(142, -22 + f, 164, -25 + f * 1.3); g.quadraticCurveTo(152, -2 + f, 162, 19 + f * 1.3); g.quadraticCurveTo(142, 14 + f, 128, 5 + f); g.quadraticCurveTo(80, 18, 20, 30); g.quadraticCurveTo(-20, 37, -52, 29); g.lineTo(-102, 23); g.quadraticCurveTo(-112, 20, -106, 15); g.lineTo(-121, 11); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-22, 27); g.quadraticCurveTo(-14, 48, 8, 54); g.quadraticCurveTo(14, 40, 4, 28); g.closePath(); g.fill(); g.stroke();
  g.globalAlpha *= cl((near - .35) / .4); g.beginPath(); g.moveTo(-108, 15); g.lineTo(-50, 21); g.stroke(); g.fillStyle = '#d8ccb6'; g.beginPath(); g.arc(-44, 11, 3.6, 0, 7); g.fill(); g.restore() }
 /* 逃走時留在水裡的氣泡 */ if (flee > 0 && flee < 1) { g.strokeStyle = c.edge; g.lineWidth = 1; for (let i = 0; i < 9; i++) { const v = cl(flee * 1.5 - i * .06); if (v <= 0 || v >= 1) continue; g.globalAlpha = al * (1 - v) * .7; g.beginPath(); g.arc(150 - i * 13 + Math.sin(i * 5) * 6, 60 + Math.sin(i * 9) * 8 - v * 12, 1.3 + i % 3 * .7, 0, 7); g.stroke() } }
 g.globalAlpha = al; g.translate(x, 60 + Math.sin(s * .8) * 1.4); g.lineJoin = g.lineCap = 'round';
 /* 兩條觸腕：遠比其他八隻腕長，末端是膨大的掌部 */ for (const m of [-1, 1]) { const L = 170 * reach, w = n => Math.sin(s * .9 - n * 1.1 + m) * (1.5 + n * 2.6) * slim, P = [[112, m * 2], [112 + L * .33, m * 13 * slim + w(1)], [112 + L * .66, m * 5 * slim + w(2)], [112 + L, m * 13 * slim + w(3)]], a = Math.atan2(P[3][1] - P[2][1], P[3][0] - P[2][0]); for (const [col, k] of [[c.edge, 1.5], [c.skin, 0]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.1 + k; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); g.save(); g.translate(...P[3]); g.rotate(a); g.beginPath(); g.moveTo(-5 - k, 0); g.quadraticCurveTo(3, -5.4 - k, 19 + k, 0); g.quadraticCurveTo(3, 5.4 + k, -5 - k, 0); g.fill(); g.restore() } g.save(); g.translate(...P[3]); g.rotate(a); g.fillStyle = c.edge; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(1 + i * 3.5, 0, 1.1 - i * .15, 0, 7); g.fill() } g.restore() }
 /* 八隻腕 */ for (const i of [-3.5, 3.5, -2.5, 2.5, -1.5, 1.5, -.5, .5]) { const l = 60 - Math.abs(i) * 5, d = Math.sin(s * 1.1 + i) * 3.2 * slim, e = i * (.4 + .6 * slim); for (const [col, w] of [[c.edge, .8], [c.skin, 0]]) { g.fillStyle = col; g.beginPath(); g.moveTo(110, i * 2.3 - 2 - w); g.quadraticCurveTo(110 + l * .5, e * 5.2 - 2 + d * .3 - w, 110 + l + w, e * 4.6 + d); g.quadraticCurveTo(110 + l * .5, e * 5.2 + 2 + d * .3 + w, 110, i * 2.3 + 2 + w); g.fill() } }
 /* 鰭、外套膜與頭 */ g.fillStyle = c.skin; g.strokeStyle = c.edge; g.lineWidth = 1.4; const q1 = Math.sin(s * 1.8) * 1.4; g.beginPath(); g.moveTo(9, 0); g.quadraticCurveTo(26, -20 + q1, 45, -10); g.lineTo(45, 10); g.quadraticCurveTo(26, 20 - q1, 9, 0); g.fill(); g.stroke();
 /* 漏斗：頭的下方短短一小段 */ g.beginPath(); g.moveTo(86, 9); g.lineTo(98, 11.5); g.quadraticCurveTo(100.5, 14.5, 97, 15.8); g.lineTo(86, 13.5); g.closePath(); g.fill(); g.stroke();
 g.beginPath(); g.moveTo(86, -10); g.quadraticCurveTo(103, -14, 115, -9); g.quadraticCurveTo(118, 0, 115, 9); g.quadraticCurveTo(103, 14, 86, 10); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(12, 0); g.quadraticCurveTo(46, -15, 88, -13); g.quadraticCurveTo(92, 0, 88, 13); g.quadraticCurveTo(46, 15, 12, 0); g.fill(); g.stroke(); g.fillStyle = c.spot; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(34 + (i * 23 % 50), -7 + (i * i * 5 % 14), .9, 0, 7); g.fill() }
 const blink = 1 - .92 * Math.max(0, Math.sin(s * 1.02 + 1.2)) ** 40; g.save(); g.translate(101, 0); g.scale(1, blink); g.fillStyle = c.edge; g.beginPath(); g.arc(0, 0, 9.4, 0, 7); g.fill(); g.fillStyle = '#8f7f68'; g.beginPath(); g.arc(lx * 1.6, ly * 1.6, 7, 0, 7); g.fill(); g.fillStyle = '#141618'; g.beginPath(); g.arc(lx * 2.2, ly * 2.2, 4.2 + 1.4 * near, 0, 7); g.fill(); g.fillStyle = '#d8ccb6'; g.beginPath(); g.arc(lx * 2.2 - 1.6, ly * 2.2 - 1.8, 1.1, 0, 7); g.fill(); g.restore(); g.restore();
 /* 從左邊的暗處淡入，不留下切齊的邊 */ const q = g.createLinearGradient(0, 0, 48, 0); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = cl(-x / 24); g.fillStyle = q; g.fillRect(0, 0, 48, 100); g.restore() } });
})();
