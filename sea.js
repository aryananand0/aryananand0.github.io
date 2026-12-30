/* The projects as living bubbles, in the site's engraved style. Drawn on one canvas behind the words.
   Loads after site.js, which supplies projects, paused, dialog and the camera. A project's logo and color come from
   projects.js; what plays inside its bubble is in `scene`, and a project without a scene there just shows its picture. */
const siteMoving = () => frame !== 0; // site.js is mid-scroll
(() => {
if (!projects.length) return;
const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, floor, round, PI, random } = Math;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const ease = k => (k = clamp(k), k * k * (3 - 2 * k));
const rnd = (i, n = 0) => { const v = sin(i * 127.1 + n * 311.7) * 43758.5453; return v - floor(v); };
const INK = '#1d1b18', PAPER = '#efe6cf', RED = '#e2503c', AMBER = '#ffba66';

const pics = {}, cache = {};
// a picture scaled once to the size it's drawn at, which keeps the animation smooth
function sprite(name, w) {
  w = max(8, round(w / 8) * 8);
  const key = name + w + W.dpr;
  if (cache[key]) return cache[key];
  const im = pics[name], c = document.createElement('canvas');
  c.width = w * W.dpr; c.height = w * W.dpr * (im.naturalHeight / im.naturalWidth || 1); if (!im.naturalWidth) return cache[key] = c; // it didn't load
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  return cache[key] = c;
}
function put(name, x, y, w, rot = 0, sx = 1, sy = 1, a = 1) {
  const s = sprite(name, w), h = w * s.height / s.width;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.globalAlpha *= a;
  g.drawImage(s, -w / 2, -h / 2, w, h); g.restore();
}
const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } };
const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
const glow = (x, y, r, c, a = 1) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00');
  g.globalAlpha *= a; disc(x, y, r, q); g.globalAlpha /= a || 1;
};
const hex = (a, b, k) => '#' + [1, 3, 5].map(i => round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), k)).toString(16).padStart(2, '0')).join('');
const seen = (y, r) => y + r > W.y - 60 && y - r < W.y + W.h + 60;
const clear = (x, y, r = 0) => { let k = 1; for (const { box: b } of [...items, ...signs]) if (b) k = min(k, (hypot(max(b[0] - x, 0, x - b[0] - b[2]), max(b[1] - y, 0, y - b[1] - b[3])) - r) / 40); return clamp(k); };
// Clicky's arrow, from its logo, looking towards a point
const ARROW = new Path2D('M270 304C430 325 580 378 750 472C795 498 788 530 742 547L568 595L438 723C412 750 382 745 369 711L244 350C236 318 246 302 270 304Z');
function arrow(x, y, r, look, ex = 0, ey = 0) {
  g.save(); g.translate(x, y); g.rotate(look - .15); g.scale(r / 330, r / 330); g.translate(-490, -500);
  g.fillStyle = '#ffbc66'; g.fill(ARROW); g.fillStyle = '#101211';
  const c = cos(-look + .15), s = sin(-look + .15), px = (ex * c - ey * s) * 26, py = (ex * s + ey * c) * 22;
  const shut = W.t % 4.3 < .13 ? .1 : 1;
  for (const cx of [419, 517]) { g.beginPath(); g.ellipse(cx + px, 502 + py, 21, 33 * shut, 0, 0, TAU); g.fill(); }
  g.restore();
}
// a small steam train; x is the front of the engine
function train(x, y, s, dir = 1, body = '#14110d', lit = '#ffd27a', cars = 5, smoke = '#fff') {
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  for (let i = 0; i < 9; i++) { const k = (W.t * .5 + i / 9) % 1; g.globalAlpha = (1 - k) * .4; disc(-13 - k * 95, -34 - k * 34 - sin(i * 3 + W.t) * 3, 3 + k * 12, smoke); }
  g.globalAlpha = 1; g.fillStyle = body;
  g.fillRect(-52, -20, 46, 13); g.fillRect(-56, -32, 19, 25); g.fillRect(-59, -35, 25, 4); g.fillRect(-16, -31, 7, 12); g.fillRect(-18, -34, 11, 4); disc(-27, -21, 5, body);
  g.beginPath(); g.moveTo(-6, -8); g.lineTo(5, -1); g.lineTo(-6, -1); g.fill();
  g.fillStyle = lit; g.fillRect(-52, -28, 10, 8);
  const beam = g.createLinearGradient(-6, 0, 120, 0); beam.addColorStop(0, lit + 'aa'); beam.addColorStop(1, lit + '00');
  g.fillStyle = beam; g.beginPath(); g.moveTo(-6, -16); g.lineTo(120, -40); g.lineTo(120, 6); g.fill();
  const wheel = (wx, r) => { disc(wx, -r, r, body); g.strokeStyle = lit; g.lineWidth = .8; const a = W.t * 6; line(wx - cos(a) * r, -r - sin(a) * r, wx + cos(a) * r, -r + sin(a) * r); };
  wheel(-14, 4); wheel(-26, 6); wheel(-40, 6);
  for (let c = 0; c < cars; c++) {
    const cx = -62 - c * 46 - 42; g.fillStyle = body; g.fillRect(cx, -27, 42, 21); g.fillRect(cx - 1.5, -30, 45, 4); g.fillRect(cx + 40, -10, 7, 3);
    for (let w = 0; w < 4; w++) { g.fillStyle = lit; g.globalAlpha = rnd(c * 4 + w + floor(W.t / 3 + c)) > .15 ? 1 : .25; g.fillRect(cx + 4 + w * 9.5, -22, 6, 8); } g.globalAlpha = 1;
    wheel(cx + 9, 4); wheel(cx + 33, 4);
  }
  g.restore();
}
const LOOKS = [['Overdue 400', 0, 0], ['Neon 800', 1, 0], ['Rosewater', 2, 0], ['Square 600', 3, 0], ['Midnight 3200', 0, 1], ['Weekender', 1, 1], ['Festa 27', 2, 1], ['Rental VHS', 3, 1]];
function look(n, r, a = 1) { // one of Grain's real sample photos, filling a circle of radius r
  const [, c, row] = LOOKS[(n % 8 + 8) % 8];
  if (!pics.looks.naturalWidth) return; g.globalAlpha *= a; g.drawImage(pics.looks, 31 + c * 341, 34 + row * 468, 314, 314, -r, -r, 2 * r, 2 * r); g.globalAlpha /= a || 1;
}
// a sentence with a wrong word that corrects itself; returns what to show and where the caret is
function correction(t) {
  const k = t % 6.4, bad = 'Tusday', good = 'Tuesday';
  if (k < 1) return [bad, true, 0]; if (k < 2.1) return [bad.slice(0, max(0, 6 - floor((k - 1) / .17))), true, 1];
  if (k < 3.6) return [good.slice(0, min(7, floor((k - 2.1) / .18))), true, 2]; return [good, k % 1 < .5, 3];
}

