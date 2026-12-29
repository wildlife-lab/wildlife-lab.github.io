/* 研究頁標題旁的轉盤：像一個球狀的星系，每項研究的圖案沿著橢圓形的軌道慢慢逆時針轉，轉到後面就消失；每個圖案周圍有一小團跟著走的星點。
   點圖案會捲到下面對應的那一項研究；滑鼠移到圖案上才顯示研究名稱，這時暫停不轉，其他圖案變淡；
   可拖曳，選到圖案時也可按鍵盤左右鍵；用力一撥或在圖案上轉滑鼠滾輪會快速轉動，再慢慢回到原來的速度。用手指點時，點一下暫停並顯示名稱，再點一下圖案或名稱才捲到那項研究；平常不顯示文字。順序見 ORDER，海龜與各種頭足類錯開。圖案取自 eggs.js（eggArt），烏賊、海龜改了畫法這裡會跟著變。 */
(() => {
const box = document.getElementById('wheel'); if (!box) return;
const { calm, ez, drawTurtle, drawSquid, drawSepia, rnd } = filmKit, TAU = Math.PI * 2, SPEED = -.15 /* 每秒轉幾格，負的是逆時針，一圈約一分鐘 */;
const ring = box.querySelector('.ring'), name = box.querySelector('.wname');
const ORDER = ['hatchling', 'squid', 'lobe', 'monsoon', 'giant', 'pattern', 'shading', 'islands', 'diet'];
/* 彩蛋的 id、取哪一秒的畫面（沒寫就用彩蛋的靜止畫面）、只取哪一塊 [x, y, 寬, 高]（帶沙地的圖案邊緣柔化） */
const FROM = { hatchling: ['hatcher', 34, [12, 2, 152, 128]], shading: ['nester', 28, [22, 18, 216, 188]], diet: ['dissector'], lobe: ['grower'], pattern: ['patterner'], islands: ['cuttle'], giant: ['giant'], monsoon: ['crawler'], squid: ['squidder'] };
/* 這兩個彩蛋會在頁面上游走，沒有固定的畫面，在這裡另畫一張 */
const OWN = {
 /* 大王魷魚身體細長，斜著放才不會顯得太長 */ giant: { id: 'peeper', W: 262, H: 178, make: g => { g.translate(131, 89); g.rotate(-.52); g.translate(-127, -60); return () => eggArt.peeper.make(g)(5.9) } },
 /* 爬痕和首頁爬行的海龜相同（index.html 的 .trail）：外側是前肢的弧形撥痕，左右交錯，內側是後肢的短痕，離得越遠越淡 */
 crawler: { W: 240, H: 156, make: g => () => { g.strokeStyle = '#b8a68c'; g.lineWidth = 3.4; g.lineCap = 'round'; const K = 2.9; for (let i = 0; i < 2; i++) for (const [a, b, c] of [[[3, 4], [8, 5], [10, 10]], [[14, 28], [19, 27], [21, 22]], [[7, 12.5], [9, 13], [11, 13.5]], [[18, 19.5], [19.5, 19], [21, 18.5]]]) { const at = ([x, y]) => [2 + (x + i * 22) * K, 78 + (y - 16) * K]; g.globalAlpha = .4 + .6 * (a[0] + i * 22) / 43; g.beginPath(); g.moveTo(...at(a)); g.quadraticCurveTo(...at(b), ...at(c)); g.stroke() } g.globalAlpha = 1; drawTurtle(g, 172, 78, 0, 122, [.25, -.3], [-.2, .25]) } },
 /* 視葉的研究用整隻虎斑烏賊代表 */ cuttle: { id: 'islander', W: 190, H: 120, make: g => () => drawSepia(g, 86, 60, Math.PI, 150, 1.2, 1, { skin: '#80684f', fin: '#5f5246', stripe: '#43352b', edge: '#b9ad99', pale: '#a39580' }) },
 squidder: { W: 220, H: 130, make: g => () => { for (const [x, y, z, b] of [[40, 40, 62, 1], [66, 96, 58, 2.2], [112, 58, 72, .4], [160, 98, 60, 3], [176, 34, 64, 1.7]]) drawSquid(g, x, y, .06 * Math.sin(b * 3), z, b, 1) } } };
/* 災難頁面：同一個位置換成首頁災難版彩蛋的畫面（ruin-eggs.js），格式同 FROM；另外兩種配色不受影響 */
const RUIN = { hatchling: ['hatcher', 26.5], shading: ['nester', 27.5, [2, 2, 256, 226]], diet: ['dissector', 38], lobe: ['grower', 24.5], pattern: ['patterner', 27], islands: ['islander', 20.9], giant: ['giant'], monsoon: ['crawler'], squid: ['squidder'] };
const litter = (g, x, y, r, k, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); window.ruinLitter?.on(g, () => f(ruinLitter)); g.restore() };
const OWNRUIN = {
 /* 被流刺網纏住 */ giant: { W: 300, H: 200, make: (g, a) => { g.translate(142, 104); g.rotate(-.42); g.translate(-134, -60); return () => ruinEggs.peeper.make(g, eggArt.peeper.make(g, a))(27.5) } },
 /* 拖著廢棄漁網，前面還有漂流木 */ crawler: { W: 274, H: 160, make: g => () => { const n = { k: .7, on: 1 }; g.translate(24, 0); litter(g, 208, 78, 0, 1.25, L => L.log(false)); litter(g, 92, 80, 0, 2.2, L => L.net(n, 0, 0, false)); drawTurtle(g, 104, 80, .08, 112, [.5, -.45], [-.35, .4]); litter(g, 104, 80, .1, 1.9, L => L.net(n, 0, 0, true)) } },
 /* 游過塑膠袋與寶特瓶 */ squidder: { W: 230, H: 140, make: g => () => { litter(g, 118, 66, .25, 1.35, L => L.bag()); litter(g, 60, 116, -.4, 1.1, L => L.bottle()); litter(g, 178, 24, .5, 1, L => L.bottle()); for (const [x, y, z, b] of [[46, 36, 60, 1], [58, 82, 54, 2.2], [172, 62, 62, .4], [150, 112, 58, 3]]) drawSquid(g, x, y, .1 * Math.sin(b * 3), z, b, 1) } } };
const rank = b => (ORDER.indexOf(b.dataset.film) + 99) % 99; /* 沒列在 ORDER 的新研究排最後 */
const list = [...document.querySelectorAll('#rooms .watch')].sort((a, b) => rank(a) - rank(b)).map(b => { const id = b.dataset.film, [egg, at, crop] = FROM[id] || [], art = OWN[egg] || (window.eggArt || {})[egg], src = document.getElementById(art?.id || egg); if (!src || !art) return;
 const m = src.getAttribute('aria-label').match(/^([^A-Za-z]+?)\s+([A-Za-z].*)$/), a = document.createElement('a'), cv = document.createElement('canvas'); a.href = '#' + id; a.setAttribute('aria-label', m[0]); a.draggable = false; cv.setAttribute('aria-hidden', 'true'); a.append(cv); ring.append(a);
 const [bad, when, cut] = RUIN[id] || [], hurt = window.ruinEggs?.[bad], own = window.eggArt?.[bad], sad = OWNRUIN[bad] || (hurt && own && { W: own.W, H: own.H, make: (g, el) => hurt.make(g, own.make(g, el)) });
 return { id, a, cv, usual: { art, crop, at: at ?? art.still, pad: false }, ruin: sad ? { art: sad, crop: cut, at: when, pad: true /* 漁網、石斑魚的邊緣會淡出，多留一點才不會切齊 */ } : null, zh: m[1], en: m[2], row: b.closest('.study') } }).filter(Boolean), N = list.length;
if (!N) return box.remove();
/* 把圖案畫在暫存畫布，去掉四周空白，再調整到差不多的份量：份量 = 實際有顏色的面積和外框面積的幾何平均，實心的烏賊與細長的大王魷魚看起來才會一樣大。
   AREA 是份量（邊長，像素），長寬另有上限；手機乘上 --k */
const AREA = 88, MAXW = 196, MAXH = 132;
const paint = () => { const dpr = Math.min(devicePixelRatio || 1, 2), unit = +getComputedStyle(ring).getPropertyValue('--k') || 1; if (!ring.clientWidth) return false; for (const e of list) { Object.assign(e, (document.documentElement.dataset.look === 'ruin' && e.ruin) || e.usual); const k = 3, t = document.createElement('canvas'), { W, H } = e.art; t.width = W * k; t.height = H * k; const q = t.getContext('2d', { willReadFrequently: true }); q.scale(k, k); e.art.make(q, e.a)(e.at);
 if (e.crop) { const [x0, y0, bw, bh] = e.crop.map(v => v * k); q.setTransform(bw / 2, 0, 0, bh / 2, x0 + bw / 2, y0 + bh / 2); const m = q.createRadialGradient(0, 0, .62, 0, 0, 1); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(-9, -9, 18, 18) }
 const d = q.getImageData(0, 0, t.width, t.height).data; let n = 0, x1 = 0, y1 = 0, x0 = t.width, y0 = t.height; for (let y = 0; y < t.height; y += 2) for (let x = 0; x < t.width; x += 2) if (d[(y * t.width + x) * 4 + 3] > 90) { n += 4; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
 const s = Math.min(AREA / (n * (x1 - x0) * (y1 - y0)) ** .25, MAXW / (x1 - x0), MAXH / (y1 - y0)) * unit * (e.id === 'shading' ? 1.14 /* 四周飛散的沙也被算進外框，補回一些 */ : 1), p = e.crop || e.pad ? 36 : 8; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); const bw = Math.min(t.width, x1 + p) - x0, bh = Math.min(t.height, y1 + p) - y0;
 e.cv.style.width = bw * s + 'px'; e.cv.style.height = bh * s + 'px'; e.cv.width = bw * s * dpr; e.cv.height = bh * s * dpr; const g = e.cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t, x0, y0, bw, bh, 0, 0, e.cv.width, e.cv.height) } base = 160 * unit; return true };
