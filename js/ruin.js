/* 災難頁面（data-look="ruin"）專用的彩蛋變化；其他配色完全不受影響。
   一、爬行的小海龜：牠被漂流木擋住、被廢棄漁網纏住，才能走完全程；走得比平常快一些，所以和另外兩種配色同時出現、同時離開畫面。 */
(() => {
const a = document.getElementById('crawler'), band = a && a.closest('.band'); if (!a) return;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, svg = a.querySelector('svg'), V = 16 /* 平常每秒走幾 px */;
const css = document.createElement('style'); css.textContent = `#litter{position:absolute;left:0;top:0;width:100%;z-index:2;pointer-events:none;display:none}[data-look=ruin] #litter{display:block}[data-look=ruin] .crawler .trail{display:none}[data-look=ruin] .crawler svg,[data-look=ruin] .crawler svg g{animation:none!important}`; document.head.append(css);
const cv = document.createElement('canvas'); let g = cv.getContext('2d'); cv.id = 'litter'; cv.setAttribute('aria-hidden', 'true'); band.prepend(cv);
const limbs = [['.fa', 62, 35, -16, 24, 0], ['.fb', 62, 35, -16, 24, .5], ['.rb', 57, 76, 12, -14, 0], ['.ra', 57, 76, 12, -14, .5]].map(([s, x, y, p, q, o]) => ({ e: svg.querySelector(s), p, q, o }));
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = u => { u = cl(u); return u * u * (3 - 2 * u) }, mix = (p, q, u) => p + (q - p) * u;
/* 固定的亂數：每次看到的垃圾都在同樣的位置、同樣的形狀 */
const seed = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647 };
let W = 0, H = 0, Y = 0, plan = [], total = 0, t = 0, pose = null, bits = [], steps = [], far = 0, on = false, seen = false, prev = 0;
/* ── 劇本：一段一段接起來，每段有秒數與這段時間的姿勢 ──
   x、y 是海龜中心（y 以路線為 0），r 是朝向（度，0 是向右），gait 是划動快慢，amp 是划動幅度；n 是漁網的狀態 */
const build = () => { const small = W < 700, L = W * .52, N = W * (small ? .8 : .78), dy = small ? 11 : 17, drag = small ? 22 : 54; plan = []; total = 0;
 const s = { x: -36, y: 0, r: 0 }, nt = { x: N, y: 0, k: 0, on: 0 };
 const add = (d, f) => { const p0 = { ...s }, n0 = { ...nt }; const at = u => { const o = { x: p0.x, y: p0.y, r: p0.r, gait: 1, amp: 1, lift: 0, n: { ...n0 } }; f(u, o, p0, n0); return o }; plan.push({ d, at, t0: total }); total += d; const e = at(1); s.x = e.x; s.y = e.y; s.r = e.r; Object.assign(nt, e.n) };
 const walk = (to, y = 0) => { const d = (to - s.x) / V; add(d, (u, o, p) => { o.x = mix(p.x, to, u); o.y = mix(p.y, y, ez(u * d / 4)); o.r = p.r * (1 - ez(u * d / 2)) + Math.sin(ez(u * d / 4) * Math.PI) * Math.sign(y - p.y) * Math.min(14, Math.abs(y - p.y)) }) };
 const rest = d => add(d, (u, o) => { o.gait = 0; o.amp = .25 });
 /* 原地用力：四肢猛划、身體左右扭，往前擠一點又滑回來 */
 const fight = (d, gain, back = gain) => add(d, (u, o, p) => { const k = Math.sin(u * Math.PI); o.gait = 2.1; o.amp = 1.25; o.x = p.x + Math.abs(Math.sin(u * d * 2.2)) * gain * k + (gain - back) * ez(u); o.r = p.r + Math.sin(u * d * 5.2) * 7 * k });
 /* 1 漂流木：正面過不去，停下來喘，再試，最後退後、繞到細的那一端爬過去 */
 walk(L - 37); fight(2.8, 5); rest(.6);
 add(1.6, (u, o, p) => { o.gait = -.9; o.x = p.x - 15 * ez(u); o.r = 42 * ez(u) });
 add(2, (u, o, p) => { o.x = p.x + 12 * u; o.y = mix(p.y, dy, ez(u)); o.r = mix(42, 6, ez(u * 1.1 - .1)) });
 add(5.5, (u, o, p) => { const k = Math.sin(u * Math.PI); o.gait = 1.6; o.amp = 1.2; o.x = p.x + 68 * (u + Math.sin(u * 22) * .012); o.r = p.r + Math.sin(u * 19) * 6 * k - 6 * u; o.lift = k });
 /* 2 廢棄漁網：走進去被纏住，拖著走，累了休息，最後掙脫 */
 walk(N - 8); add(1.4, (u, o, p) => { o.gait = .9; o.x = p.x + 8 * ez(u); o.n.on = ez(u) }); 
 add(3.4, (u, o, p) => { const k = Math.sin(u * Math.PI); o.gait = 2.3; o.amp = 1.25; o.x = p.x + Math.sin(u * 17) * 3 * k; o.r = p.r + Math.sin(u * 24) * 12 * k; o.n.k = ez(u) }); rest(.6);
 add(drag / 9, (u, o, p) => { o.gait = 1.4; o.amp = 1.15; o.x = p.x + drag * (u + Math.sin(u * drag / 6 * 4) * .012); o.r = Math.sin(u * drag / 6 * 2) * 6; o.n.x = nt0(o.x); o.n.k = 1 });
 add(3, (u, o, p) => { const k = Math.sin(u * Math.PI); o.gait = 2.2; o.amp = 1.25; o.x = p.x + 26 * ez(u * 1.3 - .3); o.r = Math.sin(u * 20) * 9 * k; o.n.x = p.x - 5 * ez(u); o.n.k = 1 - .35 * ez(u); o.n.on = 1 - ez(u * 1.5 - .4) });
 walk(W + 40);
 function nt0(x) { return x }
 /* 路線旁的小垃圾：離海龜遠遠的，不影響牠怎麼走；[種類, x, y, 方向, 大小] */ bits = small ? [['lamp', W * .94, H - Y - 9, -165, .55]] : [['bag', W * .13, 17 - Y, 12, .8], ['foam', W * .635, 14 - Y, 18, .9], ['lamp', W * .905, 15 - Y, -152, .76]];
 /* 保特瓶躺在路線上，海龜一碰就滾到旁邊，牠的腳步不停；hit 是碰到的那一刻 */ const bx = W * (small ? .34 : .3); build.B = { x: bx, y: 3, hit: (bx - (small ? 28 : 31) + 36) / V, k: small ? .62 : .78, to: small ? 31 : 36 };
 build.L = L; build.small = small };
/* ── 畫垃圾：低彩度，像被海水和沙磨過 ── */
const LN = 'rgb(214 196 180/.62)';
const shape = (fill, line, w, f) => { g.beginPath(); f(); if (fill) { g.fillStyle = fill; g.fill() } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke() } };
const put = (x, y, r, f, k = 1) => { g.save(); g.translate(x, Y + y); g.rotate(r * Math.PI / 180); g.scale(k, k); f(); g.restore() };
const shadow = (w, h) => { g.save(); g.fillStyle = 'rgb(0 0 0/.3)'; g.beginPath(); g.ellipse(1, 3, w, h, 0, 0, 7); g.fill(); g.restore() };
const bottle = (roll = 0) => { shadow(20, 7);
 shape('rgb(120 146 150/.5)', LN, 1, () => { g.moveTo(-18, -6); g.quadraticCurveTo(-20, 0, -18, 6); g.lineTo(-7, 6.4); g.lineTo(-5, 5.6); g.lineTo(5, 5.6); g.quadraticCurveTo(12, 5.4, 14.5, 2.6); g.lineTo(18, 2.4); g.lineTo(18, -2.4); g.lineTo(14.5, -2.6); g.quadraticCurveTo(12, -5.4, 5, -5.6); g.lineTo(-5, -5.6); g.lineTo(-7, -6.4); g.closePath() });
 shape('rgb(150 92 74/.75)', null, 0, () => { g.rect(-5, -5.6, 9, 11.2) }); /* 褪色的標籤 */
 const q = Math.sin(roll) * 3.6; shape(null, 'rgb(236 226 214/.55)', 1, () => { g.moveTo(-16, q); g.lineTo(-7, q); g.moveTo(5, q * .9); g.lineTo(12, q * .6) }); shape(null, 'rgb(240 228 214/.35)', .8, () => { g.moveTo(-14, -6); g.quadraticCurveTo(-13, 0, -14, 6); g.moveTo(-10.500, -6); g.quadraticCurveTo(-9.500, 0, -10.500, 6) });
 shape('rgb(96 116 132)', LN, .8, () => { g.rect(18, -3, 3.6, 6) }) };