const town = [];
for (let i = -5; i < 6; i++) for (let j = -5; j < 6; j++) if (i % 3 && j % 3 !== 1) { const n = town.length; town.push({ x: i * 21 + rnd(n) * 4, y: j * 21 + rnd(n, 1) * 4, w: 12 + rnd(n, 2) * 5, h: 11 + rnd(n, 3) * 6, d: rnd(n, 4) < .45 ? 0 : 1 + floor(rnd(n, 5) * 3) }); }
const scene = {
  RECAP(it) {
    g.fillStyle = '#20443f'; g.fillRect(-100, -100, 200, 200);
    const cut = mix(-105, 105, clamp(it.lx * .5 + .5));
    g.save(); g.rotate(-.22);
    g.strokeStyle = '#5d7f78'; g.lineWidth = 6; for (let i = -6; i < 7; i += 3) line(i * 21 + 7, -150, i * 21 + 7, 150); for (let j = -5; j < 7; j += 3) line(-150, j * 21 + 7, 150, j * 21 + 7);
    for (let i = 0; i < 40; i++) disc(rnd(i, 8) * 220 - 110, rnd(i, 9) * 220 - 110, 2 + rnd(i, 7) * 2.5, '#2f6153');
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff3c9' : '#ff9d7a'; const k = (W.t * (14 + i * 4) + i * 90) % 260 - 130; g.fillRect(i % 2 ? k : -56 + i * 31.5 + 5, i % 2 ? (i - 2) * 63 + 6 : k, i % 2 ? 5 : 2.6, i % 2 ? 2.6 : 5); }
    let bad = 0;
    for (const b of town) {
      const sx = b.x * cos(-.22) - b.y * sin(-.22), after = sx < cut, c = after ? [PAPER, '#f1c45a', '#ee8a3c', RED][b.d] : PAPER; if (after && b.d && hypot(b.x, b.y) < 96) bad++;
      g.save(); g.translate(b.x, b.y);
      if (after && b.d === 3) { g.fillStyle = c; for (let q = 0; q < 5; q++) { g.save(); g.translate((rnd(q, b.x) - .5) * b.w * 1.3, (rnd(q, b.y) - .5) * b.h * 1.3); g.rotate(q * 2 + b.x); g.fillRect(-2.5, -2, 5.5, 3.6); g.restore(); } }
      else { if (after && b.d === 2) g.rotate(.18); g.fillStyle = '#0003'; g.fillRect(-b.w / 2 + 1.6, -b.h / 2 + 2, b.w, b.h); g.fillStyle = c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.strokeStyle = '#1d1b1877'; g.lineWidth = .9; line(-b.w / 2, 0, b.w / 2, 0); if (after && b.d === 2) { g.fillStyle = '#20443f'; g.fillRect(-1, -b.h / 2, 5, 4.5); } }
      g.restore();
    }
    g.restore();
    const q = g.createLinearGradient(cut - 34, 0, cut, 0); q.addColorStop(0, '#fff0'); q.addColorStop(1, '#fff6'); g.fillStyle = q; g.fillRect(cut - 34, -100, 34, 200); g.fillStyle = '#fff'; g.fillRect(cut - .7, -100, 1.4, 200);
    chip(0, 74, it.lx > 0 ? `After: ${bad} damaged` : 'Before');
  },
  Clicky(it) {
    g.fillStyle = '#13151a'; g.fillRect(-100, -100, 200, 200);
    for (let i = 1; i < 5; i++) { const k = (W.t * .35 + i / 4) % 1; g.strokeStyle = '#ffbc66'; g.globalAlpha *= 1; g.lineWidth = .8; g.save(); g.globalAlpha *= (1 - k) * .5; disc(0, 0, k * 100); g.stroke(); g.restore(); }
    const out = ease((it.since - .9) / .6); if (out < 1) arrow(0, 0, 68 * (1 - out * .7), mix(0, W.mouse ? atan2(W.my - it.y, W.mx - it.x) : 0, .4) + .15, it.lx, it.ly);
    else { g.setLineDash([4, 5]); g.strokeStyle = '#ffbc6688'; g.lineWidth = 2; g.save(); g.scale(.2, .2); g.translate(-490, -500); g.lineWidth = 9; g.setLineDash([26, 26]); g.stroke(ARROW); g.restore(); g.setLineDash([]); }
  },
  Grain(it) {
    const n = (it.lx * .5 + .5) * 7.99, a = floor(n), f = n - a; look(a, 100); if (f > .75) look(a + 1, 100, (f - .75) * 4);
    g.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { const s = floor(W.t * 14); g.globalAlpha = it.k * (.06 + rnd(i, s) * .2); g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(rnd(i, s + 1) * 200 - 100, rnd(i, s + 2) * 200 - 100, 1.3, 1.3); } g.globalAlpha = it.k;
    chip(0, 74, LOOKS[a][0]);
  },
  Relay(it) {
    g.fillStyle = '#15130f'; g.fillRect(-100, -100, 200, 200);
    const px = it.lx * 62, py = 26 + it.ly * 44;
    for (let i = -7; i < 8; i++) for (let j = -2; j < 8; j++) { const x = i * 13, y = j * 13, d = hypot(x - px, y - py), ring = abs(d - (W.t * 60 % 90)) < 6 ? .3 : 0, k = clamp(1 - d / 34) + ring * clamp(1 - d / 80); disc(x, y, 1.6 + k * 2.6, k > .06 ? `rgba(255,186,102,${.3 + k * .7})` : '#4a443a'); }
    glow(px, py, 24, '#ffba66', .5);
    g.fillStyle = '#d8d4c8'; rr(-42, -84, 84, 50, 4); g.fill(); g.fillStyle = '#27496a'; g.fillRect(-39, -81, 78, 44); g.fillStyle = '#f7f3e6'; g.fillRect(-30, -74, 34, 22); g.fillStyle = '#e2503c'; g.fillRect(8, -66, 24, 20); g.fillStyle = '#d8d4c8'; g.fillRect(-8, -34, 16, 5); g.fillRect(-18, -30, 36, 2.5);
    g.save(); g.translate(it.lx * 34, -60 + it.ly * 17); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 11); g.lineTo(3, 8.4); g.lineTo(7.5, 8.2); g.closePath(); g.fill(); g.stroke(); g.restore();
  },
  Scribe(it) {
    g.fillStyle = '#2f4f9e'; g.fillRect(-100, -100, 200, 200); g.save(); g.rotate(-.05); g.fillStyle = '#0004'; g.fillRect(-64, -82, 136, 190); g.fillStyle = '#fffdf6'; g.fillRect(-68, -86, 136, 190);
    g.fillStyle = INK; g.textAlign = 'left'; g.font = '19px C'; g.fillText('Class notes', -56, -58); g.fillStyle = '#1d1b1826'; for (const [y, w] of [[-44, 108], [-34, 96], [22, 110], [32, 102], [42, 112], [52, 60], [72, 106], [82, 90]]) g.fillRect(-56, y, w, 3.4);
    const [word, caret, step] = correction(it.since + .2); g.fillStyle = INK; g.font = '17px C'; g.fillText('The meeting is', -56, -8); g.fillText('on', -56, 11); if (step === 0) { g.fillStyle = '#8fb1ff66'; g.fillRect(-37, -3, 50, 18); } g.fillStyle = step < 2 ? '#c03325' : INK; g.fillText(word, -36, 11); const w = g.measureText(word).width; if (caret) { g.fillStyle = '#2f6bff'; g.fillRect(-35 + w, -3, 1.6, 18); } if (step === 3) { g.fillStyle = '#3f8f5a'; g.font = '15px C'; g.fillText('fixed', -30 + w, 11); }
    g.restore();
  },
  LectureLeaf(it) {
    g.fillStyle = '#f4f1ea'; g.fillRect(-100, -100, 200, 200); g.strokeStyle = '#9fb7c433'; g.lineWidth = 1; for (let y = -16; y < 100; y += 19) line(-100, y, 100, y);
    g.strokeStyle = '#b3502c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let x = -92; x < 93; x += 3) { const e = (1 - abs(x) / 100) * (18 + it.ly * -12), y = -48 + sin(x * .16 + W.t * 7) * e * sin(x * .05 + W.t * 1.7); x < -90 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.fillStyle = '#2b2b2e'; g.font = 'italic 19px C'; g.textAlign = 'left'; const T = ['a cache is a small', 'fast memory near', 'the processor', '★ on the exam?'], k = (it.since * 11) % 74; let n = 0;
    T.forEach((s, i) => { const c = clamp(floor(k - n), 0, s.length); g.fillStyle = i === 3 ? '#b3502c' : '#2b2b2e'; g.fillText(s.slice(0, c), -64 + (i > 1 ? 6 : 0), -1 + i * 19); n += s.length; });
    for (let i = 0; i < 5; i++) { const q = (W.t * .22 + i / 5) % 1; leaf(-60 + i * 32 + sin(q * 8 + i) * 12, -44 + q * 150, 5, q * 7 + i, '#8ea05a', it.k * (1 - q) * .9); }
  },
};
function leaf(x, y, s, r, c, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r); g.fillStyle = c; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s, s, 0); g.quadraticCurveTo(0, s, -s, 0); g.fill(); g.restore(); }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function chip(x, y, s) { g.font = '600 9.5px "Helvetica Neue",Arial'; const w = g.measureText(s).width + 14; g.fillStyle = '#fffdf6'; g.fillRect(x - w / 2, y - 9, w, 15); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(s, x, y + 2); g.textAlign = 'left'; }


const RUST = '#ed4928', OCHRE = '#e3b45c', SAGE = '#a9c7bf', CREAM = '#efe9da';
const FILES = { whale: 'art/whale.webp', shell: 'art/shell.webp', looks: 'media/grain/looks.webp' };
projects.forEach((p, i) => { const f = p.image?.src || p.poster || (youtube(p.video) && `https://i.ytimg.com/vi/${youtube(p.video)}/hqdefault.jpg`); FILES['project' + i] = f && safe(f) ? f : 'art/whale.webp'; });
let until = 0, last = 0, running = 0, shown = 0, ready = false;
const room = document.querySelector('#projects'), deep = document.querySelector('#deep');
const cv = document.createElement('canvas'); cv.id = 'pool'; cv.setAttribute('aria-hidden', true); document.querySelector('#world').after(cv);
const g = cv.getContext('2d');
const W = { w: 0, h: 0, dpr: 1, y: 0, t: 0, dt: 1, phone: false, mx: -9999, my: -9999, sy: 0, mouse: false, speed: 0, tall: 0, u: 1 };