let base = 204;
/* pos 是轉到第幾個（小數），tween 是按鍵或箭頭造成的轉動 */
let vel = 0 /* 撥動或滾輪留下的速度（格／秒），會慢慢變小 */, aim = 0; const FAST = 9;
let pos = 0, tween = null, prev = 0, on = false, seen = false, hold = false, drag = null, moved = false, hover = null, shown = null;
const mod = (v, n) => ((v % n) + n) % n;
/* 名稱放在圖案的正下方，靠邊時不超出轉盤 */
/* 滑鼠底下是哪一個；轉動時滑鼠不動，底下的圖案也會換 */
const under = () => { const a = mouse && !(drag && moved) && document.elementFromPoint(...mouse)?.closest('.ring a'), e = a ? list.find(o => o.a === a) : null; if (e !== hover) { hover = e; still(); label() } };
const label = () => { const e = Math.abs(vel) > 1 ? null : hover; if (e !== shown) { shown = e; name.classList.toggle('on', !!e); ring.classList.toggle('pick', !!e); list.forEach(o => o.a.classList.toggle('hit', o === e)); if (e) name.innerHTML = `${e.zh}<span lang="en">${e.en}</span>`; if (!on || hold) requestAnimationFrame(place) }
 if (e) { const m = Math.max(0, (box.clientWidth - name.offsetWidth) / 2); name.style.transform = `translate(${Math.max(-m, Math.min(m, e.x)).toFixed(1)}px,${(e.y + e.s * e.cv.offsetHeight / 2 - (name.parentNode.offsetTop - ring.offsetTop) + 4).toFixed(1)}px)` } };
