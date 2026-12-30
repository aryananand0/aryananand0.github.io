/* One fixed picture sits behind the page. Scrolling moves a camera around it. */
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const EMAIL = 'a.aryansurya007@gmail.com';
const reduced = matchMedia('(prefers-reduced-motion:reduce)');

const make = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
};
const image = (src, alt = '', className = '') => {
  const el = make('img', className);
  el.src = src;
  el.alt = alt;
  return el;
};

/* ---------- Projects (edit projects.js to add one) ---------- */

const safe = url => /^(https?:|mailto:)/i.test(url) || !/^[a-z][a-z\d+.-]*:/i.test(url);
const projects = (window.PROJECTS || []).filter(p => p && p.title && p.summary);
const slug = p => (p.slug || p.title).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const codeLink = p => (p.links || []).find(l => /github\.com|gitlab\.com/i.test(l.href));
const kindOf = p => [p.video && 'Video', codeLink(p) && 'code'].filter(Boolean).join(' and ').replace(/^c/, 'C');
const youtube = url => (/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(url) || [])[1];
const dialog = $('#pd');

// what shows inside the circle: the project's image, its video, or part of the collage
function cover(p, i) {
  const poster = p.image?.src || p.poster || (youtube(p.video) && `https://i.ytimg.com/vi/${youtube(p.video)}/hqdefault.jpg`);
  if (poster && safe(poster)) return image(poster, '', poster.includes('i.ytimg.com') ? 'im yt' : 'im');
  if (p.video && safe(p.video)) {
    const v = make('video', 'im');
    Object.assign(v, { src: p.video, muted: true, loop: true, playsInline: true, autoplay: !reduced.matches, preload: 'metadata' });
    return v;
  }
  const art = make('span', i % 2 ? 'v b' : 'v');
  art.append(image(i % 2 ? 'art/ship.webp' : 'art/whale.webp'));
  return art;
}

function player(p) {
  const id = youtube(p.video);
  if (id) {
    const f = make('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}`;
    f.title = `${p.title} video`;
    f.allow = 'fullscreen; picture-in-picture';
    return f;
  }
  if (p.video && safe(p.video)) {
    const v = make('video');
    v.src = p.video;
    v.controls = true;
    v.playsInline = true;
    if (p.poster) v.poster = p.poster;
    v.onloadedmetadata = () => $('.fr').classList.toggle('tall', v.videoHeight > v.videoWidth);
    return v;
  }
  if (p.poster && safe(p.poster)) return image(p.poster, p.posterAlt);
  return p.image && safe(p.image.src) ? image(p.image.src, p.image.alt) : null;
}

const isDark = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return r * .3 + g * .59 + b * .11 < 130;
};

