/* 研究頁標題旁的轉盤：每項研究放一個和首頁彩蛋相同的圖案，圍成一圈，一直慢慢轉。
   點圖案會捲到下面對應的那一項研究；滑鼠移到圖案上才顯示研究名稱，這時暫停不轉；
   可拖曳、按左右鍵；用力一撥或在圖案上轉滑鼠滾輪會快速轉動，再慢慢停回原來的速度。沒有滑鼠的手機改為顯示最前面那個的名稱。順序見 ORDER，海龜與各種頭足類錯開。圖案取自 eggs.js（eggArt），烏賊、海龜改了畫法這裡會跟著變。 */
(() => {
const box = document.getElementById('wheel'); if (!box) return;
const { calm, ez, drawTurtle, drawSquid } = filmKit, TAU = Math.PI * 2, SPEED = .15 /* 每秒轉幾格，一圈約一分鐘 */, touch = matchMedia('(hover:none)').matches;
const ring = box.querySelector('.ring'), name = box.querySelector('.wname');
const ORDER = ['hatchling', 'squid', 'lobe', 'monsoon', 'giant', 'pattern', 'shading', 'islands', 'diet'];
/* 彩蛋的 id、取哪一秒的畫面（沒寫就用彩蛋的靜止畫面）、只取哪一塊 [x, y, 寬, 高]（帶沙地的圖案邊緣柔化） */
const FROM = { hatchling: ['hatcher', 34, [12, 2, 152, 128]], shading: ['nester', 28, [30, 36, 200, 160]], diet: ['dissector'], lobe: ['grower'], pattern: ['patterner'], islands: ['islander', 36], giant: ['giant'], monsoon: ['crawler'], squid: ['squidder'] };
/* 這兩個彩蛋會在頁面上游走，沒有固定的畫面，在這裡另畫一張 */
const OWN = {
 /* 大王魷魚身體細長，斜著放、畫布也加大，才不會顯得比別的小 */ giant: { id: 'peeper', big: 1.36, W: 262, H: 178, make: g => { g.translate(131, 89); g.rotate(-.52); g.translate(-127, -60); return () => eggArt.peeper.make(g)(5.9) } },
 crawler: { W: 230, H: 120, make: g => () => { g.strokeStyle = '#b8a68c'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = 12 + i * 21; g.globalAlpha = .25 + i * .11; for (const m of [-1, 1]) { const o = m > 0 ? 10 : 0; g.beginPath(); g.moveTo(x + o, 60 + m * 30); g.quadraticCurveTo(x + o + 11, 60 + m * 27, x + o + 14, 60 + m * 15); g.stroke() } } g.globalAlpha = 1; drawTurtle(g, 176, 60, 0, 104, [.25, -.3], [-.2, .25]) } },
 squidder: { W: 220, H: 130, make: g => () => { for (const [x, y, z, b] of [[40, 40, 62, 1], [66, 96, 58, 2.2], [112, 58, 72, .4], [160, 98, 60, 3], [176, 34, 64, 1.7]]) drawSquid(g, x, y, .06 * Math.sin(b * 3), z, b, 1) } } };
const rank = b => (ORDER.indexOf(b.dataset.film) + 99) % 99; /* 沒列在 ORDER 的新研究排最後 */
const list = [...document.querySelectorAll('#rooms .watch')].sort((a, b) => rank(a) - rank(b)).map(b => { const id = b.dataset.film, [egg, at, crop] = FROM[id] || [], art = OWN[egg] || (window.eggArt || {})[egg], src = document.getElementById(art?.id || egg); if (!src || !art) return;
 const m = src.getAttribute('aria-label').match(/^([^A-Za-z]+?)\s+([A-Za-z].*)$/), a = document.createElement('a'), cv = document.createElement('canvas'); a.href = '#' + id; a.setAttribute('aria-label', m[0]); a.draggable = false; cv.setAttribute('aria-hidden', 'true'); if (art.big) cv.style.zoom = art.big; a.append(cv); ring.append(a);
 return { id, a, cv, art, crop, at: at ?? art.still, zh: m[1], en: m[2], row: b.closest('.study') } }).filter(Boolean), N = list.length;
if (!N) return box.remove();
/* 把圖案畫在暫存畫布，去掉四周空白後放大到差不多的份量 */
const paint = () => { const dpr = Math.min(devicePixelRatio || 1, 2); for (const e of list) { const w = e.cv.clientWidth, h = e.cv.clientHeight; if (!w) return false; const k = 3, t = document.createElement('canvas'), { W, H } = e.art; t.width = W * k; t.height = H * k; const q = t.getContext('2d', { willReadFrequently: true }); q.scale(k, k); e.art.make(q, e.a)(e.at);
 let x0, y0, bw, bh;
 if (e.crop) { [x0, y0, bw, bh] = e.crop.map(v => v * k); q.setTransform(bw / 2, 0, 0, bh / 2, x0 + bw / 2, y0 + bh / 2); const m = q.createRadialGradient(0, 0, .62, 0, 0, 1); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(-9, -9, 18, 18) }
 else { const d = q.getImageData(0, 0, t.width, t.height).data; let x1 = 0, y1 = 0; x0 = t.width; y0 = t.height; for (let y = 0; y < t.height; y += 2) for (let x = 0; x < t.width; x += 2) if (d[(y * t.width + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } const p = 8; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); bw = Math.min(t.width, x1 + p) - x0; bh = Math.min(t.height, y1 + p) - y0 }
 e.cv.width = w * dpr; e.cv.height = h * dpr;
 const s = Math.min(e.cv.width / bw, e.cv.height / bh, Math.sqrt(.78 * e.cv.width * e.cv.height / bw / bh)) /* 佔滿整格的圖案縮小一點，看起來才一樣大 */, g = e.cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t, x0, y0, bw, bh, (e.cv.width - bw * s) / 2, e.cv.height - bh * s, bw * s, bh * s) } return true };
/* pos 是轉到第幾個（小數），tween 是按鍵或箭頭造成的轉動 */
let vel = 0 /* 撥動或滾輪留下的速度（格／秒），會慢慢變小 */, aim = 0; const FAST = 9;
let pos = 0, tween = null, prev = 0, on = false, seen = false, hold = false, drag = null, moved = false, hover = null, shown = null;
const mod = (v, n) => ((v % n) + n) % n;
/* 名稱放在圖案的正下方，靠邊時不超出轉盤 */
/* 滑鼠底下是哪一個；轉動時滑鼠不動，底下的圖案也會換 */
const under = () => { const a = mouse && !(drag && moved) && document.elementFromPoint(...mouse)?.closest('.ring a'), e = a ? list.find(o => o.a === a) : null; if (e !== hover) { hover = e; label() } };
const label = () => { const e = Math.abs(vel) > 1 ? null : hover || (touch ? list[mod(Math.round(pos), N)] : null); if (e !== shown) { shown = e; name.classList.toggle('on', !!e); if (e) name.innerHTML = `${e.zh}<span lang="en">${e.en}</span>` } if (e) { const m = Math.max(0, (box.clientWidth - name.offsetWidth) / 2 - (touch ? 48 : 0)); name.style.transform = `translateX(${touch ? 0 : Math.max(-m, Math.min(m, e.x)).toFixed(1)}px)` } };
const place = () => { const RX = ring.clientWidth / 2 - ring.clientHeight * .27, RY = ring.clientHeight * .2; list.forEach((e, i) => { const a = (i - pos) / N * TAU, z = Math.cos(a), s = .42 + .58 * Math.max(0, z) ** 2.2; e.x = Math.sin(a) * RX; e.a.style.transform = `translate(-50%,-100%) translate(${e.x.toFixed(2)}px,${((z - 1) * RY).toFixed(2)}px) scale(${s.toFixed(4)})`; e.a.style.opacity = (.1 + .9 * ez((z + .35) / .95)).toFixed(3); e.a.style.pointerEvents = z < -.2 ? 'none' : ''; e.a.style.zIndex = Math.round((z + 1) * 50) }); if (mouse && !keys && Math.abs(vel) <= 1) under(); label() };
const turn = d => { vel = 0; const to = Math.round(tween ? tween.to : pos) + d; if (calm) { pos = to; place() } else { tween = { from: pos, to, t: 0 }; wake() } };
const tick = n => { if (!seen || document.hidden) { on = false; return } const d = Math.min(.1, (n - prev) / 1000); prev = n;
 if (drag && moved) place(); else if (tween) { tween.t += d / .9; pos = tween.from + (tween.to - tween.from) * ez(tween.t); if (tween.t >= 1) { pos = tween.to; tween = null } place() } else { const v = vel + (hold ? 0 : SPEED); if (vel) { vel *= Math.exp(-d / .9); if (Math.abs(vel) < .05) vel = 0 } if (v) { pos += v * d; place() } }
 requestAnimationFrame(tick) };
const wake = () => { if (on || calm || !seen || document.hidden) return; on = true; prev = performance.now(); requestAnimationFrame(tick) };
/* 轉到第 i 個，走比較近的那一邊 */ const go = i => turn(Math.round(mod(i - Math.round(pos) + N / 2, N) - N / 2));
box.querySelector('.wprev').onclick = () => turn(-1); box.querySelector('.wnext').onclick = () => turn(1);
box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); turn(d); if (list.some(o => o.a === document.activeElement)) list[mod(Math.round(tween ? tween.to : pos), N)].a.focus({ preventScroll: true }) });
/* 滑鼠在轉盤上、或用鍵盤選到圖案時暫停 */
let keys = false, mouse = null; const still = () => { hold = keys || !!mouse };
box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY]; still(); if (!keys) under() }); box.addEventListener('pointerleave', () => { mouse = null; still(); if (!keys) { hover = null; label() } });
box.addEventListener('focusin', e => { keys = e.target.matches('.ring a:focus-visible'); still() }); box.addEventListener('focusout', () => { keys = false; still() });
ring.addEventListener('pointerdown', e => { moved = false; if (e.button) return; vel = 0; drag = { x: e.clientX, pos, id: e.pointerId, log: [[e.timeStamp, pos]] } });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x; if (!moved && Math.abs(d) < 6) return; if (!moved) { moved = true; tween = null; ring.setPointerCapture(e.pointerId); ring.classList.add('drag') } pos = drag.pos - d / ring.clientWidth * N * .45; drag.log.push([e.timeStamp, pos]); while (e.timeStamp - drag.log[0][0] > 90) drag.log.shift(); if (calm) place(); else wake() });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const [t, q] = drag.log[0] || [0, pos], dt = e.timeStamp - t; /* 放開前最後 0.09 秒的速度就是撥動的力道 */ if (moved && !calm && drag.log.length > 1 && dt > 0 && dt < 160) vel = Math.max(-FAST, Math.min(FAST, (pos - q) / dt * 1000 * 1.3)); drag = null; ring.classList.remove('drag'); if (moved) { setTimeout(() => moved = false) } };
/* 滾輪：滑鼠在轉盤上移動過才接手；捲動頁面途中剛好經過轉盤時，照常捲動頁面 */
let last = 0; addEventListener('wheel', e => { if (!ring.contains(e.target)) { last = e.timeStamp; aim = 0 } else if (!aim) last = e.timeStamp }, { passive: true, capture: true });
ring.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) aim = 1 }); ring.addEventListener('pointerleave', () => aim = 0);
ring.addEventListener('wheel', e => { if (calm || e.ctrlKey || !aim || e.timeStamp - last < 250) return; e.preventDefault(); const k = e.deltaMode ? 33 : 1, d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k; tween = null; vel = Math.max(-FAST, Math.min(FAST, vel + d / 100 * 1.8)); wake() }, { passive: false });
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
list.forEach((e, i) => {
 e.a.addEventListener('focus', () => { if (e.a.matches(':focus-visible')) { hover = e; go(i) } }); e.a.addEventListener('blur', () => { hover = null; label() });
 /* 只捲到那一項研究，不自動播放動畫；網址不變，免得觸發首頁彩蛋那種直接播放 */
 e.a.addEventListener('click', o => { o.preventDefault(); if (moved) return; e.row.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }) });
const fit = () => { if (paint()) place() };
new ResizeObserver(fit).observe(ring); new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ['data-look'] });
new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; wake() }).observe(ring); document.addEventListener('visibilitychange', wake);
})();