/* 星系：stars 是散在整個球裡的星點 [x, 高, z]，愈靠中心愈密；cloud 是每個圖案周圍的一小團 [角度, 遠近, 上下] */
const sky = document.createElement('canvas'), glow = document.createElement('canvas'), stars = []; sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true'); ring.prepend(sky); let tint = '', ink = '', light = false, sg = sky.getContext('2d');
{ const q = rnd(41), bell = () => (q() + q() + q() - 1.5) / 1.5, dot = () => [.8 + 1.5 * q() ** 3, .35 + .65 * q(), q() < .35]; for (let i = 0; i < 420; i++) { const u = 2 * q() - 1, a = q() * TAU, R = 1.08 * q() ** .62, f = Math.sqrt(1 - u * u) * R; stars.push([Math.sin(a) * f, u * R, Math.cos(a) * f, ...dot()]) } for (const e of list) { e.cloud = []; for (let i = 0; i < 120; i++) e.cloud.push([q() * TAU, .55 + .75 * q() ** 1.5, bell() * .14, ...dot()]) } }
/* 亮色版沒有光暈和底色，星光反過來變成黑色小圓點，靠大小和深淺分遠近。先畫好，重複使用 */
const dot = document.createElement('canvas'); { const g = dot.getContext('2d'); dot.width = dot.height = 16; g.beginPath(); g.arc(8, 8, 7.5, 0, TAU); g.fillStyle = '#17191b'; g.fill() }
const night = () => { const css = getComputedStyle(document.documentElement), k = Math.min(devicePixelRatio || 1, 2); tint = css.getPropertyValue('--mark').trim(); ink = css.getPropertyValue('--ink').trim(); light = document.documentElement.dataset.look === 'light'; sky.width = ring.clientWidth * k; sky.height = sky.clientHeight * k /* 比轉盤高一些，最下面的星點才不會被切掉 */;
 /* 柔和的光暈，先畫好一張重複使用 */ glow.width = glow.height = 128; const h = glow.getContext('2d'), f = h.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, tint); f.addColorStop(1, 'transparent'); h.globalAlpha = .55; h.fillStyle = f; h.fillRect(0, 0, 128, 128); h.globalAlpha = .45; h.drawImage(glow, 24, 24, 80, 80); };