function openProject(p, port) {
  const r = port.getBoundingClientRect();
  dialog.style.setProperty('--px', r.x + r.width / 2 + 'px');
  dialog.style.setProperty('--py', r.y + r.height / 2 + 'px');
  dialog.style.setProperty('--r', r.width / 2 + 'px');
  dialog.style.setProperty('--tone', p.color || '#a9c7bf');
  dialog.style.setProperty('--on', isDark(p.color || '#a9c7bf') ? '#fffdf6' : '#1d1b18');
  dialog.style.setProperty('--len', Math.max(5, p.title.length));
  $('#dt').textContent = $('#bn').textContent = p.title;
  $('.sun').replaceChildren(cover(p, projects.indexOf(p)));
  $('.bar').classList.remove('on');
  const media = player(p);
  $('.fr').hidden = !media;
  $('.fr').classList.remove('tall');
  $('.fr').replaceChildren(...(media ? [media] : []));

  const parts = [];
  const text = [make('p', 'big', p.summary)];
  if (p.points?.length) {
    const ul = make('ul');
    ul.append(...p.points.map(t => make('li', '', t)));
    text.push(ul);
  }
  const facts = [['Year', p.year], ['Role', p.role], ['Built with', p.tools?.join(', ')]].filter(f => f[1]);
  $('#facts').replaceChildren(...facts.map(([k, v]) => {
    const d = make('div');
    d.append(make('dt', '', k), make('dd', '', v));
    return d;
  }));
  (p.details || []).forEach(d => {
    const part = make('section', d.image ? 'part pic' : 'part');
    const words = make('div');
    words.append(...d.text.map(t => make('p', '', t)));
    if (d.image) words.prepend(make('h3', '', d.title));
    else part.append(make('h3', '', d.title));
    part.append(words);
    if (d.image && safe(d.image.src)) {
      const img = image(d.image.src, d.image.alt);
      img.loading = 'lazy';
      Object.assign(img, { width: d.image.width, height: d.image.height });
      part.append(img);
    }
    parts.push(part);
  });
  $('#parts').replaceChildren(...parts);
  $('#dx').replaceChildren(...text);

  $('#bts').replaceChildren(...(p.links || []).filter(l => l.href && safe(l.href)).map(l => {
    const a = make('a', 'bt', l.label || 'Open');
    a.href = l.href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }));
  // the way on to the next project
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const nx = $('#nx');
  nx.hidden = next === p;
  const disc = make('span', 'port');
  disc.append(cover(next, projects.indexOf(next)));
  const words = make('span');
  words.append(make('small', '', 'Next project'), make('span', 'nn', next.title));
  nx.replaceChildren(disc, words);
  nx.onclick = () => {
    openProject(next, disc);
    $('#cl').focus();
  };
  history.replaceState(null, '', '#project-' + slug(p));
  if (dialog.open) {
    dialog.classList.remove('again');
    void dialog.offsetWidth; // restarts the opening animation
    dialog.classList.add('again');
  } else dialog.showModal();
  dialog.scrollTop = 0;
}

// where each bubble floats and how big it is, in hundredths of the page width; phone is its width there
const SPOTS = [
  { x: 0, y: 0, d: 29, w: 18, phone: 76 },
  { x: 54, y: 8, d: 16, w: 15.5, phone: 42 },
  { x: 11, y: 32, d: 20, w: 17, phone: 46 },
  { x: 57, y: 33, d: 12.5, w: 16, phone: 33 },
  { x: 1, y: 58, d: 14, w: 16, phone: 38 },
  { x: 41, y: 53, d: 18.5, w: 17, phone: 44 },
];
let poolHeight = 0;

projects.forEach((p, i) => {
  const b = make('button', 'p');
  b.id = 'project-' + slug(p);
  b.dataset.k = (p.video ? 'v' : '') + (codeLink(p) ? 'c' : '');
  const spot = SPOTS[i % SPOTS.length];
  const y = spot.y + Math.floor(i / SPOTS.length) * 78;
  b.classList.toggle('medium', p.size === 'medium');
  b.classList.toggle('flip', i % 2 === 0 && p.size !== 'medium');
  b.style.cssText = `--x:${spot.x};--y:${y};--d:${p.size === 'medium' ? 29 : Math.min(spot.d, 20)};--w:${spot.w};--pd:${spot.phone}`;
  poolHeight = Math.max(poolHeight, y + Math.max(spot.d, 20) + 3);
  const port = make('span', 'port');
  port.append(cover(p, i));
  const label = make('span', 'label');
  label.append(make('h3', '', p.title));
  label.append(make('span', 'sum', p.summary));
  label.append(make('small', '', kindOf(p)));
  b.append(port, label);
  b.onclick = () => openProject(p, port);
  $('.pl').append(b);
});
$('.pl').style.setProperty('--h', poolHeight);

/* ---------- Bubbles (sea.js draws them) ---------- */

let paused = false;
$('#st').onclick = e => {
  paused = !paused;
  e.target.textContent = paused ? 'Move bubbles' : 'Pause bubbles';
  document.documentElement.classList.toggle('paused', paused);
};