/* 漂流木：斜躺在路上的一段樹幹，上端粗而斷裂、下端漸細，帶著殘枝與木紋 */
const log = (small, flat) => { const q = small ? .66 : 1; g.save(); g.rotate(.3); g.scale(q, q); g.translate(-3, -8);
 if (!flat) { g.fillStyle = 'rgb(0 0 0/.34)'; g.beginPath(); g.ellipse(6, 4, 13, 50, .04, 0, 7); g.fill() }
 const wood = 'rgb(98 78 64)', edge = 'rgb(202 178 156/.55)';
 shape(wood, edge, 1, () => { g.moveTo(8, -14); g.quadraticCurveTo(17, -20, 25, -31); g.lineTo(28.500, -29); g.quadraticCurveTo(20, -14, 8, -3); g.closePath() });
 shape(wood, edge, 1, () => { g.moveTo(-8, 8); g.quadraticCurveTo(-15, 5, -19, -2); g.lineTo(-21.500, .5); g.quadraticCurveTo(-17, 12, -7, 17); g.closePath() });
 shape(wood, edge, 1.1, () => { g.moveTo(-9, -44); g.lineTo(-6, -48); g.lineTo(-3, -45.500); g.lineTo(1, -50); g.lineTo(4, -46.500); g.lineTo(9, -47); g.bezierCurveTo(12, -34, 8.500, -20, 9, -6); g.bezierCurveTo(9.500, 8, 5, 22, 4.500, 34); g.bezierCurveTo(4.400, 40, 3, 45, -.5, 46); g.bezierCurveTo(-4.500, 46, -4.500, 40, -5, 34); g.bezierCurveTo(-6.500, 20, -10.500, 8, -9, -8); g.bezierCurveTo(-8, -20, -12, -32, -9, -44); g.closePath() });
 shape(null, 'rgb(44 32 26/.8)', .9, () => { for (const [x, y, m, n, u, v] of [[-6, -42, -8, -20, -5, 2], [-1, -46, 1, -24, -2, -9], [5, -42, 7, -22, 4, -2], [-5, 8, -5, 22, -2, 38], [2, 2, 5, 14, 1, 33], [6, 4, 5, 12, 3, 24]]) { g.moveTo(x, y); g.quadraticCurveTo(m, n, u, v) } g.moveTo(3.600, -4); g.ellipse(1, -4, 2.6, 4.4, .1, 0, 7); g.moveTo(2, -4); g.ellipse(1, -4, 1, 2, .1, 0, 7) });
 shape(null, 'rgb(222 200 178/.3)', .8, () => { for (const [x, y, m, n, u, v] of [[-7.500, -36, -9, -18, -7, -2], [2, -43, 4, -28, 2, -14], [-1, 6, 0, 20, -.5, 40]]) { g.moveTo(x, y); g.quadraticCurveTo(m, n, u, v) } }); g.restore() };