// the words and buttons are site.js's; the circles are drawn here
const items = [...document.querySelectorAll('.pl .p')].map((el, i) => ({ el, port: el.querySelector('.port'), i, pic: 'project' + i, color: projects[i].color || SAGE, name: projects[i].title, p: projects[i], label: el.querySelector('.label'), a: i * 2.4, over: false, hot: 0, since: 0, lx: 0, ly: 0, dx: 0, dy: 0, vx: 0, vy: 0, s: 1, vs: 0, squeeze: 0, dim: 0 }));
const signs = [...room.querySelectorAll('h2, .fl')].map(el => ({ el })); // the heading and the filters
const by = Object.fromEntries(items.map(i => [i.name, i]));
items.forEach(it => {
  it.el.addEventListener('focus', () => { it.key = it.el.matches(':focus-visible'); }); it.el.addEventListener('blur', () => { it.key = false; });
});

function size() {
  const top = room.getBoundingClientRect().top;
  W.w = document.documentElement.clientWidth; W.h = max(innerHeight, cv.clientHeight); W.phone = W.w <= 960; W.u = clamp(W.w / 1440, .62, 1.35); W.tall = room.offsetHeight; W.top = top + scrollY;
  const dpr = min(devicePixelRatio || 1, 2);
  if (cv.width !== round(W.w * dpr) || cv.height !== round(W.h * dpr)) { W.dpr = dpr; cv.width = round(W.w * dpr); cv.height = round(W.h * dpr); }
  for (const it of items) {
    const b = it.port.getBoundingClientRect(), l = it.label.getBoundingClientRect(), h = it.label.querySelector('h3'), s = document.createRange(); s.selectNodeContents(h); const q = s.getBoundingClientRect(), slid = new DOMMatrix(getComputedStyle(it.label).transform).e;
    Object.assign(it, { r: b.width / 2, x: b.x + b.width / 2, y: b.y - top + b.height / 2, box: [l.x - slid - 14, l.y - top - 12, l.width + 28, l.height + 24], head: { x: q.x - slid, y: q.y - top, w: q.width, h: q.height }, off: it.el.classList.contains('off') });
  }
  for (const o of signs) { const b = o.el.getBoundingClientRect(); o.box = [b.x - 10, b.y - top - 6, b.width + 20, b.height + 12]; }
  Object.assign(cord, W.phone ? { x: W.w * .84, end: 92, s: .62 } : { x: W.w * .468, end: 176 * W.u, s: W.u });
  W.bed = W.tall - 60 * W.u; // the seabed
}

