/* 災難頁面（data-look="ruin"）的「真實比例」：動物帶著野外常見的傷，每隻只有一兩處，而且多半是癒合的舊傷。其他配色看不到。
   頭足類：腕或觸腕斷掉一截（斷面收成圓鈍的一小段）、少數的鰭有裂口。海龜：背甲邊緣被螺旋槳打出的平行切口，背上長著藤壺；稚龜只缺一小段前肢。
   座標是各動物自己的公分座標（頭足類：外套膜末端在 0，手臂朝 +x；海龜：背甲中線在 x = 0，頭在上）。
   arm：[線條編號, 從哪個 x 斷掉]；tear：[要缺一塊的線條編號們, 缺口（從外緣進、從外緣出）, 看得見的邊] */
(() => {
const HURT = {
 5: { tear: [[[6, 7], 'M47 54L36.500 55.500C31 56.500 26 59.500 21.500 63.500C27 62.800 32 61.600 36 60.200L47 57Z M45 65L32 67.500C27.500 69 23.500 71.500 20 75C24.500 74.200 28.500 73 31.500 71.500L45 68Z', 'M38.700 55.100C31 56.500 26 59.500 21.500 63.500C27 62.800 32 61.600 37.300 59.900M34.600 66.900C27.500 69 23.500 71.500 20 75C24.500 74.200 28.500 73 31.800 71.400']], groove: ['M25 78.500C22 80 19.500 82 17.500 84.500'],
  /* 藤壺：x, y, 半徑，成群長在背甲上，前肢與頭上各有一兩顆 */ barnacle: [[-14, 17, 3.1], [-8.500, 14.500, 2.2], [-19, 22.500, 2.4], [-11.500, 23.500, 1.7], [-6, 19.500, 1.4], [9, 31, 2.7], [14.500, 34.500, 1.9], [8.500, 37, 1.5], [-24, 47, 2.9], [-18.500, 51.500, 2.1], [-26, 54.500, 1.8], [-20.500, 58.500, 1.4], [-5, 68, 2.5], [1, 71.500, 1.8], [-3.500, 74.500, 1.3], [23, 20, 2], [-42, 4, 1.9], [-47.500, 7.500, 1.3], [50, 6, 1.7], [-16.500, 27, 1.1], [-22.500, 18.500, 1.2], [-15.500, 48, 1.1], [-29, 50.500, 1.2], [5.500, 34, 1], [-1.500, 65, 1]] },
 1: { limb: [[4, 'M-110 -20H-76Q-72 24 -79 60H-110Z', 'M-76.500 12Q-73 19 -75.500 27']] },
 7: { arm: [[1, 262], [4, 172]] },
 4: { arm: [[0, 22.6], [5, 24]] },
 3: { arm: [[1, 32.6]], tear: [[[10], 'M4.700 -9L5 -5.900C5 -5.100 5.200 -4.300 5.700 -3.500C5.900 -4.300 6.200 -5.100 6.100 -5.900L6.300 -9Z', 'M5 -6.600C5 -5.100 5.200 -4.300 5.700 -3.500C5.900 -4.300 6.200 -5.100 6.100 -6.300']] },
 2: { arm: [[3, 31.6]], tear: [[[10], 'M8.800 12L9.600 9.400C10 8.200 10.600 7.100 11.600 6.200C11.700 7.400 11.500 8.500 11.200 9.600L11 12Z', 'M9.300 10.200C10 8.200 10.600 7.100 11.600 6.200C11.700 7.400 11.500 8.500 11.100 10.100']] },
 0: { arm: [[4, 15.9]] } };
const NS = 'http://www.w3.org/2000/svg', pen = document.createElement('canvas').getContext('2d'), group = h => { const w = document.createElementNS(NS, 'g'); w.setAttribute('class', 'hurt'); w.innerHTML = h; return w }, f = v => +v.toFixed(3);
document.querySelectorAll('#scale .scale svg').forEach((svg, n) => { for (const a of svg.querySelectorAll('g.a')) { const i = a.style.getPropertyValue('--i').trim(), o = HURT[i]; if (!o) continue; const P = [...a.querySelectorAll('path,circle')];
 const cut = (k, d) => { const id = `cut${n}-${i}-${k}`; P[k].after(group(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="900" height="700"><path class="keep" d="M-200 -200H700V500H-200Z"/><path class="gone" d="${d}"/></mask>`)); P[k].dataset.cut = ''; P[k].style.setProperty('--cut', `url(#${id})`) };
 /* 斷掉的腕：量出斷面的寬度，收成圓鈍的斷端；最末端一小段是顏色較淡的癒合組織 */
 for (const [k, x] of o.arm || []) { const p = new Path2D(P[k].getAttribute('d')), S = []; for (let y = -20; y <= 20; y += .02) if (pen.isPointInPath(p, x, y)) S.push(y); if (!S.length) continue; const y0 = S[0], y1 = S[S.length - 1], w = y1 - y0, m = (y0 + y1) / 2; cut(k, `M${x} -200H700V500H${x}Z`);
  P[k].after(group(`<path class="b" d="M${x} ${f(y0)}C${f(x + w * .55)} ${f(y0)} ${f(x + w * .75)} ${f(m - w * .2)} ${f(x + w * .7)} ${f(m)}C${f(x + w * .75)} ${f(m + w * .25)} ${f(x + w * .5)} ${f(y1)} ${x} ${f(y1)}"/><path class="heal" d="M${f(x + w * .22)} ${f(y0 + w * .06)}Q${f(x + w * .05)} ${f(m)} ${f(x + w * .2)} ${f(y1 - w * .05)}C${f(x + w * .55)} ${f(y1 - w * .05)} ${f(x + w * .66)} ${f(m + w * .25)} ${f(x + w * .66)} ${f(m)}C${f(x + w * .66)} ${f(m - w * .2)} ${f(x + w * .55)} ${f(y0 + w * .08)} ${f(x + w * .22)} ${f(y0 + w * .06)}Z"/>`)) }
 const last = P[P.length - 1].tagName === 'path' ? P[P.length - 1] : P[P.length - 2]; let h = '';
 for (const [k, d, e] of o.limb || []) { cut(k, d); P[k].after(group(`<path class="rim" d="${e}"/>`)) }
 for (const [ks, d, e] of o.tear || []) { ks.forEach(k => cut(k, d)); const t = `<path class="rim" d="${e}"/>`; i === '5' ? h += t : P[ks[0]].after(group(t)) }
 for (const d of o.groove || []) h += `<path class="dent" d="${d}"/><path class="rim" d="${d}"/>`;
 for (const [x, y, r] of o.barnacle || []) { let s = ''; for (let j = 0; j < 6; j++) { const q = j * 1.047 + x; s += `M${f(x + Math.cos(q) * r * .4)} ${f(y + Math.sin(q) * r * .3)}L${f(x + Math.cos(q + .12) * r * .92)} ${f(y + Math.sin(q + .12) * r * .86)}` } let c = ''; for (let j = 0; j <= 18; j++) { const q = j * .349, z = r * (1 + .06 * Math.sin(q * 3 + x * 2) + .02 * Math.sin(q * 7 + y)); c += `${j ? 'L' : 'M'}${f(x + Math.cos(q) * z)} ${f(y + Math.sin(q) * z * .94)}` } h += `<path class="barn" d="${c}Z"/><path class="ridge" d="${s}"/><path class="mouth" d="M${f(x - r * .4)} ${y}Q${x} ${f(y - r * .5)} ${f(x + r * .4)} ${y}Q${x} ${f(y + r * .5)} ${f(x - r * .4)} ${y}Z"/>` }
 if (h) last.after(group(h)) } });
})();