/* 漁網：攤在沙上時是一團，纏住後收緊、跟著海龜的動作抖 */
const net = (n, r, jig, over) => { const R = seed(31), k = n.k, wide = mix(31, 27, k), tall = mix(build.small ? 21 : 25, 17, k), c = [], nu = 8, nv = 6;
 for (let i = 0; i <= nu; i++) { c[i] = []; for (let j = 0; j <= nv; j++) { const u = i / nu * 2 - 1, v = j / nv * 2 - 1, s = Math.sqrt(1 - v * v * .5) , q = Math.sqrt(1 - u * u * .5); c[i][j] = [u * s * wide - k * 10 + (R() - .5) * 6 + jig * Math.sin(i * 2 + j) * 1.6, v * q * tall + (R() - .5) * 5 + jig * Math.cos(j * 2 + i) * 1.6] } }
 const cord = (alpha, w) => { g.beginPath(); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = c[i][j]; if (over && Math.abs(i / nu * 2 - 1 - .1) > .72) continue; if (i < nu && j < nv) { const q = c[i + 1][j + 1]; g.moveTo(...p); g.lineTo(...q) } if (i < nu && j > 0) { const q = c[i + 1][j - 1]; g.moveTo(...p); g.lineTo(...q) } } g.strokeStyle = `rgb(122 158 140/${alpha})`; g.lineWidth = w; g.stroke() };
 g.save(); if (over) { g.globalAlpha = n.on; cord(.62, .8) } else { cord(.5, .9); shape(null, 'rgb(150 178 158/.75)', 1.7, () => { c.forEach((p, i) => i ? g.lineTo(...p[0]) : g.moveTo(...p[0])); g.moveTo(...c[0][0]); g.bezierCurveTo(-wide - 14, -tall, -wide - 6, 4, -wide - 22, 9) }); for (const i of [1, 4, 7]) shape('rgb(168 104 70)', LN, .7, () => { g.ellipse(c[i][0][0], c[i][0][1], 3.6, 2.5, i, 0, 7) }) } g.restore() };