/* ---------- the water: engraved lines that part around bubbles, the mouse and every click ---------- */
const waves = [], wake = { x: 0, y: 0, r: 0 };
function water() {
  const q = g.createRadialGradient(W.w * .5, -260, 0, W.w * .5, -260, W.w * .95); q.addColorStop(0, '#3d7f8088'); q.addColorStop(.5, '#24565a44'); q.addColorStop(1, '#24565a00'); g.fillStyle = q; g.fillRect(0, W.y, W.w, W.h);
  const gap = W.phone ? 13 : 15, step = W.phone ? 12 : 15, from = floor((W.y - 40) / gap), to = min(floor((W.y + W.h + 40) / gap), floor(W.bed / gap));
  g.strokeStyle = '#cfe3da'; g.lineJoin = 'round';
  for (let n = from; n <= to; n++) {
    const y0 = n * gap, depth = clamp(y0 / W.bed), solid = [];
    for (const it of items) if (!it.off && abs(y0 - it.y - it.dy) < it.r * 3) { const D = y0 - it.y, R = it.r * it.s + 7 + abs(it.dy) * .5; solid.push([it.x + it.dx, D, R, D < 0 ? -1 : 1]); }
    const D = y0 - wake.y, pushed = wake.r > 1 && abs(D) < 170;
    g.globalAlpha = mix(.2, .085, depth) * (n % 5 ? .75 : 1.5) * clamp((y0 + 420) / 420); g.lineWidth = n % 5 ? .8 : 1.1; g.beginPath();
    for (let x = -step; x <= W.R; x += step) {
      let y = y0 + sin(x * .0052 + n * .21 + W.t * .32) * 7 + sin(x * .0127 - n * .13 - W.t * .24) * 3;
      for (const [cx, D, R, side] of solid) { const dx = (x - cx) / R; if (abs(dx) < 3.6) y += (side * Math.sqrt(D * D + 4 * R * R * Math.exp(-dx * dx * 1.15)) - D) / 2; }
      if (pushed) { const dx = x - wake.x, e = Math.exp(-(dx * dx + D * D) / (3.4 * wake.r * wake.r)); y += D * e * 1.15; }
      for (const v of waves) { const dx = x - v.x, dy = y - v.y, d = hypot(dx, dy) || 1, e = (d - v.r) / 46; if (abs(e) < 2.6) y += dy / d * Math.exp(-e * e) * 24 * v.k * v.f; }
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // keep the water quiet behind the words
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
  for (const { box: b } of items) { if (!seen(b[1] + b[3] / 2, b[3])) continue; g.save(); g.translate(b[0] + b[2] / 2, b[1] + b[3] / 2); g.scale(b[2] * .72, b[3] * .8); const m = g.createRadialGradient(0, 0, .45, 0, 0, 1); m.addColorStop(0, '#000c'); m.addColorStop(1, '#0000'); disc(0, 0, 1, m); g.restore(); }
  g.globalCompositeOperation = 'source-over';
  for (let i = waves.length; i--;) { const v = waves[i]; v.r += 9.5 * W.dt; v.k -= .0105 * W.dt; if (v.k <= 0) { waves.splice(i, 1); continue; } g.strokeStyle = CREAM; for (let j = 0; j < 3; j++) { g.globalAlpha = v.k * .34 * v.f / (j + 1); g.lineWidth = 1.4; if (v.r > j * 22) { disc(v.x, v.y, v.r - j * 22); g.stroke(); } } } g.globalAlpha = 1;
}
const specks = Array.from({ length: 150 }, () => [0, 0]);
function plankton() { // lit up by the mouse and by every wave
  for (let i = 0; i < 150; i++) {
    let y = ((rnd(i, 20) * W.bed - W.t * (3 + 6 * rnd(i, 22))) % W.bed + W.bed) % W.bed; if (!seen(y, 3)) continue; let x = rnd(i, 21) * W.w + sin(W.t * .3 + i) * 12; { const o = specks[i], dx = x + o[0] - wake.x, dy = y + o[1] - wake.y, d = hypot(dx, dy) || 1; if (wake.r > 1 && d < 130) { const f = (1 - d / 130) * min(1, W.speed / 9) * W.dt; o[0] += (dx / d - dy / d * 1.6) * f * 2.4; o[1] += (dy / d + dx / d * 1.6) * f * 2.4; } o[0] *= .975; o[1] *= .975; x += o[0]; y += o[1]; } let k = max(clamp(1 - hypot(x - W.mx, y - W.my) / 190), cord.dark * (.25 + .4 * abs(sin(W.t * .8 + i * 1.7))));
    for (const v of waves) k = max(k, Math.exp(-(((hypot(x - v.x, y - v.y) - v.r) / 60) ** 2)) * v.k);
    const a = clear(x, y); if (k > .15) glow(x, y, 12 + k * 8, '#f6e3b4', k * .55 * a); g.globalAlpha = (.2 + .8 * k) * a; disc(x, y, .8 + rnd(i, 23) * .7 + k * 1.3, k > .15 ? '#fff3cf' : '#cfe3da');
  } g.globalAlpha = 1;
}
// the anchor is a light switch: pull it like a lamp cord
const cord = { pull: 0, v: 0, lean: 0, held: false, tug: 0, from: 0, fired: false, dark: 0, to: 0 };
const knob = document.createElement('button'); knob.id = 'anchor'; knob.setAttribute('aria-label', 'Turn the lights off'); knob.setAttribute('aria-pressed', false); room.append(knob);
function flip() {
  cord.to = 1 - cord.to; knob.setAttribute('aria-pressed', Boolean(cord.to)); knob.setAttribute('aria-label', cord.to ? 'Turn the lights on' : 'Turn the lights off');
  if (!paused && !reduced.matches) { waves.push({ x: cord.x, y: cord.end + 60 * cord.s, r: 10, k: 1, f: 1.2 }); fright = 1; for (let i = 0; i < 22; i++) { const a = random() * TAU, v = 1 + random() * 4; free(cord.x, cord.end + cord.pull + 60 * cord.s, 1.5 + random() ** 2 * 8, cos(a) * v, sin(a) * v, .8); } }
  go();
}
knob.onpointerdown = e => { if (e.button) return; knob.setPointerCapture(e.pointerId); Object.assign(cord, { held: true, from: e.clientY - cord.pull, fromX: e.clientX, fired: false, moved: false }); go(); };
knob.onpointermove = e => { if (!cord.held) return; const d = e.clientY - cord.from; if (abs(d) > 5) cord.moved = true; cord.want = d > 0 ? 150 * (1 - Math.exp(-d / 150)) : d * .15; cord.leanTo = clamp((e.clientX - cord.fromX) / 500, -.16, .16); if (cord.want > 62 && !cord.fired) { cord.fired = true; flip(); } };
knob.onpointerup = knob.onpointercancel = () => { cord.held = false; cord.want = 0; cord.leanTo = 0; setTimeout(() => { cord.moved = false; }, 50); };
knob.onclick = () => { if (cord.moved) { cord.moved = false; return; } if (paused || reduced.matches) flip(); else cord.tug = 14; }; // a plain click or the keyboard gives it one tug
function rope() {
  const near = W.mouse ? clamp(1 - hypot(W.mx - cord.x, W.my - cord.end - 50) / 190) : 0;
  if (cord.tug > 0) { cord.tug -= W.dt; cord.pull = mix(cord.pull, 78, .22 * W.dt); cord.v = 0; if (cord.tug <= 0) flip(); }
  else if (cord.held) { cord.pull = mix(cord.pull, cord.want || 0, .5); cord.v = 0; }
  else { cord.v += (-cord.pull * .06 - cord.v * .13) * W.dt; cord.pull += cord.v * W.dt; }
  cord.lean = mix(cord.lean, (cord.leanTo || 0) + sin(W.t * .55) * .012 + sin(W.t * 3.4) * .012 * near, .1); cord.dark = reduced.matches || paused ? cord.to : clamp(cord.dark + clamp(cord.to - cord.dark, -.014 * W.dt, .014 * W.dt));
  cord.ax = cord.x - sin(cord.lean) * (cord.end + 1100) * .12; knob.style.transform = `translate(${(cord.ax - 48).toFixed(1)}px,${(cord.end + cord.pull - 16).toFixed(1)}px)`;
}
function chain() { // let down from the airship in Experience
  if (W.y > 460) return; const s = cord.s, end = cord.end + cord.pull; g.save(); g.translate(cord.ax, -1100); g.rotate(cord.lean * .12); g.translate(0, 1100 + end); g.scale(s, s); g.strokeStyle = CREAM;
  for (let i = 1; i < 90; i++) { const y = -i * 14; if (y * s + end < W.y - 30) break; g.lineWidth = 1.7; g.globalAlpha = .75; g.beginPath(); g.ellipse(0, y, i % 2 ? 1.3 : 4, 8, 0, 0, TAU); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = CREAM; g.strokeStyle = CREAM; g.lineWidth = 3; disc(0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-3.5, 8); g.lineTo(3.5, 8); g.lineTo(5.5, 74); g.lineTo(-5.5, 74); g.fill(); g.beginPath(); g.roundRect(-24, 18, 48, 6, 3); g.fill();
  g.beginPath(); g.moveTo(-41, 42); g.quadraticCurveTo(-34, 84, 0, 90); g.quadraticCurveTo(34, 84, 41, 42); g.quadraticCurveTo(26, 72, 0, 74); g.quadraticCurveTo(-26, 72, -41, 42); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 44, 34); g.lineTo(d * 27, 52); g.lineTo(d * 47, 57); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = .9; g.globalAlpha = .65; for (let i = 0; i < 15; i++) line(1.2, 12 + i * 4.2, 4.6, 14 + i * 4.2); for (let i = 0; i < 12; i++) { const k = i / 12, px = 4 + k * 32, py = 88 - k * k * 36; line(px, py - 3, px + 3, py - 11 + k * 3); } g.restore();
}

/* ---------- things that move ---------- */
const bits = []; // tiny glass bubbles: the trail behind the mouse, and what a click sets free
const free = (x, y, r, vx, vy, k = 1) => { if (bits.length < 260) bits.push({ x, y, r, vx, vy, k, a: random() * 9 }); };
function drawBits() {
  const busy = items.some(i => i.over); if (W.dt && W.mouse && W.speed > 1.2 && !busy) { const n = min(3, W.speed / 9); for (let i = 0; i < n; i++) if (random() < .62) free(W.mx + (random() - .5) * 16, W.my + (random() - .5) * 16, 1.4 + random() ** 3 * 8, (random() - .5) * .8, -.15 - random() * .5); }
  for (let i = bits.length; i--;) { const b = bits[i]; b.vx *= .955 ** W.dt; b.vy = (b.vy - (.012 + b.r * .0016) * W.dt) * .975 ** W.dt; b.x += (b.vx + sin(W.t * 4 + b.a) * .22) * W.dt; b.y += b.vy * W.dt; b.k -= .0105 * W.dt; if (b.k <= 0) { bits.splice(i, 1); continue; } glass(b.x, b.y, b.r * min(1, (1 - b.k) * 9 + .3), min(1, b.k * 2) * mix(.25, 1, clear(b.x, b.y, b.r))); }
  if (W.mouse && !busy) glow(W.mx, W.my, 120, '#f6e3b4', .1 + min(.12, W.speed * .006));
}
function glass(x, y, r, a = 1) { g.globalAlpha = a; g.lineWidth = r > 9 ? 1.1 : .9; g.strokeStyle = '#e2efe8'; disc(x, y, r, '#cfe3da12'); g.stroke(); if (r > 2.5) { g.beginPath(); g.arc(x, y, r * .7, 3.5, 4.5); g.stroke(); } g.globalAlpha = 1; }
const fizz = Array.from({ length: 26 }, (_, i) => ({ x: rnd(i), y: rnd(i, 1), r: 3 + rnd(i, 2) ** 3 * 22, v: .4 + rnd(i, 3) * .6, a: i }));
function rising() { for (const b of fizz) { b.y -= b.v * W.dt * .7 / W.bed; if (b.y < 0) { b.y = 1; b.x = random(); } b.sx = b.x * W.w + sin(W.t * .7 + b.a) * 12; b.sy = b.y * W.bed; if (W.dt && W.mouse && hypot(b.sx - W.mx, b.sy - W.my) < b.r + 9) { for (let i = 0; i < 7; i++) { const a = random() * TAU; free(b.sx + cos(a) * b.r, b.sy + sin(a) * b.r, 1 + random() * b.r * .22, cos(a) * 2.2, sin(a) * 2.2, .5); } b.y = 1; b.x = random(); continue; } if (seen(b.sy, b.r)) glass(b.sx, b.sy, b.r, .75 * clear(b.sx, b.sy, b.r)); } }

const fish = Array.from({ length: 30 }, (_, i) => ({ x: 0, y: 0, vx: 1, vy: 0, i }));
let fright = 0;
function shoal() { // curious about the mouse, startled by a click
  const roam = [W.w * (.5 + .4 * sin(W.t * .11)), min(W.bed - 190 * W.u, W.y + W.h * (.55 + .25 * sin(W.t * .17)))], c = W.mouse && !W.phone ? [W.mx - 60, min(W.my + 56, W.bed - 130 * W.u)] : roam; fright = max(0, fright - .012 * W.dt);
  if (!fish.ready || abs(fish[0].y - W.y - W.h / 2) > W.h * 1.6) { fish.forEach(f => { f.x = -60 - rnd(f.i, 5) * 220; f.y = c[1] + (rnd(f.i, 6) - .5) * 160; f.vx = 2; }); fish.ready = true; }
  for (const f of fish) {
    const q = f.i * 2.4 + W.t * (.22 + rnd(f.i, 11) * .3), far = Math.sqrt(rnd(f.i, 12)), hx = c[0] + cos(q) * 150 * far, hy = c[1] + sin(q) * 62 * far, m = hypot(f.x - W.mx, f.y - W.my) || 1; let ax = clamp((hx - f.x) * .0011, -.13, .13), ay = clamp((hy - f.y) * .0013, -.12, .12);
    if (m < 46) { ax += (f.x - W.mx) / m * .28; ay += (f.y - W.my) / m * .28; } if (fright > .55) { ax += (f.x - W.mx) / m * .75; ay += (f.y - W.my) / m * .6; }
    f.vx = (f.vx + ax * W.dt) * .981 ** W.dt; f.vy = (f.vy + ay * W.dt) * .968 ** W.dt; f.x += f.vx * W.dt; f.y += f.vy * W.dt; if (!seen(f.y, 12)) continue;
    const s = .8 + rnd(f.i, 8) * .55, w = sin(W.t * 10 + f.i) * 2.2; g.save(); g.globalAlpha = .9 * mix(.12, 1, clear(f.x, f.y, 8)); g.translate(f.x, f.y); f.d = mix(f.d ?? 1, f.vx < 0 ? -1 : 1, .14); g.scale(abs(f.d) < .15 ? .15 : f.d, 1); g.rotate(clamp(atan2(f.vy, abs(f.vx) + .6), -.7, .7)); g.scale(s, s); g.fillStyle = CREAM; g.beginPath(); g.moveTo(11, 0); g.bezierCurveTo(6, -5.4, -2, -4.6, -8, -.6); g.lineTo(-14, -4.4 + w); g.lineTo(-12.4, w * .6); g.lineTo(-14, 4.4 + w); g.lineTo(-8, .6); g.bezierCurveTo(-2, 4.6, 6, 5.4, 11, 0); g.fill();
    g.strokeStyle = '#16343a'; g.lineWidth = .75; for (let i = 0; i < 5; i++) { const x = 4 - i * 2.4; line(x, .4, x - 1.6, 3.5 - i * .35); } disc(7, -1, .95, '#16343a'); g.restore();
  }
}
const jellies = [{ x: .955, y: .4, s: 1, a: 1 }, { x: .5, y: .66, s: .72, a: 3 }, { x: .93, y: .71, s: .85, a: 5 }], born = [];
function jelly(x, y, s, seed, a, light, j) { // drawn like the engravings: ribs, hatching and trailing threads
  if (!seen(y, 150 * s)) return; const k = sin(W.t * 1.5 + seed) - (j.puff || 0) * 2.2, near = max(light, cord.dark, clamp(1 - hypot(W.mx - x, W.my - y) / 230)); a *= mix(.12, 1, clear(x, y + 40 * s, 38 * s)); glow(x, y - 8 * s, 120 * s, '#f6d79a', a * (.1 + near * .4));
  g.save(); g.translate(x, y); g.rotate(sin(W.t * .5 + seed) * .12 + clamp((j.vx || 0) * .11, -.9, .9)); g.scale(s * (1 + k * .08), s * (1 - k * .1)); g.strokeStyle = CREAM; g.globalAlpha = a * (.75 + near * .25); g.lineWidth = 1.2; g.fillStyle = '#12323966';
  g.beginPath(); g.moveTo(-36, 0); g.bezierCurveTo(-40, -58, 40, -58, 36, 0); for (let i = 0; i < 8; i++) g.quadraticCurveTo(31.5 - i * 9, 8, 27 - i * 9, 0); g.fill(); g.stroke();
  g.lineWidth = .7; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(i * .9, -43); g.bezierCurveTo(i * 3.4, -38, i * 4.1, -18, i * 3.9, i > 1 ? 2 : -14 + abs(i)); g.stroke(); } g.beginPath(); g.ellipse(0, -3, 33, 5, 0, 0, PI); g.stroke();
  for (let i = -5; i < 6; i++) { g.lineWidth = i % 2 ? .7 : 1.2; g.beginPath(); g.moveTo(i * 5.6, 4); const n = 9 + (i * i * 3) % 5; for (let j = 1; j < n; j++) g.lineTo(i * 5.6 + sin(W.t * 1.7 + j * .55 + i * .6 + seed) * j * 1.1, 4 + j * 8.5); g.stroke(); } g.restore();
}
function shy(j, x, y, s) { // darts away from the mouse, then drifts home
  j.ox ??= 0; j.oy ??= 0; j.vx ??= 0; j.vy ??= 0; j.puff = max(0, (j.puff || 0) - .035 * W.dt); const dx = x + j.ox - W.mx, dy = y + j.oy + 14 * s - W.my, d = hypot(dx, dy) || 1;
  if (W.mouse && d < 165 && j.puff < .35 && W.dt) { const kick = 6.5 + (1 - d / 165) * 5; j.vx += dx / d * kick; j.vy += dy / d * kick - 1.2; j.puff = 1; for (let i = 0; i < 9; i++) free(x + j.ox + (random() - .5) * 30, y + j.oy + 20 * s, 1.5 + random() * 4.5, -dx / d * (1 + random() * 2.4), -dy / d * (1 + random() * 2.4), .7); }
  j.vx = (j.vx - j.ox * .0011 * W.dt) * .958 ** W.dt; j.vy = (j.vy - j.oy * .0011 * W.dt) * .958 ** W.dt; j.ox += j.vx * W.dt; j.oy += j.vy * W.dt; const at = clamp(x + j.ox, 30, W.w - 30); if (at !== x + j.ox) { j.ox = at - x; j.vx *= -.4; } return [at, y + j.oy];
}
function jellyfish() {
  for (const j of jellies) if (!W.phone || j.s === 1) { const s = j.s * W.u, [x, y] = shy(j, W.w * j.x + sin(W.t * .2 + j.a) * 14, W.tall * j.y + sin(W.t * .27 + j.a) * 34, s); jelly(x, y, s, j.a, .8, 0, j); }
  for (let i = born.length; i--;) { const j = born[i]; j.k -= .0032 * W.dt; if (j.k <= 0) { born.splice(i, 1); continue; } const age = 1 - j.k; j.y -= (.75 + .6 * max(0, sin(W.t * 1.5 + j.a))) * W.dt; const s = .62 * min(1, age * 14) * j.s, [x, y] = age > .12 ? shy(j, j.x + sin(W.t * .8 + j.a) * 16, j.y, s) : [j.x + sin(W.t * .8 + j.a) * 16, j.y]; jelly(x, y, s, j.a, min(1, j.k * 3), 1, j); }
}

/* ---------- into Research: the camera pushes in on the lighthouse, and the same lighthouse is waiting there ---------- */
const ride = { p: 0, k: 1, x: 0, y: 0, cx: 0, cy: 0, spin: .05 };
const HEAD = [1267, 175, 205]; // the shell in site.js's picture: its middle and width
function board() {
  const start = W.top + W.tall - innerHeight, end = stops[3].top - innerHeight / 2; let p = clamp((sy - start) / (end - start)); if (reduced.matches) p = p < .5 ? 0 : 1;
  const sx = W.w * (W.phone ? .8 : .855), sw = W.phone ? 128 : 270 * W.u, [, , zoom, ax, ay] = stops[3].view[0], big = HEAD[2] * zoom * base, q = ease(p); W.bed = W.tall - 60 * W.u;
  Object.assign(ride, { p, sx, sw, big, cx: sx, cy: dune(sx, 1) - sw * .43, k: Math.exp(mix(0, Math.log(big / sw), q)), spin: mix(.05, -.157, q), top: min(scrollY, start) - W.top });
  ride.x = mix(sx, ax * W.w, ease(p * 1.08)); ride.y = mix(ride.cy - (start - W.top), ay * innerHeight, q); W.R = W.w * (p ? 1.45 : 1) + 20;
}
const scenery = f => { const y = W.y; W.y = ride.top; g.setTransform(W.dpr, 0, 0, W.dpr, 0, 0); if (ride.p) { g.translate(ride.x, ride.y); g.scale(ride.k, ride.k); g.translate(-ride.cx, -ride.cy); } else g.translate(0, -W.y); f(); W.y = y; g.setTransform(W.dpr, 0, 0, W.dpr, 0, -W.y * W.dpr); };
// while riding, site.js's own camera is held on its lighthouse so that the two line up exactly
const oldLocate = locate, oldDraw = draw;
locate = y => { const here = oldLocate(y); if (W.tall && ready) { board(); if (ride.p > .12 && ride.p < 1) here.view = [HEAD[0], HEAD[1], ride.sw * ride.k / (HEAD[2] * base), ride.x / vw, ride.y / vh]; } return here; };
// the lamp stays lit through Research
const lit = document.createElement('div'); lit.id = 'lamp'; lit.append(document.createElement('i')); document.querySelector('#cam').append(lit);
draw = () => { oldDraw(); if (ready) { const { i, gap } = locate(sy); lit.style.opacity = i === 2 ? ease((ride.p - .5) / .42) : i === 3 ? 1 - ease(gap * 3) : 0; lit.style.visibility = i === 2 || i === 3 ? 'visible' : 'hidden'; } if (ready && ride.p > 0 && running) paint(); };

/* ---------- the end of the room: the home page's picture, under the sea ---------- */
const rail = { x: 0, rush: 0 };
const whale = { x: 0, y: 0, w: 0, boost: 0, go: 0 };
const dune = (x, l) => W.bed + (l * 30 - 26 - sin(x / W.w * PI * 1.5 + l * 1.3) * 26 - sin(x / W.w * 9 + l * 2) * 7) * W.u;
const beam = () => { const m = new DOMMatrix(getComputedStyle(lit.firstChild).transform); return atan2(m.b, m.a); };
function lamp() {
  const u = W.u, { cx, cy, sw, spin, p } = ride; if (!seen(W.bed - sw, 600 * u)) return; const lx = cx + (.0347 * cos(spin) + .407 * sin(spin)) * sw, ly = cy + (.0347 * sin(spin) - .407 * cos(spin)) * sw;
  let aim = W.mouse && abs(W.my - W.bed) < W.h ? atan2(W.my - ly, W.mx - lx) : PI + .16 + sin(W.t * .35) * .3; if (aim < 0) aim += TAU; if (p) aim = mix(aim < PI / 2 ? PI + .16 : aim, TAU + beam(), ease(p / .55)); // on the way it swings over the top, towards Research
  const far = (560 + 500 * ease(p * 2)) * u, w = far * .095; g.save(); g.translate(lx, ly); g.rotate(aim); const q = g.createLinearGradient(0, 0, far, 0); q.addColorStop(0, '#fff0bd99'); q.addColorStop(1, '#fff0bd00'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -2); g.lineTo(far, -w); g.lineTo(far, w); g.lineTo(0, 2); g.fill(); g.restore(); glow(lx, ly, (46 + 26 * ease(p * 2)) * u, '#fff0bd', .95);
}
function finale() {
  if (!seen(W.bed - W.w * .2, W.w * .6)) return; const u = W.u, r = W.phone ? W.w * .36 : W.w * .185, cx = W.w * .47, cy = W.bed - r * .82;
  glow(cx, cy, r * 1.9, '#ed4928', .2); disc(cx, cy, r, RUST);
  // the water cuts the lower half of the sun into strips
  g.save(); disc(cx, cy, r + 1); g.clip(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 11; i++) { const y = cy + r * (-.1 + i * .1), h = (1 + i * .75) * u; g.beginPath(); for (let x = cx - r - 20; x <= cx + r + 20; x += 14) g.lineTo(x, y + sin(x * .021 + W.t * 1.1 + i) * 2.6 * u); for (let x = cx + r + 20; x >= cx - r - 20; x -= 14) g.lineTo(x, y + h + sin(x * .021 + W.t * 1.1 + i + .4) * 2.6 * u); g.fill(); } g.restore();
  whale.boost *= .985 ** W.dt; whale.w = W.phone ? W.w * 1.02 : W.w * .54; const px = W.mouse ? clamp((W.mx - W.w / 2) / W.w, -.5, .5) * 46 : 0; whale.go = mix(whale.go, px + whale.boost * 70, .03); whale.x = W.w * .5 + sin(W.t * .16) * W.w * .05 + whale.go; whale.y = W.bed - r * 1.38 + sin(W.t * .45) * 11 - whale.go * .25; put('whale', whale.x, whale.y, whale.w, .02 + sin(W.t * .45 + 1) * .025, 1, 1 + sin(W.t * .8) * .01);
  // rails, and the train passing in front of the sun
  const s = 1.02 * u, ry = x => dune(x, 0) - 2, tx = rail.x % (W.w + 760 * s) - 40, mid = tx - 150 * s; hills(0); g.strokeStyle = CREAM; g.globalAlpha = .4; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W.R; x += 20) g.lineTo(x, ry(x)); g.stroke(); g.globalAlpha = 1;
  rail.at = [tx - 150 * s, ry(tx) - 14 * s, 175 * s]; g.save(); g.translate(tx, ry(tx)); g.rotate(atan2(ry(tx) - ry(mid), tx - mid)); train(0, 0, s, 1, '#081216', '#ffd27a', 6, '#cfe3da'); g.restore();
  const { sx, sw } = ride, sp = sprite('shell', ride.p ? ride.big : sw); g.save(); g.translate(ride.cx, ride.cy); g.rotate(ride.spin); g.drawImage(sp, -sw / 2, -sw / 2, sw, sw); g.restore(); lamp();
  hills(1); kelp(sx, sw); crab(); hills(2);
}
function hills(l) { // dunes, shaded with engraved lines that run into the dark
  g.fillStyle = ['#0f2a30', '#0b2026', '#08171c'][l]; const end = W.tall + 420, q = g.createLinearGradient(0, W.bed, 0, end); q.addColorStop(0, g.fillStyle); q.addColorStop(.35, '#08171c'); q.addColorStop(1, '#08171c00'); g.fillStyle = l === 2 ? q : g.fillStyle; g.beginPath(); g.moveTo(-5, l === 2 ? end : dune(0, l + 1) + 40); for (let x = -20; x <= W.R; x += 20) g.lineTo(x, dune(x, l)); g.lineTo(W.R, l === 2 ? end : dune(W.w, l + 1) + 40); g.fill();
  g.strokeStyle = CREAM; for (let k = 0; k < (l === 2 ? 14 : 7); k++) { g.globalAlpha = .34 * (1 - k / (l === 2 ? 14 : 8)); g.lineWidth = k ? .75 : 1.2; g.beginPath(); for (let x = -20; x <= W.R; x += 14) g.lineTo(x, dune(x, l) + k * (3.6 + k * .42) * W.u + sin(x * .03 + k * 1.4) * k * .32); g.stroke(); }
  g.lineWidth = .8; g.globalAlpha = .28; for (let i = 0; i < (W.phone ? 50 : 150); i++) { const x = rnd(i, 90 + l) * W.w, y = dune(x, l) + (4 + rnd(i, 95 + l) * 20) * W.u; line(x, y, x + 7 + rnd(i, 97) * 9, y + 3.6); } g.globalAlpha = 1;
}
function kelp(sx, sw) {
  const n = W.phone ? 7 : 20; for (let i = 0; i < n; i++) { const side = i % 5 < 3, x = (side ? rnd(i, 30) * .2 + .015 : .68 + rnd(i, 30) * .31) * W.w; if (abs(x - sx) < sw * .52) continue; const m = 8 + floor(rnd(i, 31) * (side ? 13 : 7)), push = clamp(1 - hypot(W.mx - x, W.my - W.bed + 80) / 200) * (x > W.mx ? 1 : -1), s = W.u, base = dune(x, 1) + 6, at = j => [x + (sin(W.t * .9 + j * .36 + i) * j * 1.5 + push * j * j * .55) * s, base - j * 12 * s];
    g.strokeStyle = CREAM; g.globalAlpha = .8; g.lineWidth = 1.3; g.beginPath(); for (let j = 0; j < m; j++) g.lineTo(...at(j)); g.stroke(); for (let j = 1; j < m; j++) { const [a, b] = at(j), d = j % 2 ? 1 : -1, l = (17 - j * .55) * s; g.save(); g.translate(a, b); g.rotate(-.75 * d + sin(W.t * 1.2 + j + i) * .16); g.fillStyle = '#123138'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * l * .5, -l * .42, d * l, 0); g.quadraticCurveTo(d * l * .5, l * .3, 0, 0); g.fill(); g.stroke(); g.lineWidth = .55; for (let h = 1; h < 5; h++) line(d * l * h * .19, 0, d * l * (h * .19 + .08), l * .11); g.restore(); } } g.globalAlpha = 1;
}
const pal = { x: W.phone ? .4 : .3, v: 0 };
function crab() {
  const x = pal.x * W.w, y = dune(x, 1) + 4, near = W.mx - x; if (hypot(near, W.my - y) < 170) pal.v += (near > 0 ? -1 : 1) * .5 * W.dt; else pal.v += sin(W.t * .4) * .02 * W.dt; pal.v = clamp(pal.v * .93 ** W.dt, -5, 5); pal.x = clamp(pal.x + pal.v * W.dt / W.w, W.phone ? .3 : .05, W.phone ? .55 : .72); const step = min(3, abs(pal.v) + .3);
  g.save(); g.translate(x, y - 8 - abs(sin(W.t * 9)) * min(3, abs(pal.v))); g.scale(W.u * 1.05, W.u * 1.05); g.strokeStyle = CREAM; g.lineJoin = g.lineCap = 'round'; for (const s of [-1, 1]) { g.lineWidth = 1.7; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(s * 13, 1); g.lineTo(s * (22 + i * 3), -7 + i * 3.4); g.lineTo(s * (27 + i * 2.6), 7 + sin(W.t * 14 + i * 2) * step); g.stroke(); } g.beginPath(); g.moveTo(s * 13, -5); g.lineTo(s * 24, -13); g.lineTo(s * 22, -19); g.stroke(); g.fillStyle = RUST; g.lineWidth = 1.1; g.beginPath(); g.ellipse(s * 20, -25, 5.5, 8, s * -.4, 0, TAU); g.fill(); g.stroke(); line(s * 18, -33, s * 20, -25); line(s * 5, -9, s * 5.5, -15); disc(s * 5.5, -16.5, 1.9, CREAM); }
  g.fillStyle = RUST; g.beginPath(); g.moveTo(-18, -3); g.bezierCurveTo(-14, -15, 14, -15, 18, -3); g.bezierCurveTo(12, 10, -12, 10, -18, -3); g.fill(); g.stroke(); g.strokeStyle = INK; g.lineWidth = .8; g.globalAlpha = .75; for (let i = 0; i < 9; i++) line(-2 + i * 2, -1 + abs(i - 4) * -.3, -4 + i * 2, 5 - i * .35); g.restore();
}