const size = () => { const w = ring.clientWidth, h = ring.clientHeight; return [w / 2 - h * .23, h * .17, h * .47] };
const place = () => { const [RX, RY, CY] = size(), w = pos / N * TAU, k = sky.width / ring.clientWidth, c = Math.cos(w), n = Math.sin(w), H = ring.clientHeight * .4, halo = (x, y, rx, ry, al) => { if (light) return; sg.globalAlpha = al; sg.drawImage(glow, x - rx, y - ry, rx * 2, ry * 2) }, star = (x, y, r, al, warm) => { if (light) { const small = base < 160 /* 手機：星點縮小，也不蓋到下面的名稱 */; if (small && y + CY > ring.clientHeight - 20) return; const R = r * 1.35 * (small ? .8 : 1); sg.globalAlpha = al * .62; sg.drawImage(dot, x - R / 2, y - R / 2, R, R); return } sg.globalAlpha = al; sg.fillStyle = warm ? tint : ink; sg.fillRect(x - r / 2, y - r / 2, r, r) };
 sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, sky.width, sky.height); sg.setTransform(k, 0, 0, k, sky.width / 2, k * CY);
 halo(0, 0, H * 1.5, H, .34); for (const [x, y, z, r, al, warm] of stars) { const Z = z * c + x * n; star((x * c - z * n) * RX, y * H + Z * RY, r, al * (.42 + .34 * Z), warm) }
 list.forEach((e, i) => { const a = (i - pos) / N * TAU, z = Math.cos(a), see = ez((z + .3) / .6); e.s = .5 + .45 * Math.max(0, z); e.x = Math.sin(a) * RX; e.y = CY + z * RY; e.a.style.transform = `translate(-50%,-50%) translate(${e.x.toFixed(2)}px,${e.y.toFixed(2)}px) scale(${e.s.toFixed(4)})`; e.a.style.opacity = see.toFixed(3); e.a.style.visibility = see > .01 || keys ? '' : 'hidden'; e.a.style.pointerEvents = see < .3 ? 'none' : ''; e.a.style.zIndex = Math.round((z + 1) * 50);
  /* 圖案周圍的一小團星點，自己也慢慢逆時針轉 */ if (see > .01) { const W = base * e.s * .62, y = e.y - CY, dim = shown && shown !== e ? .35 : 1; halo(e.x, y, W * 1.08, W * .72, .55 * see * dim); for (const [b, d, v, r, al, warm] of e.cloud) { const t = b - w * 2.5; star(e.x + Math.sin(t) * d * W, y + Math.cos(t) * d * W * .5 + v * W, r, al * see * dim * Math.min(1, 1.85 - d), warm) } } }); if (mouse && !keys && Math.abs(vel) <= 1) under(); label() };
const turn = d => { vel = 0; const to = Math.round(tween ? tween.to : pos) + d; if (calm) { pos = to; place() } else { tween = { from: pos, to, t: 0 }; wake() } };
const tick = n => { if (!seen || document.hidden) { on = false; return } const d = Math.min(.1, (n - prev) / 1000); prev = n;
 if (drag && moved) place(); else if (tween) { tween.t += d / .9; pos = tween.from + (tween.to - tween.from) * ez(tween.t); if (tween.t >= 1) { pos = tween.to; tween = null } place() } else { const v = vel + (hold ? 0 : SPEED); if (vel) { vel *= Math.exp(-d / .9); if (Math.abs(vel) < .05) vel = 0 } if (v) { pos += v * d; place() } }
 requestAnimationFrame(tick) };