const small = { cap: () => { shadow(3.500, 2); shape('rgb(98 122 138)', LN, .8, () => g.arc(0, 0, 3.2, 0, 7)); shape(null, LN, .5, () => g.arc(0, 0, 1.8, 0, 7)) },
 sandal: () => { shadow(12, 5); shape('rgb(122 76 62)', LN, .9, () => { g.moveTo(-11, 0); g.bezierCurveTo(-12, -6, -5, -4.4, 0, -4.2); g.bezierCurveTo(7, -6, 12, -5, 12, 0); g.bezierCurveTo(12, 5, 6, 5.4, 0, 3.6); g.bezierCurveTo(-5, 4, -11, 5, -11, 0) }); shape(null, 'rgb(212 190 170/.7)', 1.3, () => { g.moveTo(8, 0); g.quadraticCurveTo(3, -1, 0, -4); g.moveTo(8, 0); g.quadraticCurveTo(3, 2, 0, 3.6) }) },
 foam: () => { shadow(9, 6); shape('rgb(176 168 158/.8)', LN, .9, () => { g.moveTo(-8, -5); g.lineTo(-1, -6); g.lineTo(2, -4.500); g.lineTo(8, -5); g.lineTo(9, 3); g.lineTo(5, 5.500); g.lineTo(-3, 5); g.lineTo(-8.500, 5.500); g.closePath() }); shape('rgb(96 88 82/.5)', null, 0, () => { for (const [x, y] of [[-5, -2], [0, 1], [4, -1], [6, 2], [-3, 3], [2, -3]]) { g.moveTo(x + .8, y); g.arc(x, y, .8, 0, 7) } }) },
 cup: () => { shadow(9, 5); shape('rgb(150 160 158/.42)', LN, .9, () => { g.moveTo(-7, -3.500); g.lineTo(7, -5.500); g.lineTo(7, 5.500); g.lineTo(-7, 3.500); g.closePath() }); shape(null, LN, .8, () => { g.ellipse(7, 0, 1.8, 5.500, 0, 0, 7); g.moveTo(6, 1); g.lineTo(17, -4) }) },
 twig: () => shape(null, 'rgb(132 106 86)', 2, () => { g.moveTo(-13, 2); g.quadraticCurveTo(-3, -2, 12, 1); g.moveTo(-1, -.500); g.lineTo(6, -6) }),
 shard: () => { shape('rgb(110 142 136/.6)', LN, .7, () => { g.moveTo(-5, -2); g.lineTo(1, -4); g.lineTo(5, 1); g.lineTo(-2, 4); g.closePath() }) },
 can: () => { shadow(8, 5); shape('rgb(128 120 114)', LN, .9, () => { g.moveTo(-7, -4.500); g.lineTo(0, -3.500); g.lineTo(7, -4.500); g.quadraticCurveTo(8.500, 0, 7, 4.500); g.lineTo(1, 3); g.lineTo(-7, 4.500); g.quadraticCurveTo(-8.500, 0, -7, -4.500) }); shape('rgb(134 74 58/.8)', null, 0, () => { g.moveTo(-3, -4); g.lineTo(3, -4); g.lineTo(3, 3.4); g.lineTo(-3, 3.6) }) } };