// small empty bubbles rising behind an opened project
$$('.fizz').forEach(f => {
  for (let i = 0; i < 16; i++) {
    const b = make('i');
    const r = n => (Math.sin(i * 127.1 + n * 311.7) * 43758.5 % 1 + 1) % 1; // same places every visit
    const at = (i + r(1)) / 16;
    // they keep to the edges, away from the reading
    const left = i % 2 ? 91 + at * 8 : at * 8;
    b.style.cssText = `left:${left.toFixed(1)}%;--s:${Math.round(8 + r(2) ** 3 * 60)}px;--t:${Math.round(18 + r(3) * 22)}s;--o:-${Math.round(r(4) * 40)}s;--sway:${Math.round(r(5) * 80 - 40)}px`;
    f.append(b);
  }
});

$('#cl').onclick = () => dialog.close();
dialog.onclose = () => {
  $('.fr').replaceChildren(); // stops the video
  history.replaceState(null, '', '#projects');
};
dialog.addEventListener('scroll', () => $('.bar').classList.toggle('on', dialog.scrollTop > $('#dt').offsetTop + $('#dt').offsetHeight), { passive: true });

if (!projects.length) {
  const sea = $('#projects');
  sea.classList.add('none');
  sea.previousElementSibling.classList.add('short');
  sea.nextElementSibling.classList.add('short');
  $('#nv a[href="#projects"]').remove();
}
if (projects.length < 3 || !(projects.some(p => p.video) && projects.some(codeLink))) $('.fl').classList.add('one');

$$('[data-f]').forEach(b => b.onclick = () => {
  $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.p').forEach(p => {
    const off = b.dataset.f !== 'all' && !p.dataset.k.includes(b.dataset.f);
    p.classList.toggle('off', off);
    p.disabled = off;
  });
});

/* ---------- Railway illustration ---------- */

const RAIL = [
  'The camera picks up everything around the track, including the grass, the gravel and an object sitting on the rails.',
  'The system finds the two rails in the image and uses them to keep the drone centered, which is how it can follow the track without GPS.',
  $('#rc').textContent,
];
function showRail(i) {
  $('#rc').textContent = RAIL[i];
  $('#rail').dataset.v = i;
  $$('.seg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === i));
}
showRail(2);
$$('.seg button').forEach(b => b.onclick = () => showRail(+b.dataset.v));

/* ---------- Skills: a note here underlines that skill ---------- */

const SKILLS = {
  'Power BI':'I used Power BI at AgFirst to build Project Tollgate, a dashboard that follows projects through six delivery stages.',
  'Clarity PPM':'At AgFirst, Clarity PPM was the source of the project data behind both the dashboard and the reporting web app.',
  'PyTorch':'I used PyTorch in the robotics lab to fine-tune the models that detect obstacles on railroad tracks.',
  'TensorFlow':'I used TensorFlow in the robotics lab to fine-tune the models that detect obstacles on railroad tracks.',
  'Dynatrace':'I used Dynatrace at LPL to plan how we would measure the launch of the mobile app.',
  'Jira':'I used Jira at LPL to manage work with two engineering teams, and it was one of the sources for the AI search tool I built.',
  'Confluence':'Confluence was one of the sources for the AI search tool I built at LPL.',
  'Prototyping':'At LPL I built an interactive prototype for mobile check deposit.',
  'Metrics':'At LPL I put together the list of metrics for the launch of the mobile app.',
  'Discovery':'At LPL I co-led discovery for mobile check deposit with engineering, design, compliance and operations.',
  'User stories':'At LPL I wrote user stories for two engineering teams.',
  'Agile':'At LPL I ran sprint planning, standups, refinement and reviews for two engineering teams.',
};
const note = $('.no');
$$('.wd').forEach(list => {
  const names = list.textContent.split(', ');
  list.textContent = '';
  names.forEach((name, i) => {
    const el = make(SKILLS[name] ? 'button' : 'span', SKILLS[name] ? 'u' : '', name);
    if (SKILLS[name]) {
      el.setAttribute('aria-pressed', false);
      el.onclick = () => {
        const wasOpen = el.getAttribute('aria-pressed') === 'true';
        $$('.wd button').forEach(b => b.setAttribute('aria-pressed', b === el && !wasOpen));
        note.hidden = wasOpen;
        note.textContent = wasOpen ? '' : SKILLS[name];
      };
    }
    list.append(el, i < names.length - 1 ? ', ' : '');
  });
});

/* ---------- Contact ---------- */

$('#lt').onsubmit = e => {
  e.preventDefault();
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your website')}&body=${encodeURIComponent($('#ms').value)}`;
};
$('#seal').onclick = async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
    $('#cs').textContent = 'Email copied';
  } catch {
    $('#cs').textContent = 'Select the address to copy it';
  }
};