const wake = () => { if (on || calm || !seen || document.hidden) return; on = true; prev = performance.now(); requestAnimationFrame(tick) };
/* 轉到第 i 個，走比較近的那一邊 */ const go = i => turn(Math.round(mod(i - Math.round(pos) + N / 2, N) - N / 2));
box.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return; e.preventDefault(); turn(d); if (list.some(o => o.a === document.activeElement)) list[mod(Math.round(tween ? tween.to : pos), N)].a.focus({ preventScroll: true }) });
/* 滑鼠在圖案上、或用鍵盤選到圖案時暫停 */
let keys = false, mouse = null, tap = 0 /* 手指點選後的計時 */; const still = () => { hold = keys || !!((mouse || tap) && hover) };
box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY]; still(); if (!keys) under() }); box.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; mouse = null; if (!keys) { hover = null; label() } still() });
/* 手指點選：顯示名稱並暫停，5 秒後、滑動轉盤或點別處就收起來 */
const untap = () => { if (!tap) return; clearTimeout(tap); tap = 0; if (!keys) hover = null; still(); label() }, pick = e => { clearTimeout(tap); tap = setTimeout(untap, 5000); vel = 0; tween = null; mouse = null; hover = e; still(); label() };
const visit = e => e.row.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
let finger = false; addEventListener('pointerdown', e => { finger = e.pointerType !== 'mouse'; if (!e.target.closest('.ring a,.wname')) untap() }, true); name.addEventListener('click', () => { if (tap && hover) { const e = hover; untap(); visit(e) } });
box.addEventListener('focusin', e => { keys = e.target.matches('.ring a:focus-visible'); still() }); box.addEventListener('focusout', () => { keys = false; still() });
ring.addEventListener('pointerdown', e => { moved = false; if (e.button) return; vel = 0; drag = { x: e.clientX, pos, id: e.pointerId, log: [[e.timeStamp, pos]], /* 抓住後半圈時方向相反 */ far: e.clientY < ring.getBoundingClientRect().top + size()[2] ? -1 : 1 } });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x; if (!moved && Math.abs(d) < 6) return; if (!moved) { moved = true; tween = null; untap(); ring.setPointerCapture(e.pointerId); ring.classList.add('drag') } pos = drag.pos - drag.far * d / ring.clientWidth * N * .45; drag.log.push([e.timeStamp, pos]); while (e.timeStamp - drag.log[0][0] > 90) drag.log.shift(); if (calm) place(); else wake() });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const [t, q] = drag.log[0] || [0, pos], dt = e.timeStamp - t; /* 放開前最後 0.09 秒的速度就是撥動的力道 */ if (moved && !calm && drag.log.length > 1 && dt > 0 && dt < 160) vel = Math.max(-FAST, Math.min(FAST, (pos - q) / dt * 1000 * 1.3)); drag = null; ring.classList.remove('drag'); if (moved) { setTimeout(() => moved = false) } };
/* 滾輪：滑鼠在轉盤上移動過才接手；捲動頁面途中剛好經過轉盤時，照常捲動頁面 */
let last = 0; addEventListener('wheel', e => { if (!ring.contains(e.target)) { last = e.timeStamp; aim = 0 } else if (!aim) last = e.timeStamp }, { passive: true, capture: true });
ring.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) aim = 1 }); ring.addEventListener('pointerleave', () => aim = 0);
ring.addEventListener('wheel', e => { if (calm || e.ctrlKey || !aim || e.timeStamp - last < 250) return; e.preventDefault(); const k = e.deltaMode ? 33 : 1, d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k; tween = null; vel = Math.max(-FAST, Math.min(FAST, vel - d / 100 * 1.8)); wake() }, { passive: false });
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
list.forEach((e, i) => {
 e.a.addEventListener('focus', () => { if (e.a.matches(':focus-visible')) { hover = e; go(i) } }); e.a.addEventListener('blur', () => { if (!tap) { hover = null; label() } });
 /* 只捲到那一項研究，不自動播放動畫；網址不變，免得觸發首頁彩蛋那種直接播放 */
 e.a.addEventListener('click', o => { o.preventDefault(); if (moved) return; if (finger && o.detail && !(tap && hover === e)) return pick(e); untap(); visit(e) }) });
const fit = () => { if (paint()) { night(); place() } };
new ResizeObserver(fit).observe(ring); new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ['data-look'] });
new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; wake() }).observe(ring); document.addEventListener('visibilitychange', wake);
})();