/* 塑膠袋與捕魚用的集魚燈（玻璃燈泡、金屬燈座、一截電線） */
const bag = () => { shadow(13, 8); shape('rgb(196 200 194/.42)', LN, .9, () => { g.moveTo(-9, -15); g.quadraticCurveTo(-7, -17, -5, -15); g.quadraticCurveTo(-5, -7, 0, -6); g.quadraticCurveTo(5, -7, 5, -15); g.quadraticCurveTo(7, -17, 9, -15); g.quadraticCurveTo(8, -7, 11, -1); g.quadraticCurveTo(14, 8, 9, 13); g.quadraticCurveTo(0, 16, -10, 13); g.quadraticCurveTo(-14, 7, -11, -1); g.quadraticCurveTo(-8, -7, -9, -15) }); shape(null, 'rgb(236 226 214/.4)', .7, () => { g.moveTo(-6, -2); g.quadraticCurveTo(-3, 5, -6, 11); g.moveTo(6, -2); g.quadraticCurveTo(3, 5, 5, 11); g.moveTo(-1, -1); g.lineTo(0, 6) }) };
const lamp = () => { shadow(17, 7); shape(null, 'rgb(74 70 68)', 1.6, () => { g.moveTo(-15, 0); g.bezierCurveTo(-24, -1, -21, 8, -29, 5) }); shape('rgb(172 178 160/.42)', LN, 1, () => { g.moveTo(-5, -4); g.bezierCurveTo(0, -5, 2, -9.500, 9, -9.500); g.bezierCurveTo(21, -9.500, 21, 9.500, 9, 9.500); g.bezierCurveTo(2, 9.500, 0, 5, -5, 4); g.closePath() }); shape('rgb(118 110 100)', LN, .9, () => g.rect(-15, -4.500, 10, 9)); shape(null, 'rgb(40 36 34/.75)', .9, () => { for (const x of [-12.500, -10, -7.500]) { g.moveTo(x, -4.500); g.lineTo(x, 4.500) } }); shape(null, 'rgb(196 160 104/.85)', 1, () => { g.moveTo(-5, -1.500); g.lineTo(6, -2.500); g.lineTo(8, 2.500); g.lineTo(10, -2.500); g.lineTo(12, 2.500); g.moveTo(-5, 1.500); g.lineTo(5, 3) }); shape(null, 'rgb(240 232 214/.5)', 1, () => { g.moveTo(5, -7); g.quadraticCurveTo(13, -8, 15.500, -2) }) };
const SIDE = { bag, foam: small.foam, lamp };
/* 產卵小遊戲（ruin-nest.js）與研究頁的轉盤（wheel.js）也用同一組垃圾，畫在它們自己的畫布上 */ window.ruinLitter = { bottle, log, net, bag, small, on: (c, f) => { const o = g; g = c; try { f() } finally { g = o } } };
/* 足跡：和平常一樣的前肢弧與後肢短痕，沿著實際走過的路；掙扎的地方多幾道亂痕 */
const track = (s, k) => put(s.x, s.y, s.r, () => { g.globalAlpha = k; shape(null, '#b8a68c', 1.3, () => { g.moveTo(-8, -12); g.quadraticCurveTo(-3, -11, -1, -6); g.moveTo(3, 12); g.quadraticCurveTo(8, 11, 10, 6); if (!s.scuff) { g.moveTo(-4, -3.500); g.lineTo(0, -2.500); g.moveTo(7, 3.500); g.lineTo(10, 2.500) } }); if (s.scuff) shape(null, '#b8a68c', 1, () => { g.arc(0, 0, 17, 2.1, 3); g.moveTo(-6, -14); g.arc(0, 0, 15, 4, 4.8) }) });
const fit = () => { const w = band.clientWidth; if (!w) return; const pt = parseFloat(getComputedStyle(band).paddingTop), dpr = Math.min(devicePixelRatio || 1, 2); const h = Math.round(pt + 16); if (w === W && h === H && cv.width === Math.round(w * dpr)) return; const same = w === W; W = w; H = h; Y = pt / 2; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); const k = total ? t / total : 0; build(); if (!same) { t = k * total; steps = [] } };
const state = () => { const p = plan.find(p => t < p.t0 + p.d) || plan[plan.length - 1]; return p.at(cl((t - p.t0) / p.d)) };
let phase = 0;
const draw = live => { fit(); if (!W) return; g.clearRect(0, 0, W, H); const o = pose || plan[0].at(0);
 for (const [k, x, y, r, z] of bits) put(x, y, r, SIDE[k], z);
 { const B = build.B, u = cl((t - B.hit) / 1.5), e = 1 - (1 - u) ** 2.6; put(B.x + 34 * e, B.y + B.to * e, 74 - 96 * e, () => bottle(e * 7), B.k) }
 if (live) for (const s of steps) { const k = .55 * cl(1 - (far - s.at) / 250); if (k > 0) track(s, k) }
 const jig = live && o.n.on ? o.gait * Math.sin(t * 13) * o.n.on * .6 : 0;
 put(o.n.x, o.n.y, 0, () => net(o.n, 0, jig, false)); put(build.L, 0, 0, () => log(build.small));
 if (live && o.n.on > .02) return o };
