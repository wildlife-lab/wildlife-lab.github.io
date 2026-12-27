/* 研究頁標題旁的轉盤：每項研究放一個和首頁彩蛋相同的圖案，圍成一圈慢慢轉。
   點圖案會捲到下面對應的那一項研究；可用滑鼠或手指拖曳、按左右鍵，滑鼠停留時不轉。
   順序與研究頁由上到下相同。圖案取自 eggs.js（eggArt），烏賊、海龜改了畫法這裡會跟著變。 */
(() => {
const box = document.getElementById('wheel'); if (!box) return;
const { calm, ez, drawTurtle, drawSquid } = filmKit, TAU = Math.PI * 2, REST = 3.4 /* 每轉一格後停留的秒數 */;
const ring = box.querySelector('.ring'), name = box.querySelector('.wname');
/* 彩蛋的 id、取哪一秒的畫面（沒寫就用彩蛋的靜止畫面）、只取哪一塊 [x, y, 寬, 高]（帶沙地的圖案邊緣柔化） */
const FROM = { hatchling: ['hatcher', 34, [12, 2, 152, 128]], shading: ['nester', 28, [30, 36, 200, 160]], diet: ['dissector'], lobe: ['grower'], pattern: ['patterner'], islands: ['islander', 36], giant: ['peeper', 8.6], monsoon: ['crawler'], squid: ['squidder'] };
/* 這兩個彩蛋會在頁面上游走，沒有固定的畫面，在這裡另畫一張 */
const OWN = {
 crawler: { W: 230, H: 120, make: g => () => { g.strokeStyle = '#b8a68c'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = 12 + i * 21; g.globalAlpha = .25 + i * .11; for (const m of [-1, 1]) { const o = m > 0 ? 10 : 0; g.beginPath(); g.moveTo(x + o, 60 + m * 30); g.quadraticCurveTo(x + o + 11, 60 + m * 27, x + o + 14, 60 + m * 15); g.stroke() } } g.globalAlpha = 1; drawTurtle(g, 176, 60, 0, 104, [.25, -.3], [-.2, .25]) } },
 squidder: { W: 220, H: 130, make: g => () => { for (const [x, y, z, b] of [[40, 40, 62, 1], [66, 96, 58, 2.2], [112, 58, 72, .4], [160, 98, 60, 3], [176, 34, 64, 1.7]]) drawSquid(g, x, y, .06 * Math.sin(b * 3), z, b, 1) } } };
const list = [...document.querySelectorAll('#rooms .watch')].map(b => { const id = b.dataset.film, [egg, at, crop] = FROM[id] || [], src = document.getElementById(egg), art = OWN[egg] || (window.eggArt || {})[egg]; if (!src || !art) return;
 const m = src.getAttribute('aria-label').match(/^([^A-Za-z]+?)\s+([A-Za-z].*)$/), a = document.createElement('a'), cv = document.createElement('canvas'); a.href = '#' + id; a.setAttribute('aria-label', m[0]); a.draggable = false; cv.setAttribute('aria-hidden', 'true'); a.append(cv); ring.append(a);
 return { id, a, cv, art, crop, at: at ?? art.still, zh: m[1], en: m[2], row: b.closest('.study') } }).filter(Boolean), N = list.length;
if (!N) return box.remove();
/* 把圖案畫在暫存畫布，去掉四周空白後放大到差不多的份量 */
const paint = () => { const dpr = Math.min(devicePixelRatio || 1, 2); for (const e of list) { const w = e.cv.clientWidth, h = e.cv.clientHeight; if (!w) return false; const k = 3, t = document.createElement('canvas'), { W, H } = e.art; t.width = W * k; t.height = H * k; const q = t.getContext('2d', { willReadFrequently: true }); q.scale(k, k); e.art.make(q, e.a)(e.at);
 let x0, y0, bw, bh;
 if (e.crop) { [x0, y0, bw, bh] = e.crop.map(v => v * k); q.setTransform(bw / 2, 0, 0, bh / 2, x0 + bw / 2, y0 + bh / 2); const m = q.createRadialGradient(0, 0, .62, 0, 0, 1); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(-9, -9, 18, 18) }
 else { const d = q.getImageData(0, 0, t.width, t.height).data; let x1 = 0, y1 = 0; x0 = t.width; y0 = t.height; for (let y = 0; y < t.height; y += 2) for (let x = 0; x < t.width; x += 2) if (d[(y * t.width + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const p = 8; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); bw = Math.min(t.width, x1 + p) - x0; bh = Math.min(t.height, y1 + p) - y0 }
 e.cv.width = w * dpr; e.cv.height = h * dpr;
 const s = Math.min(e.cv.width / bw, e.cv.height / bh, Math.sqrt(.78 * e.cv.width * e.cv.height / bw / bh)) /* 佔滿整格的圖案縮小一點，看起來才一樣大 */, g = e.cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t, x0, y0, bw, bh, (e.cv.width - bw * s) / 2, e.cv.height - bh * s, bw * s, bh * s) } return true };
/* pos 是轉到第幾個（可為小數），front 是最前面的那一個 */
let pos = 0, from = 0, to = 0, t0 = 0, idle = 0, prev = 0, on = false, seen = false, hold = false, drag = null, front = -1, moved = false;
const mod = (v, n) => ((v % n) + n) % n;
const label = i => { if (i === front) return; front = i; const e = list[i]; name.innerHTML = `${e.zh}<span lang="en">${e.en}</span>` };
const place = () => { const RX = ring.clientWidth / 2 - list[0].a.offsetWidth * .3, RY = ring.clientHeight * .2; list.forEach((e, i) => { const a = (i - pos) / N * TAU, z = Math.cos(a), n = (z + 1) / 2, s = .42 + .58 * Math.max(0, z) ** 2.2; e.a.style.transform = `translate(-50%,-100%) translate(${(Math.sin(a) * RX).toFixed(1)}px,${((z - 1) * RY).toFixed(1)}px) scale(${s.toFixed(3)})`; e.a.style.opacity = (.1 + .9 * ez((z + .35) / .95)).toFixed(3); e.a.style.pointerEvents = z < -.2 ? 'none' : ''; e.a.style.zIndex = Math.round(n * 100) }); if (!hover) label(mod(Math.round(pos), N)) };
let hover = null;
const turn = d => { from = pos; to = Math.round(calm ? pos : to) + d; idle = 0; if (calm) { pos = from = to; place() } else { t0 = performance.now(); wake() } };
const tick = n => { if (!seen || document.hidden) { on = false; return } const d = Math.min(.1, (n - prev) / 1000); prev = n;
 if (drag) place(); else if (pos !== to) { const u = Math.min(1, (n - t0) / 900); pos = u >= 1 ? to : from + (to - from) * ez(u); place() } else if (!hold && (idle += d) > REST) turn(1);
 requestAnimationFrame(tick) };
const wake = () => { if (on || calm || !seen || document.hidden) return; on = true; prev = performance.now(); requestAnimationFrame(tick) };
/* 轉到第 i 個，走比較近的那一邊 */ const go = i => { const d = mod(i - to + N / 2, N) - N / 2; if (Math.round(d)) turn(Math.round(d)) };
box.querySelector('.wprev').onclick = () => turn(-1); box.querySelector('.wnext').onclick = () => turn(1);
box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); turn(d); if (list.some(o => o.a === document.activeElement)) list[mod(to, N)].a.focus({ preventScroll: true }) });
box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true }); box.addEventListener('pointerleave', () => { hold = false; idle = 0 });
box.addEventListener('focusin', e => { hold = e.target.matches(':focus-visible') }); box.addEventListener('focusout', () => { hold = false });
ring.addEventListener('pointerdown', e => { moved = false; if (e.button) return; drag = { x: e.clientX, pos, id: e.pointerId } });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x; if (!moved && Math.abs(d) < 6) return; if (!moved) { moved = true; ring.setPointerCapture(e.pointerId); ring.classList.add('drag') } pos = drag.pos - d / ring.clientWidth * N * .45; if (calm) place(); else wake() });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; ring.classList.remove('drag'); if (moved) { setTimeout(() => moved = false); to = Math.round(pos); from = pos; t0 = performance.now(); idle = 0; if (calm) { pos = to; place() } } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
list.forEach((e, i) => {
 e.a.addEventListener('pointerenter', o => { if (o.pointerType !== 'mouse' || drag) return; hover = e; label(i) }); e.a.addEventListener('pointerleave', () => { hover = null; label(mod(Math.round(pos), N)) });
 e.a.addEventListener('focus', () => { if (e.a.matches(':focus-visible')) go(i) });
 /* 只捲到那一項研究，不自動播放動畫；網址不變，免得觸發首頁彩蛋那種直接播放 */
 e.a.addEventListener('click', o => { o.preventDefault(); if (moved) return; go(i); e.row.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }) });
const fit = () => { if (paint()) place() };
new ResizeObserver(fit).observe(ring); new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ['data-look'] });
new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; wake() }).observe(ring); document.addEventListener('visibilitychange', wake);
})();