/* ---------- Map: the same picture with every section labelled ---------- */

const map = $('#map');
const PLACES = [ // section, name, description, x, y in the picture
  ['start', 'Start', 'Introduction', 330, 560],
  ['experience', 'Experience', 'LPL and AgFirst', 572, 300],
  ['projects', 'Projects', 'What I’ve built', 720, 985],
  ['research', 'Research', 'Drones and railroads', 1240, 210],
  ['about', 'About me', 'Product and engineering', 1110, 372],
  ['education', 'Education', 'Degree, teaching, skills', 860, 215],
  ['contact', 'Contact', 'Email and links', 330, 165],
].filter(([id]) => id !== 'projects' || projects.length);

const mapLinks = PLACES.map(([id, name, text]) => {
  const a = make('a', '', name);
  a.href = '#' + id;
  a.append(make('small', '', text));
  a.onclick = () => map.close();
  $('#ml').append(a);
  return a;
});

const picture = $('#cam').cloneNode(true);
picture.removeAttribute('id');
$$('[id]', picture).forEach(el => {
  el.className = 'map-' + el.id;
  el.removeAttribute('id');
});
const letter = image('art/letter.webp');
letter.style.cssText = 'width:300px;left:180px;top:20px';
picture.append(letter);
$('#mp').append(picture);

function openMap() {
  const k = phone ? vw / 960 : Math.min(vw / 1440, vh / 1080);
  const x = phone ? vw / 2 - 950 * k : (vw - 1440 * k) / 2;
  const y = phone ? 30 : (vh - 1080 * k) / 2;
  picture.style.transform = `translate(${x}px,${y}px) scale(${k})`;
  mapLinks.forEach((a, i) => {
    a.style.left = phone ? '' : x + PLACES[i][3] * k + 'px';
    a.style.top = phone ? '' : y + PLACES[i][4] * k + 'px';
  });
  map.showModal();
}
$('#mb').onclick = openMap;
$('#mc').onclick = () => map.close();

/* ---------- Camera ---------- */

const EYE = { x: 1136, y: 347, size: 22 }; // the whale's eye in the picture
const sections = $$('main > section');
const headings = $$('main h1, main h2:not([style]), main h3');
const navLinks = $$('#nv a');
const clouds = $$('#cam .cu');
let vw, vh, phone, base, stops, frame;