/* 纏在身上的網線要畫在海龜上面，所以另用一張跟著海龜走的小畫布 */
const wrap = document.createElement('canvas'), wg = wrap.getContext('2d'); wrap.width = wrap.height = 160; wrap.style.cssText = 'position:absolute;left:-12px;top:-12px;width:80px;height:80px;pointer-events:none;visibility:inherit'; wrap.className = 'wrap'; wrap.setAttribute('aria-hidden', 'true'); css.textContent += ':root:not([data-look=ruin]) .crawler .wrap{display:none}'; a.insertBefore(wrap, a.querySelector('.peek'));
const cords = o => { wg.setTransform(2, 0, 0, 2, 80, 80); wg.clearRect(-40, -40, 80, 80); if (o.n.on < .02) return; wg.save(); wg.rotate(o.r * Math.PI / 180); wg.globalAlpha = o.n.on; wg.lineCap = 'round'; wg.beginPath(); wg.ellipse(0, 0, 21, 19, 0, 0, 7); wg.clip(); const j = Math.sin(t * 13) * o.gait * .5;
 wg.strokeStyle = 'rgb(150 182 162/.9)'; wg.lineWidth = .8; wg.beginPath(); for (let i = -3; i <= 3; i++) { wg.moveTo(i * 6 - 9 + j, -15); wg.quadraticCurveTo(i * 6 + 1, -1 + j, i * 6 + 5 - j, 15); wg.moveTo(i * 6 + 7 + j, -15); wg.quadraticCurveTo(i * 6 - 1, 1 - j, i * 6 - 9, 15) } wg.stroke();
 wg.strokeStyle = 'rgb(172 196 174/.95)'; wg.lineWidth = 1.5; wg.beginPath(); wg.moveTo(12 + j, -19); wg.quadraticCurveTo(17, 0, 10 - j, 19); wg.moveTo(-16, -13); wg.quadraticCurveTo(-2, -20 + j, 13, -14); wg.stroke(); wg.restore() };