/* ---------- lights off: the mouse becomes a torch, and somebody comes to look ---------- */
function night() {
  if (!cord.dark) return; const k = cord.dark, reach = ease(k) * hypot(W.w, W.h) * 1.25; g.save(); disc(cord.x, max(cord.end + 60, W.y - 200), reach); g.clip();
  const a = .86, x = W.mouse ? W.mx : W.w * .5, y = W.mouse ? W.my : W.y + W.h * .45, R = W.phone ? W.w * .75 : 330, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(1,5,9,${a * .08})`); q.addColorStop(.35, `rgba(1,5,9,${a * .3})`); q.addColorStop(1, `rgba(1,5,9,${a})`); g.fillStyle = q; g.fillRect(0, W.y - 5, W.w, W.h + 10); g.restore();
  glow(x, y, R * .8, '#ffe2a0', .13 * k);
}
const angler = { x: -200, y: 0, vx: 0, vy: 0, f: 1 };
function lurker() { // only comes out when it is dark, drawn to your light
  const k = ease(cord.dark * 1.6 - .6); if (!k) { angler.x = -240; angler.y = W.y + W.h * .7; return; } const u = W.phone ? .62 : W.u, tx = W.mouse ? W.mx + (angler.x < W.mx ? -190 : 190) * u : W.w * (.5 + .42 * sin(W.t * .16)), ty = W.mouse ? W.my + 74 * u : W.y + W.h * .72, d = hypot(tx - angler.x, ty - angler.y) || 1, v = min(2.6, d * .012); if (abs(angler.y - W.y - W.h / 2) > W.h * 1.3) angler.y = W.y + W.h + 120;
  angler.vx = mix(angler.vx, (tx - angler.x) / d * v, .03); angler.vy = mix(angler.vy, (ty - angler.y) / d * v, .03); angler.x += angler.vx * W.dt; angler.y += (angler.vy + sin(W.t * 1.2) * .25) * W.dt; const face = W.mouse ? (W.mx > angler.x ? 1 : -1) : angler.vx < 0 ? -1 : 1; angler.f = mix(angler.f, face, .07); const f = abs(angler.f) < .12 ? .12 : angler.f, chomp = 5 + 4 * sin(W.t * 1.6), lx = 92, ly = -52 + sin(W.t * 2) * 5, fade = k * mix(.25, 1, clear(angler.x, angler.y, 60));
  g.save(); g.globalAlpha = fade; g.translate(angler.x, angler.y); g.scale(f * u, u); g.rotate(clamp(angler.vy * .08, -.3, .3)); glow(lx, ly, 120, '#ffe9ad', .5); g.strokeStyle = CREAM; g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#0a1a20'; g.lineWidth = 1.6;
  const w = sin(W.t * 5) * 8; g.beginPath(); g.moveTo(-58, -4); g.lineTo(-96, -28 + w); g.quadraticCurveTo(-84, 0, -94, 26 + w); g.lineTo(-58, 8); g.fill(); g.stroke(); for (let i = -2; i < 3; i++) line(-62, 2 + i * 2, -89, i * 9 + w);
  g.beginPath(); g.moveTo(58, -8); g.bezierCurveTo(40, -58, -34, -56, -62, -4); g.bezierCurveTo(-42, 46, 24, 56, 56, 22 + chomp); g.quadraticCurveTo(34, 14 + chomp, 22, 4); g.quadraticCurveTo(40, -4, 58, -8); g.fill(); g.stroke();
  g.lineWidth = .75; for (let i = 0; i < 15; i++) { const x = -52 + i * 5.4; g.beginPath(); g.moveTo(x, -10 - sin((i + 1) / 16 * PI) * 26); g.quadraticCurveTo(x + 7, -4, x + 2, 6 + sin((i + 1) / 16 * PI) * 30); g.globalAlpha = fade * .5; g.stroke(); } g.globalAlpha = fade;
  g.fillStyle = CREAM; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(28 + i * 6.4, 1 - i * 1.7); g.lineTo(31 + i * 6.4, 10 - i * 1.5); g.lineTo(34 + i * 6.2, -1 - i * 1.6); g.fill(); g.beginPath(); g.moveTo(29 + i * 5.6, 11 + i * 2.2 + chomp * .7); g.lineTo(32 + i * 5.6, 2 + i * 2 + chomp * .7); g.lineTo(34 + i * 5.6, 13 + i * 2 + chomp * .8); g.fill(); }
  disc(22, -20, 9.5, CREAM); disc(24.5, -19, 4.4, INK); disc(26, -21, 1.4, '#fff'); g.lineWidth = 1.2; disc(22, -20, 9.5); g.stroke(); g.fillStyle = '#0a1a20'; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(-36, 14 + w * .5, -34, 32 + w * .6); g.quadraticCurveTo(-18, 30, -8, 20); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-34, -40); g.lineTo(-28, -58); g.lineTo(-18, -47); g.lineTo(-10, -62); g.lineTo(-2, -48); g.stroke();
  g.lineWidth = 1.7; g.beginPath(); g.moveTo(12, -44); g.bezierCurveTo(22, -92, 74, -100, lx, ly); g.stroke(); glow(lx, ly, 26, '#fff3c9', 1); disc(lx, ly, 6, '#fff8e0'); g.restore(); g.globalAlpha = 1;
}

/* ---------- the bubbles ---------- */
// the project's picture, filling the circle whatever its shape
function fill(it, k = 1) { const c = sprite(it.pic, it.r * 2.36), q = 200 * k / min(c.width, c.height); g.drawImage(c, -c.width * q / 2, -c.height * q / 2, c.width * q, c.height * q); }
function plain(it) { g.save(); g.translate(it.lx * -7, it.ly * -7); fill(it, 1.16); g.restore(); }
function bubble(it) {
  const x = it.x + it.dx, y = it.y + it.dy, r = it.r * it.s; if (!seen(y, r + 60)) return; const k = it.k = ease(it.hot * 1.4), pop = clamp((it.s - 1) / .18), sq = clamp(it.vy * .02, -.04, .04) + sin(W.t * 1.3 + it.a) * .006 + it.vs * .9, a = mix(1, .72, it.dim) * (it.off ? .12 : 1);
  g.globalAlpha = 1; glow(x, y, r * 1.5, '#8fc4bc', (.1 + pop * .2) * a); if (cord.dark) glow(x, y, r * (1.75 + .06 * sin(W.t * 1.4 + it.a)), hex(it.color, '#ffe2a0', .45), .62 * cord.dark * a);
  g.save(); g.translate(x, y); g.scale((1 - sq) * r / 100, (1 + sq) * r / 100); g.globalAlpha = a;
  g.save(); disc(0, 0, 100); g.clip(); fill(it);
  if (k > 0) { g.save(); disc(0, 0, 112 * k); g.clip(); it.k = k * a; g.globalAlpha = it.k; (scene[it.name] || plain)(it); g.restore(); }
  const s = g.createRadialGradient(-14, -18, 50, 0, 0, 100); s.addColorStop(0, '#04101500'); s.addColorStop(.8, '#04101538'); s.addColorStop(.94, '#04101566'); s.addColorStop(1, '#a9c7bf80'); disc(0, 0, 100, s); g.restore();
  // glass: a window's reflection and a thin bright edge
  g.save(); disc(0, 0, 98); g.clip(); g.fillStyle = '#ffffff'; g.globalAlpha = a * .5; g.beginPath(); g.arc(0, 0, 91, 3.62, 4.42); g.arc(0, 0, 78, 4.38, 3.68, true); g.fill(); g.globalAlpha = a * .38; g.beginPath(); g.arc(0, 0, 91, 4.5, 4.66); g.arc(0, 0, 79, 4.64, 4.52, true); g.fill(); g.globalAlpha = a * .2; g.beginPath(); g.arc(0, 0, 92, .55, 1.25); g.arc(0, 0, 86, 1.2, .6, true); g.fill(); g.restore();
  g.globalAlpha = a; g.strokeStyle = CREAM; g.lineWidth = 130 / r; disc(0, 0, 99.4); g.stroke(); if (pop > .02) { g.globalAlpha = a * pop * .8; g.strokeStyle = OCHRE; g.lineWidth = 260 / r; disc(0, 0, 104.5); g.stroke(); } g.restore(); g.globalAlpha = 1;
}
function clickyOut() { // Clicky's arrow leaves its bubble and circles its own name
  const it = by.Clicky; if (!it || it.off) return; const k = ease((it.since - .9) / .8) * ease(it.hot * 2); if (!k) return; const h = { ...it.head, x: it.head.x + (it.slide || 0) }, x = mix(it.x + it.dx, h.x + h.w + 34, k), y = mix(it.y + it.dy, h.y + h.h * .5, k) - sin(k * PI) * 60, c = clamp((it.since - 1.6) / .7) * ease(it.hot * 2);
  if (c) { g.strokeStyle = RUST; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 44 * c; i++) { const a = -.4 + i / 44 * (TAU + .35), s = 1 + i * .0016; g.lineTo(h.x + h.w / 2 + cos(a) * (h.w / 2 + 14) * s, h.y + h.h / 2 + 2 + sin(a) * (h.h / 2 + 3) * s); } g.stroke(); }
  arrow(x, y + sin(W.t * 4) * 2, mix(it.r * .68, 21, k), mix(0, PI + .1, k) + .15, -.6, 0);
}

// a bubble answers only when the mouse rests on the bubble itself, and lets go a little later than it took hold
function attend() {
  for (const it of items) {
    const d = W.mouse && !W.elsewhere && !cord.held ? hypot(W.mx - it.x - it.dx, W.my - it.y - it.dy) : 1e9, on = !it.off && d < it.r * (it.over ? 1.19 : 1), calm = W.speed < 16;
    it.wait = on === it.over ? 0 : (it.wait || 0) + (on && !calm ? .2 : 1) * max(W.dt, .01) ; const now = it.key || (it.wait > (on ? 4 : 6) || (reduced.matches || paused) && on !== it.over ? on : it.over);
    if (now && !it.over) it.squeeze = 6; if (now !== it.over) { it.over = now; it.wait = 0; it.el.classList.toggle('lit', now); }
  }
}
function burst(x, y, big) {
  waves.push({ x, y, r: 6, k: 1, f: big ? 1.5 : 1 }); fright = 1; for (let i = 0; i < (big ? 60 : 34); i++) { const a = random() * TAU, v = 1.5 + random() * (big ? 8 : 5.5); free(x, y, 1.5 + random() ** 3 * 12, cos(a) * v, sin(a) * v, .75 + random() * .5); }
  for (const it of items) { const dx = it.x - x, dy = it.y - y, d = hypot(dx, dy) || 1, p = 5.5 * Math.exp(-d / 420); it.vx += dx / d * p; it.vy += dy / d * p; }
}
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const y = e.clientY + scrollY - W.top; if (W.mouse) W.speed = mix(W.speed, hypot(e.clientX - W.mx, y - W.my), .5); W.mx = e.clientX; W.my = y; W.sy = e.clientY; W.mouse = true; W.elsewhere = Boolean(e.target.closest?.('header,dialog')); go(); });
document.documentElement.addEventListener('pointerleave', () => { W.mouse = false; W.mx = W.my = -9999; });
addEventListener('click', e => {
  if (!running || shown < .5 || dialog.open || paused || reduced.matches || e.target.closest?.('a,button,header,dialog,input,textarea')) return; const x = e.clientX, y = e.clientY + scrollY - W.top;
  if (abs(x - whale.x) < whale.w * .4 && abs(y - whale.y) < whale.w * .17) { whale.boost = 1; burst(whale.x + whale.w * .34, whale.y - whale.w * .22, true); return; }
  burst(x, y); if (born.length < 6) born.push({ x, y, k: 1, a: random() * 9, s: .8 + random() * .5 });
});


const visible = () => { board(); if (ride.p > .12) return 1 - ease((ride.p - .5) / .42); const t = deep.getBoundingClientRect().top; return ease((W.h * .55 - t) / (W.h * .6)); };
function frame(now) {
  shown = visible(); cv.style.opacity = shown; if (!shown || dialog.open || document.hidden) { last = 0; running = !dialog.open && !document.hidden && now < until ? requestAnimationFrame(frame) : 0; return; }
  const quiet = paused || reduced.matches; W.dt = quiet ? 0 : last ? min(3, (now - last) / 16.67) : 1; last = now; W.t += W.dt / 60; W.top = room.getBoundingClientRect().top + scrollY; const y = scrollY - W.top, stir = clamp(y - W.y, -40, 40); W.y = y; W.speed *= .88; if (W.mouse) W.my = W.sy + y;
  wake.x = mix(wake.x, W.mx, .3); wake.y = mix(wake.y, W.my, .3); if (hypot(wake.x - W.mx, wake.y - W.my) > 500) { wake.x = W.mx; wake.y = W.my; } wake.r = mix(wake.r, W.mouse ? 15 + min(26, W.speed * 1.6) : 0, .12);
  rope(); if (rail.at) { const [x, y, w] = rail.at; if (W.mouse && ride.p < .03 && abs(W.mx - x) < w && abs(W.my - y) < 34) rail.rush = 1; } rail.rush = max(0, rail.rush - .006 * W.dt); rail.x += (78 + 330 * ease(rail.rush)) * W.dt / 60;
  attend(); const any = items.some(i => i.over), near = W.phone ? items.reduce((a, b) => abs(b.y - W.y - W.h * .45) < abs(a.y - W.y - W.h * .45) ? b : a) : null;
  for (const it of items) {
    const on = it.over || (W.phone && !any && it === near); it.hot = quiet ? 0 : clamp(it.hot + (on ? .035 : -.03) * W.dt); it.since = it.hot ? it.since + W.dt / 60 : 0;
    const mine = it.over && W.mouse; it.lx = mix(it.lx, mine ? clamp((W.mx - it.x - it.dx) / it.r, -1, 1) : sin(W.t * .9 + it.a) * .75, .14); it.ly = mix(it.ly, mine ? clamp((W.my - it.y - it.dy) / it.r, -1, 1) : sin(W.t * .63 + it.a * 2) * .5, .14);
    const amp = min(15, 6 + it.r * .055), pace = .75 - it.r / 700, ax = it.over || quiet ? 0 : sin(W.t * pace + it.a) * amp * .5, ay = it.over || quiet ? 0 : sin(W.t * pace * .73 + it.a * 1.7) * amp; it.vx += ((ax - it.dx) * .012 - it.vx * .09) * W.dt; it.vy += ((ay - it.dy) * .012 - it.vy * .09 - stir * .012) * W.dt; it.dx += it.vx * W.dt; it.dy += it.vy * W.dt;
    // pointed at: squeeze in first, then jump out big
    const was = it.squeeze; it.squeeze = max(0, it.squeeze - W.dt); if (was && !it.squeeze && it.over) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; free(it.x + it.dx + cos(a) * it.r * 1.1, it.y + it.dy + sin(a) * it.r * 1.1, 1.5 + random() * 5, cos(a) * (1.4 + random() * 2), sin(a) * (1.4 + random() * 2), .7); } waves.push({ x: it.x, y: it.y, r: it.r, k: .5, f: .8 }); }
    const to = it.squeeze ? .84 : it.over ? 1.17 : any ? .98 : 1; if (quiet) { it.s = it.over ? 1.08 : 1; it.vs = 0; } else for (let i = 0; i < 2; i++) { it.vs += ((to - it.s) * (it.squeeze ? .09 : .045) - it.vs * .17) * W.dt / 2; it.s += it.vs * W.dt / 2; }
    it.dim = mix(it.dim, any && !it.over ? 1 : 0, .06); const slide = W.phone ? 0 : max(0, it.s - 1) * it.r * .62; if (abs(slide - (it.slide || 0)) > .05 || it.lit !== round(it.dim * 20)) { it.slide = slide; it.lit = round(it.dim * 20); it.label.style.transform = slide > .3 ? `translateX(${slide.toFixed(1)}px)` : ''; it.label.style.opacity = it.off ? '' : 1 - it.dim * .22; }
  }
  if (ride.p > 0 && siteMoving()) { running = requestAnimationFrame(frame); return; } // draw() paints then, in step with the camera
  paint(); running = requestAnimationFrame(frame);
}
function paint() {
  cv.style.opacity = shown = visible(); W.y = scrollY - W.top; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(W.dpr, 0, 0, W.dpr, 0, -W.y * W.dpr); g.globalAlpha = 1;
  scenery(() => { water(); finale(); }); if (ride.p) { g.globalCompositeOperation = 'destination-over'; g.globalAlpha = clamp(ride.p / .1); g.fillStyle = '#0c2028'; g.fillRect(0, W.y - 5, W.w, W.h + 10); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  night(); if (cord.dark) { scenery(() => { g.globalAlpha = cord.dark; lamp(); g.globalAlpha = 1; }); glow(cord.ax, cord.end + 50 * cord.s, 110 * cord.s, '#ffe2a0', .22 * cord.dark); } chain(); plankton(); rising(); jellyfish(); shoal(); lurker(); items.slice().sort((a, b) => a.over - b.over).forEach(bubble); clickyOut(); drawBits();
}
until = 0; // the picture behind the page takes a moment to arrive after a jump, so keep looking for a while
const go = () => { until = performance.now() + 2500; if (ready && !running) running = requestAnimationFrame(frame); };
addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { size(); go(); }); dialog.addEventListener('close', () => { go(); }); document.addEventListener('visibilitychange', go);
document.querySelector('.fl').addEventListener('click', () => setTimeout(() => { size(); go(); }));
Promise.all(Object.entries(FILES).map(([k, f]) => new Promise(ok => { const i = pics[k] = new Image(); i.onload = i.onerror = ok; i.src = f; }))).then(() => document.fonts.ready).then(() => { size(); new ResizeObserver(() => { size(); go(); }).observe(room); ready = true; document.documentElement.classList.add('pool'); go(); });
window.POOL = { W, ride, jellies, fizz, rail, cord, angler, items, waves, born, bits, whale, get running() { return running; }, get shown() { return shown; } };
})();