// Each section has a camera position at its start and end:
// x, y, zoom, then where that point sits on screen (0 to 1).
function measure() {
  vw = document.documentElement.clientWidth;
  vh = innerHeight;
  phone = vw <= 960;
  base = phone ? vw / 960 : Math.max(vw / 1440, vh / 900);
  const iris = phone ? Math.max(vw * 2.15, vh * 1.04) : Math.max(vw * 1.32, vh * 2.05);
  const square = vw / vh < 1.45;
  const eye = [EYE.x, EYE.y, iris / (EYE.size * base), .5, .5];
  const views = phone ? [
    [[950, 400, 1, .5, .8], [950, 400, 1.05, .5, .74]],
    [[572, 178, 2.6, .5, .27], [402, -152, 2.6, .5, .27]],
    [[950, 2150, 1, .5, .5], [950, 3500, 1, .5, .5]],
    [[1267, 175, 2.8, .5, .28], [1267, 175, 3, .5, .26]],
    [eye, eye],
    [[910, 300, 1.5, .5, .4], [910, 300, 1.5, .5, .4]],
    [[950, 400, 1, .5, .56], [950, 400, 1, .5, .56]],
  ] : [
    [[720, 450, 1, .5, .5], [720, 450, 1.04, .5, .5]],
    [[572, 178, 3, .72, .46], [402, -152, 3, .7, .46]],
    [[720, 1400, 1, .5, .5], [720, 2300, 1, .5, .5]],
    [[1267, 175, 3, square ? .09 : .17, .46], [1267, 175, 3.2, square ? .07 : .15, .44]],
    [eye, eye],
    [[910, 290, 2, .62, .5], [910, 290, 2, .62, .5]],
    [[720, 450, 1, .5, .5], [720, 450, 1, .5, .5]],
  ];

  // with no projects yet, pass the whale at dusk instead of diving under the sea
  if (!projects.length) views[2] = phone ? [[950, 560, 1, .5, .5], [950, 560, 1, .5, .5]] : [[720, 560, 1, .5, .5], [720, 560, 1, .5, .5]];

  const root = document.documentElement.style;
  root.setProperty('--D', iris + 'px');
  root.setProperty('--k', vw / 1440);
  $$('.ref').forEach(el => {
    const [x, y, s] = ['--x', '--y', '--s'].map(n => +el.style.getPropertyValue(n) * iris);
    const w = Math.max(s, 44);
    const edge = vw / 2 - w / 2 - 8;
    el.style.width = el.style.height = w + 'px';
    el.style.marginLeft = (phone ? clamp(x, -edge, edge) : x) + 'px';
    el.style.marginTop = (phone ? y * 1.18 : y) + 'px';
  });
  stops = sections.map((s, i) => ({ top: s.offsetTop, bottom: s.offsetTop + s.offsetHeight, view: views[i] }));
}

const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const ease = x => (x = clamp(x)) * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;
const mixColor = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));

function mixView(a, b, t) {
  const zoom = Math.exp(mix(Math.log(a[2]), Math.log(b[2]), t));
  // on a big zoom, move sideways in step with it so the target stays in view
  const r = Math.abs(Math.log(b[2] / a[2])) > .4 ? (1 / a[2] - 1 / zoom) / (1 / a[2] - 1 / b[2]) : t;
  return [mix(a[0], b[0], r), mix(a[1], b[1], r), zoom, mix(a[3], b[3], t), mix(a[4], b[4], t)];
}

// i: section, gap: progress to the next section, inside: progress through this one
function locate(y) {
  const m = y + vh / 2;
  const i = Math.max(0, stops.findLastIndex(s => m >= s.top));
  const s = stops[i];
  if (m <= s.bottom || i === stops.length - 1) {
    const inside = clamp((m - s.top) / (s.bottom - s.top));
    return { i, gap: 0, inside, view: mixView(...s.view, inside) };
  }
  const gap = (m - s.bottom) / (stops[i + 1].top - s.bottom);
  return { i, gap, inside: 1, view: mixView(s.view[1], stops[i + 1].view[0], reduced.matches ? Math.round(gap) : ease(gap)) };
}