const move = o => { a.style.setProperty('transform', `translateX(${(o.x + 36).toFixed(2)}px) translateY(${o.y.toFixed(2)}px)`, 'important') /* 蓋過 crawl 動畫的位置，但動畫繼續計時 */; svg.style.transform = `rotate(${(o.r + Math.sin(phase * 6.283) * 3 * Math.min(1, Math.abs(o.gait))).toFixed(2)}deg) scale(${(1 + o.lift * .07).toFixed(3)})`;
 for (const l of limbs) { const m = (l.p + l.q) / 2, h = (l.p - l.q) / 2; l.e.style.transform = `rotate(${(m + h * Math.cos((phase + l.o) * 6.283) * o.amp).toFixed(1)}deg)` } cords(o) };
const clear = () => { a.style.removeProperty('transform'); svg.style.transform = ''; for (const l of limbs) l.e.style.transform = '' };
const ruin = () => root.dataset.look === 'ruin', home = () => document.body.classList.contains('home') && !document.hidden;
const begin = () => { t = 0; phase = 0; steps = []; far = 0; pose = null };
let was = true;
const advance = d => { const gone = a.classList.contains('gone'); if (gone) { if (!was) begin(); was = true; return } if (was) { begin(); was = false } if (a.matches(':hover,:focus-visible')) return;
 /* 三種配色共用同一個時鐘：平常那段 crawl 動畫走到幾成，這裡的劇本就演到幾成，所以同時出現、同時走完，切換配色也接得上 */
 const c = a.getAnimations().find(x => x.animationName === 'crawl'), k = c?.effect.getComputedTiming().progress; if (k == null) return; /* 平常的海龜走到 crawl 的 (W + 76) / (W + 300) 時離開畫面，後面只剩足跡慢慢淡掉；這裡也在同一刻走出去 */ const end = (W + 76) / (W + 300), to = Math.min(1, k / end) * total; if (k > end) far += d * V; if (to < t - 1) { t = 0; steps = []; far = 0; pose = null } const n = Math.max(1, Math.ceil((to - t) / .2)), dt = (to - t) / n; for (let i = 0; i < n; i++) play(dt, i > n - 9 ? d / Math.min(n, 9) : 0) };
/* 演一小步：d 是劇本的秒數，real 是實際經過的秒數（划水的快慢用它算，不會因為趕進度而變得太快） */
const play = (d, real) => { t += d; const o = state(), q = pose || o; phase += real / 1.4 * o.gait; const m = Math.hypot(o.x - q.x, o.y - q.y); far += m; pose = o; const l = steps[steps.length - 1];
 if (!l || far - l.at >= 21) steps.push({ x: o.x - 6, y: o.y, r: o.r, at: far, scuff: o.gait > 1.8 }); if (steps.length > 40) steps.shift() };
const loop = n => { if (!ruin() || !home()) { on = false; if (!ruin()) { clear(); was = true } return } const d = Math.min(.1, (n - prev) / 1000); prev = n; fit(); if (W) { advance(d); if (seen) { draw(!was); if (pose && !was) move(pose) } } requestAnimationFrame(loop) };
const wake = () => { if (!ruin()) return; if (calm) { begin(); draw(false); return } if (on || !home()) return; on = true; prev = performance.now(); requestAnimationFrame(loop) };
new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting }).observe(cv); new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-look'] }); new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class'] }); document.addEventListener('visibilitychange', wake); if (calm) addEventListener('resize', wake);
/* 檢查用：跳到第幾秒 */ window.ruinCrawl = { get size() { return [W, H, Y, bits.map(b => b.slice(0, 3))] }, get y() { return plan.reduce((m, p) => { for (let u = 0; u <= 1; u += .05) { const o = p.at(u); for (const b of bits) m = Math.min(m, Math.hypot(o.x - b[1], o.y - b[2])) } return m }, 999) }, get total() { return total }, seek(s) { fit(); was = false; begin(); a.classList.remove('gone'); do play(1 / 30, 1 / 30); while (t < s); draw(true); move(pose) }, get plan() { return plan.map(p => +p.t0.toFixed(1)) } };
wake() })();