let sy = scrollY; // follows scrollY with a little lag
function draw() {
  const here = locate(sy);
  const [x, y, zoom, ax, ay] = here.view;
  const k = zoom * base;
  const h = here.i + here.gap; // 0 at the start, 6 at contact
  $('#cam').style.transform = `translate(${ax * vw}px,${ay * vh}px) scale(${k}) translate(${-x}px,${-y}px)`;

  // the airship drifts upward through Experience
  const inJobs = here.i === 1 && !here.gap;
  const lift = ease(h < 1 ? 0 : h >= 2 ? 1 : inJobs ? here.inside : 1);
  $('#ship').style.transform = `translate(${-170 * lift}px,${-330 * lift}px) rotate(${(inJobs ? Math.sin(here.inside * Math.PI) : 0) * -5}deg)`;

  // colors: sea green, ochre for Experience, night for Research, paper for Education
  const night = h < 2.3 ? 0 : h < 4 ? ease((h - 2.3) / .5) : 1 - ease((h - 4.35) / .5);
  const ochre = h < 1 ? ease((h - .3) / .6) : h < 2 ? (projects.length ? 1 : 1 - ease((h - 1.15) / .75)) : 0;
  const paper = ease((h - 4.5) / .5) * (1 - ease((h - 5.3) / .5));
  let sky = mixColor([169, 199, 191], [227, 180, 92], ochre);
  sky = mixColor(mixColor(sky, [247, 242, 233], paper), [22, 30, 40], night);
  const world = $('#world');
  world.style.backgroundColor = `rgb(${sky})`;
  $('#disc').style.backgroundColor = `rgb(${mixColor([237, 73, 40], [115, 0, 10], paper)})`;
  $('#disc img').style.opacity = night;
  $('#nt').style.opacity = night * .3;
  $('#stars').style.opacity = night * .8;

  // the detailed eye fades in over the drawing as the camera closes in
  const iris = EYE.size * k;
  $('#iris').style.opacity = ease((iris - 45) / 75);
  $('#iris').style.transform = `translate(${ax * vw + (EYE.x - x) * k}px,${ay * vh + (EYE.y - y) * k}px) scale(${iris / 760})`;
  $('#cam').style.visibility = iris > vh * 1.3 ? 'hidden' : '';
  $('#rg').style.rotate = (h * 900 - 3600) * .06 + (here.i === 4 ? here.inside * 70 : 0) + 'deg';

  // at Contact the whole picture shrinks to a stamp
  const stamp = ease(h >= 6 ? 1 : (h - 5.35) / .6);
  const size = mix(1, phone ? .62 : .42, stamp);
  const past = stamp ? Math.max(0, sy - stops[6].top) : 0;
  world.style.transform = stamp ? `translate(${(phone ? .33 : .53) * vw * stamp}px,${(phone ? .1 : .15) * vh * stamp - past}px) rotate(${3 * stamp}deg) scale(${size},${phone ? mix(1, .25, stamp) : size})` : '';
  world.style.outline = stamp ? `${stamp * 26}px dotted #fffdf6` : '';
  world.style.boxShadow = stamp ? `0 0 0 ${stamp * 22}px #fffdf6` : '';

  // keep clouds from crossing the text
  clouds.forEach(c => {
    c.style.opacity = phone ? ease((h - .3) / .5) : 1 - .88 * ochre * ease((vw * .52 - c.getBoundingClientRect().left) / (vw * .15));
  });

  const current = '#' + sections[Math.min(6, Math.floor(h + .5))].id;
  navLinks.forEach(a => a.hash === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  mapLinks.forEach(a => a.classList.toggle('here', a.hash === current));
  $('#home').classList.toggle('lo', h > (projects.length ? 1.5 : 2.4) && h < 4.6);
  // hide the logo while a heading passes under it
  $('#home').classList.toggle('un', headings.some(el => {
    const r = el.getBoundingClientRect();
    return r.height && r.top < 88 && r.bottom > 20 && r.left < vw * .06 + 84;
  }));
}

function tick() {
  sy += (scrollY - sy) * (reduced.matches ? 1 : .16);
  if (Math.abs(scrollY - sy) < .4) sy = scrollY;
  draw();
  frame = sy === scrollY ? 0 : requestAnimationFrame(tick);
}
const wake = () => { frame ||= requestAnimationFrame(tick); };
const remeasure = () => { measure(); wake(); };
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', remeasure);
new ResizeObserver(remeasure).observe($('main'));
measure();
draw();

/* ---------- Links from outside: #project-name and the old #index/lpl form ---------- */

const hash = decodeURIComponent(location.hash.replace('#index/', '#').slice(1));
const target = hash && document.getElementById(hash);
if (target) {
  target.scrollIntoView({ behavior: 'instant' });
  if (target.matches('.p')) target.click();
}
