/** Joins the stop controller, the 3D world and the copy. Loaded only when the page runs as a tour (html.live). */
import { Glide, Wheel, wheelPixels } from './glide';
import { CLOSING, COMPOSED, DAY_AT, DAY_WORDS, EXAMPLE, FAQ, LAST, STOPS, WORK, fly, route, story, type Pose } from './stops';
import dracoJsUrl from 'three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js?url';
import dracoWasmUrl from 'three/examples/jsm/libs/draco/gltf/draco_decoder.wasm?url';
import type { World } from './world';

const root = document.documentElement;
const world = document.querySelector<HTMLElement>('[data-world]')!;
const canvas = world.querySelector('canvas')!;
const stops = [...document.querySelectorAll<HTMLElement>('[data-stops]')].map((el) => ({ el, of: el.dataset.stops!.split(' ').map(Number) }));
const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const days = [...document.querySelectorAll<HTMLElement>('[data-day]')];
const rail = [...document.querySelectorAll<HTMLAnchorElement>('[data-rail] a[data-to]')];
const railBox = document.querySelector<HTMLElement>('[data-rail]')!;
const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
const sheet = document.querySelector<HTMLElement>('.sheet')!;
const foot = document.querySelector<HTMLElement>('.foot')!;
const action = document.querySelector<HTMLElement>('.head .button')!;
const links = document.querySelector<HTMLElement>('.head .links')!;
const upright = matchMedia('(max-aspect-ratio: 1/1)');
const LIVE = matchMedia(root.dataset.live!);

const glide = new Glide(LAST, (i) => STOPS[i].leg);
const wheel = new Wheel();
let tall = upright.matches;
let path = route(tall);
let pose: Pose = path(0);
let flight: { a: Pose; from: number; to: number } | null = null;
let scene: World | null = null;
let shown = -1;
let raf = 0;
let live = false;

/* ---------------------------------------------------------------- copy */

const stopOf = (hash: string) => {
  let id = '';
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    // a broken address leads to the start
  }
  const el = id ? document.getElementById(id) : null;
  const own = el?.closest<HTMLElement>('[data-at]')?.dataset.at;
  if (own) return Number(own);
  const s = el && stops.find((x) => x.el.contains(el));
  return s ? s.of[0] : -1;
};

/** Which copy stands: the old one leaves as soon as a glide starts, the new one comes when the camera is nearly there. */
let copyKey = '';
function copy() {
  const near = Math.abs(glide.p - glide.target) < 0.2;
  const now = near ? glide.target : -1;
  const inMethod = glide.p > 1.8 && glide.p < 4.2 ? 1 : 0;
  const key = `${shown}|${now}|${glide.target}|${glide.moving ? 1 : 0}|${inMethod}`;
  if (key === copyKey) return;
  copyKey = key;
  for (const s of stops) {
    // The method stands through its three steps; only the open step changes.
    const inside = s.of.length > 1 && s.of.includes(glide.target) && glide.p > s.of[0] - 0.2 && glide.p < s.of[s.of.length - 1] + 0.2;
    const on = s.of.includes(now) || inside;
    s.el.classList.toggle('on', on);
    // While the camera rests, the copy next door is drawn already, so nothing has to be prepared during the glide.
    if (!glide.moving) s.el.classList.toggle('near', !on && s.of.some((i) => Math.abs(i - glide.target) === 1));
    s.el.classList.toggle('past', !on && s.of[s.of.length - 1] < glide.target);
  }
  for (const li of steps) li.classList.toggle('open', Number(li.dataset.at) === glide.target);
  if (shown === glide.target) return;
  shown = glide.target;
  root.dataset.stop = String(shown);
  foot.inert = shown !== FAQ;
  next.disabled = shown === LAST;
  rooms();
  rail.forEach((a) => (Number(a.dataset.to) === shown ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  // The address always names the stop on show, so it can be shared.
  history.replaceState({ ...history.state, stop: shown }, '', location.pathname + location.search + (shown ? rail[shown].hash : ''));
}

/** Where the content of a copy ends, measured from its top. offsetTop leaves out the small shift that waiting copy has. */
const end = (c: HTMLElement) =>
  Math.max(...[...c.children].flatMap((x) => (getComputedStyle(x).display === 'contents' ? [...x.children] : [x])).map((x) => (x as HTMLElement).offsetTop + (x as HTMLElement).offsetHeight));

/** Only copy that really needs more room than it has may scroll; everything else keeps its shadows and movement uncut. */
function rooms() {
  for (const s of stops) {
    const c = s.el.querySelector<HTMLElement>('.copy')!;
    c.classList.toggle('full', 'scroll' in c.dataset && !s.el.classList.contains('flow') && end(c) > c.clientHeight + 4);
  }
  more();
}

/** Shows that the list of questions goes on. */
function more() {
  sheet.classList.toggle('above', sheet.scrollTop > 4);
  sheet.classList.toggle('below', sheet.scrollTop + sheet.clientHeight < sheet.scrollHeight - 12);
}

/** Where the words of a copy really end (dir 1) or begin (dir -1), as a share of the window. */
function edge(i: number, dir: 1 | -1) {
  const el = stops.find((s) => s.of.includes(i))!.el.querySelector('.copy')!;
  const r = document.createRange();
  let x = dir > 0 ? 0 : Infinity;
  for (const t of el.querySelectorAll('h1 span, h2, h3, p, .course li, .button')) {
    if (t.matches('.course li')) r.selectNode(t);
    else r.selectNodeContents(t);
    for (const b of r.getClientRects()) if (b.width > 1) x = dir > 0 ? Math.max(x, b.right) : Math.min(x, b.left);
  }
  return x / world.clientWidth;
}

const widen = (fov: number, k: number) => (Math.atan(Math.tan((fov * Math.PI) / 360) / k) * 360) / Math.PI;

/** Fits the scene to the room that the copy really leaves: phones differ a lot in height, and texts can be enlarged. */
function compose() {
  if (!scene) return;
  const [W, H] = [world.clientWidth, world.clientHeight];
  const box = (i: number) => {
    const el = stops.find((s) => s.of.includes(i))!.el.querySelector<HTMLElement>('.copy')!;
    return [el.offsetTop, el.offsetTop + el.offsetHeight];
  };
  if (tall) {
    for (const i of [0, 1, 2, 3, 4, 6, 7, 8]) {
      const [top, bottom] = box(i);
      const above = i === 0 || i === CLOSING; // copy above the model, otherwise below it
      const [a, b] = above ? [bottom + 12, H - 44] : [56, top];
      const base = COMPOSED[i].tall;
      const k = Math.min(1, Math.max(0.55, (b - a) / (W * 0.8)));
      STOPS[i].tall = { ...base, fov: widen(base.fov, k), shift: [base.shift[0], 1 - (a + b) / H], haze: above ? base.haze : [0, 0, 1, b - a < 110 ? 2 : (H - top) / H + (i === WORK ? 0.05 : 0.1)] }; // hardly any room above: no picture rather than a smudge
    }
  }
  else {
    // Copy beside the model: the picture was composed for one window, elsewhere it keeps the same distance to the words.
    const k = Math.min(1, W / H / 1.6);
    for (const [i, { wide, room }] of COMPOSED.entries()) {
      if (!room) continue;
      const dir = wide.shift[0] > 0 ? 1 : -1;
      const extra = edge(i, dir) - room;
      const [l, r, below, reach] = wide.haze;
      STOPS[i].wide = { ...wide, fov: widen(wide.fov, k), shift: [wide.shift[0] + 2 * extra, wide.shift[1]], haze: [l, r, below, reach + extra * dir] };
    }
  }
  dusking();
  // In the example the whole model has to stand below the copy.
  const base = COMPOSED[EXAMPLE][tall ? 'tall' : 'wide'];
  scene.place(base);
  const [a, b] = tall ? [scene.project([-6.7, 0, 3]), scene.project([2.5, 0, 3])] : [scene.project([-6.4, 0, 3.03]), scene.project([7.2, -2.4, -0.72])];
  const el = stops.find((s) => s.of.includes(EXAMPLE))!.el;
  el.classList.remove('flow');
  const copyEl = el.querySelector<HTMLElement>('.copy')!;
  const top = copyEl.offsetTop + end(copyEl) + (tall ? 20 : 28 + 84);
  const bottom = tall ? H - 40 : H - Math.max(20, H * 0.045);
  // Much enlarged text leaves no room for the works: then the days follow the text as a list and the stop scrolls.
  const flow = bottom - top < 120;
  el.classList.toggle('flow', flow);
  const size = (b[1] - a[1]) * H;
  const k = Math.min(Math.max(120, bottom - top) / size, tall ? Infinity : 0.8 / (b[0] - a[0]));
  const low = 0.5 + (b[1] - 0.5 + base.shift[1] / 2) * k;
  STOPS[EXAMPLE][tall ? 'tall' : 'wide'] = { ...base, fov: widen(base.fov, k), shift: [base.shift[0], (low - bottom / H) * 2], haze: flow ? [0, 0, 1, 2] : tall ? [0, 0, 1, Math.max(base.haze[3], railBox.offsetHeight / H - 0.008)] : base.haze }; // upright: the name of the stop stands on clear ground
  // On wide windows the closing keeps its composed place, unless the copy above reaches down to the works.
  // Then the works move down and, where the window is too low for that, shrink to stay in view.
  if (!tall) {
    const base = COMPOSED[CLOSING].wide;
    const copyEl = stops.find((s) => s.of.includes(CLOSING))!.el.querySelector<HTMLElement>('.copy')!;
    const clear = copyEl.offsetTop + copyEl.offsetHeight + 28;
    const floor = H - 16;
    const span = () => [scene.project([-6.4, 0, 3.03])[1] * H, scene.project([7.2, -3, -0.8])[1] * H];
    scene.place(base);
    let [top, low] = span();
    STOPS[CLOSING].wide = base;
    if (top < clear) {
      const room = floor - clear;
      const k = Math.min(1, Math.max(70, room) / (low - top)); // never zero or below: that would flip the works
      const scaled = { ...base, fov: widen(base.fov, k) };
      scene.place(scaled);
      [top] = span();
      scene.place({ ...scaled, shift: [scaled.shift[0], scaled.shift[1] - 0.1] });
      const moved = scene.project([-6.4, 0, 3.03])[1] * H - top;
      const gone = Math.min(1, Math.max(0, (100 - room) / 30)); // hardly any room under the copy: the works fade away
      STOPS[CLOSING].wide = { ...scaled, shift: [scaled.shift[0], scaled.shift[1] - (0.1 * (clear - top)) / moved], haze: gone ? [0, 0, gone, 2] : scaled.haze };
    }
  }
  path = route(tall);
}

/** At dusk the works stand on the free ground between the button and the footer, never under its links. */
function dusking() {
  if (!scene) return;
  const H = world.clientHeight;
  const button = document.querySelector<HTMLElement>('.faq .cta')!;
  if (!button.offsetParent) return;
  const base = COMPOSED[FAQ][tall ? 'tall' : 'wide'];
  scene.place(base);
  const [a, b] = [scene.project([-6.4, 0, 3.03])[1], scene.project([7.2, -2.4, -0.72])[1]];
  const wide = scene.project([7.2, 0, 0])[0] - scene.project([-7.2, 0, 0])[0];
  const top = (button.offsetParent as HTMLElement).offsetTop + button.offsetTop + button.offsetHeight + (tall ? 8 : 28);
  const list = (sheet.offsetParent as HTMLElement).offsetTop + sheet.offsetTop + sheet.offsetHeight;
  const bottom = tall ? foot.offsetTop + 8 : Math.min(foot.offsetTop + 12, list - 10); // wide windows: its far corner stays behind the questions
  const k = Math.min(tall ? 0.94 / wide : 9, Math.max(70, bottom - top) / ((b - a) * H));
  // Scaling happens around the middle of the window; the shift then puts the lower edge where it belongs.
  const low = 0.5 + (b - 0.5 + base.shift[1] / 2) * k;
  const gone = Math.min(1, Math.max(0, (100 - (bottom - top)) / 30)); // open answers need the ground: the works fade away
  // Wide windows: the dry end stands at the edge, the rest runs on behind the questions.
  const left = 0.5 + (scene.project([-7.2, -2.4, 0])[0] - 0.5 - base.shift[0] / 2) * k;
  const x = tall ? 0 : (stops.find((s) => s.of.includes(FAQ))!.el.querySelector('h2')!.getBoundingClientRect().left / world.clientWidth - left) * 2;
  STOPS[FAQ][tall ? 'tall' : 'wide'] = { ...base, fov: widen(base.fov, k), shift: [x, (low - bottom / H) * 2], haze: gone ? [0, 0, gone, 2] : base.haze };
  scene.place(pose);
}

/** The marks of the seven days stand on the channel itself. */
function marks() {
  if (!scene) return;
  compose();
  scene.place(path(EXAMPLE));
  const words = tall ? Math.max(...days.map((d) => scene!.project(DAY_WORDS(Number(d.dataset.day)))[0])) : 0;
  for (const d of days) {
    const [x, y] = scene.project(DAY_AT(Number(d.dataset.day), tall));
    d.style.setProperty('--x', `${(x * 100).toFixed(3)}%`);
    d.style.setProperty('--y', `${(y * 100).toFixed(3)}%`);
    d.style.setProperty('--words', tall ? `${((words - x) * world.clientWidth).toFixed(1)}px` : '0px');
  }
  scene.place(pose);
}

/* ---------------------------------------------------------------- moving */

function step(dir: 1 | -1) {
  flightEnds();
  glide.step(dir);
  copy();
}

/** A new wish during a flight: carry on from the place in the air, not from the route. */
function flightEnds() {
  if (flight && glide.moving) flight = { a: pose, from: glide.p, to: NaN };
}

function go(i: number) {
  if (i < 0 || i === glide.target) return;
  const far = Math.abs(i - glide.p) > 1.01 || flight !== null;
  glide.go(i);
  flight = far ? { a: pose, from: glide.p, to: i } : null;
  copy();
}

function look() {
  if (!flight) return path(glide.p);
  if (!glide.moving) {
    flight = null;
    return path(glide.p);
  }
  if (flight.to !== glide.target) flight = { a: pose, from: glide.p, to: glide.target };
  const t = (glide.p - flight.from) / (flight.to - flight.from || 1);
  return fly(flight.a, path(flight.to), Math.min(1, Math.max(0, t)));
}

/* ---------------------------------------------------------------- input */

/** A part of the page that can still scroll in this direction by itself (questions, enlarged text). */
function scroller(from: EventTarget | null, dir: number) {
  for (let el = from as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight - el.clientHeight < 16 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return el;
  }
  return null;
}

/** The visitor has enlarged the page with two fingers: scrolling then moves the enlarged page. */
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.02;
const onZoom = () => root.classList.toggle('zoomed', zoomed());

function onWheel(e: WheelEvent) {
  if (e.ctrlKey || zoomed() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const px = wheelPixels(e, innerHeight);
  if (!glide.moving && scroller(e.target, px)) return wheel.spend(e.timeStamp, px);
  e.preventDefault();
  const dir = wheel.feed(px, e.timeStamp);
  if (dir) step(dir);
}

let touch: { x: number; y: number; free: boolean; own: boolean } | null = null;
function onTouchStart(e: TouchEvent) {
  const t = e.touches[0];
  touch = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, free: true, own: false } : null;
}
function onTouchMove(e: TouchEvent) {
  if (!touch || e.touches.length > 1 || zoomed()) return;
  const t = e.touches[0];
  const dy = touch.y - t.clientY;
  if (touch.own) return;
  if (touch.free && Math.abs(dy) > 3 && scroller(e.target, dy)) return void (touch.own = true); // this finger scrolls the panel
  if (e.cancelable) e.preventDefault();
  if (Math.abs(dy) < 34 || Math.abs(dy) < Math.abs(touch.x - t.clientX)) return;
  // One swipe, one stop. The finger may turn round, that is a new wish.
  const dir = dy > 0 ? 1 : -1;
  if (touch.free || dir !== lastSwipe) step(dir);
  lastSwipe = dir;
  touch = { x: t.clientX, y: t.clientY, free: false, own: false };
}
let lastSwipe = 0;

let keyAt = 0;
function onKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const on = e.target as HTMLElement;
  const k = e.key;
  if (k === ' ' && on.closest('a, button, summary')) return;
  const dir = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? -1 : 0;
  if (k === 'Home' || k === 'End') {
    e.preventDefault();
    return go(k === 'Home' ? 0 : LAST);
  }
  if (!dir) return;
  const here = stops.find((s) => s.of.includes(glide.target))!.el;
  const panel = scroller(here.matches('.flow') ? here : here.querySelector('[data-scroll]'), dir);
  if (panel && !glide.moving) {
    e.preventDefault();
    return panel.scrollBy({ top: dir * (k.startsWith('Arrow') ? 90 : panel.clientHeight * 0.85), behavior: 'smooth' });
  }
  e.preventDefault();
  if (e.repeat && e.timeStamp - keyAt < 420) return;
  keyAt = e.timeStamp;
  step(dir);
}

function onClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"], a[href="/"]');
  if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
  const i = a.hash ? stopOf(a.hash) : 0;
  if (i < 0) return;
  e.preventDefault();
  if (i !== glide.target) history.pushState({ stop: i }, '', a.hash || a.pathname);
  go(i);
  if (a.closest('.skip, [data-skips]')) stops.find((s) => s.of.includes(i))?.el.focus({ preventScroll: true });
}

/** Tab and screen readers may walk through all of the copy; the camera follows. */
function onFocus(e: FocusEvent) {
  const el = e.target as HTMLElement;
  const s = stops.find((x) => x.el.contains(el));
  if (s && !s.of.includes(glide.target)) go(s.of[0]);
  else if (foot.contains(el)) go(FAQ);
  scrollTo(0, 0);
}

/* ---------------------------------------------------------------- picture */

let width = 0;
let height = 0;
let worldW = world.clientWidth;
let worldH = world.clientHeight;
let share = 1; // part of the full resolution, lowered on slow devices
const DPR = () => Math.min(devicePixelRatio || 1, tall ? 2 : 1.75) * share;
new ResizeObserver((entries) => {
  const r = entries[0]?.contentRect;
  if (r) { worldW = Math.round(r.width); worldH = Math.round(r.height); }
}).observe(world);

function fit() {
  const [w, h] = [worldW || world.clientWidth, worldH || world.clientHeight];
  if (!scene || !w || !h) return;
  if (upright.matches !== tall) {
    tall = upright.matches;
    path = route(tall);
    flight = null;
  }
  [width, height] = [w, h];
  scene.resize(w, h, DPR());
  marks();
  rooms();
  links.style.setProperty('--cta', `${action.offsetWidth}px`);
  pose = look();
}

let last = 0;
let slow = 0;
let frames = 0;
function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const raw = (now - last) / 1000;
  last = now;
  const dt = Math.min(raw, 0.05);
  glide.tick(dt);
  copy();
  const s = story(glide.p, glide.target);
  if (s.dusk !== dusk) {
    dusk = s.dusk;
    for (const el of [world, railBox]) el.style.setProperty('--dusk', dusk.toFixed(3));
  }
  const isDark = s.dusk > (glide.target === FAQ ? 0.42 : 0.62);
  if (isDark !== lastDark) {
    lastDark = isDark;
    root.classList.toggle('dark', isDark); // header, rail and footer turn with the light, not before it
  }
  if (!scene) return;
  if (worldW !== width || worldH !== height) fit();
  pose = look();
  scene.place(pose);
  scene.draw(s, now / 1000, dt);
  if (probe) {
    probe.push(raw * 1000);
    if (probe.length === 12) {
      const median = probe.slice(2).sort((a, b) => a - b)[5];
      world.dataset.frameMs = median.toFixed(1);
      probe = null;
      if (median > 100) return giveUp();
    }
  }
  // Read by the browser checks and by the script that takes the still pictures.
  const placeStr = glide.p.toFixed(4);
  if (placeStr !== lastPlace) { lastPlace = placeStr; world.dataset.place = placeStr; }
  const calmStr = String(!glide.moving && scene.calm);
  if (calmStr !== lastCalm) { lastCalm = calmStr; world.dataset.calm = calmStr; }
  // Three slow half-seconds in a row: fewer pixels instead of a stutter.
  if (raw < 0.2) {
    frames++;
    slow += raw;
    if (frames === 30) {
      late = slow / frames > 1 / 48 ? late + 1 : 0;
      if (late >= 3 && share > 0.5) {
        share *= 0.8;
        late = 0;
        scene.resize(width, height, DPR());
      }
      frames = slow = 0;
    }
  }
}
let late = 0;
let dusk = 0;
let lastDark = false;
let lastPlace = '';
let lastCalm = '';

function pause() {
  cancelAnimationFrame(raf);
  if (live && !document.hidden) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

/* ---------------------------------------------------------------- start and end */

const off: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [
  [window, 'wheel', onWheel as EventListener, { passive: false }],
  [window, 'touchstart', onTouchStart as EventListener, { passive: true }],
  [window, 'touchmove', onTouchMove as EventListener, { passive: false }],
  [window, 'keydown', onKey as EventListener],
  [document, 'click', onClick as EventListener],
  [document, 'focusin', onFocus as EventListener],
  [document, 'visibilitychange', pause],
  [window, 'popstate', ((e: PopStateEvent) => go(e.state?.stop ?? Math.max(0, stopOf(location.hash)))) as EventListener],
  ...(window.visualViewport ? [[window.visualViewport, 'resize', onZoom] as [EventTarget, string, EventListener]] : []),
  [next, 'click', () => step(1)],
  [sheet, 'scroll', more, { passive: true }],
  [sheet, 'transitionend', more],
  [sheet, 'toggle', () => setTimeout(more, 500), { capture: true }],
];

/** Opening an answer moves the button: the picture behind it follows. */
new ResizeObserver(() => {
  if (!live || !scene || !tall || !width) return;
  dusking();
  path = route(tall);
}).observe(sheet);

let building = false;
let scheduled = false;
let lost = false; // the 3D picture failed; the plain page stays

/** Software rendering (as in PageSpeed) draws each frame in hundreds of ms: the plain page stays instead. */
function softwareGL() {
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}
// Frame times of the first drawn frames: 2 warm-up frames, then 10 samples.
let probe: number[] | null = [];
function giveUp() {
  lost = true;
  probe = null;
  leave();
}
const isSmall = () => tall || (navigator as { deviceMemory?: number }).deviceMemory! <= 4 || Math.min(screen.width, screen.height) < 700;
const preloaded = new Set<string>();
const preloadFetch = (href: string) => {
  if (preloaded.has(href)) return;
  preloaded.add(href);
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'fetch';
  link.crossOrigin = 'anonymous';
  link.href = href;
  document.head.appendChild(link);
};

async function build() {
  const small = isSmall();
  const modelUrl = small ? world.dataset.small! : world.dataset.large!;
  preloadFetch(dracoJsUrl);
  preloadFetch(dracoWasmUrl);
  const modelPromise = fetch(modelUrl).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.arrayBuffer();
  });
  const { World: Make } = await import('./world');
  const w = new Make(canvas, small);
  await new Promise<void>((r) => setTimeout(r, 0));
  await w.load(modelPromise, { js: dracoJsUrl, wasm: dracoWasmUrl });
  scene = w;
  fit();
  // Paint the waiting copy layers once out of sight; compileAsync already compiled every shader.
  root.classList.add('warm');
  await new Promise(requestAnimationFrame);
  root.classList.remove('warm');
  w.settle(story(glide.p));
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    leave();
  }, { once: true });
  if (!live) return; // meanwhile on the plain page; enter() shows the scene later
  pose = look();
  scene.place(pose);
  scene.draw(story(glide.p), performance.now() / 1000, 0);
  root.classList.add('ready');
}

function scheduleBuild() {
  if (building || scheduled || scene || lost) return;
  if (softwareGL()) return giveUp();
  scheduled = true;
  let idleId = 0;
  let timerId = 0;
  const wakeEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'click'] as const;
  const cleanup = () => {
    for (const ev of wakeEvents) removeEventListener(ev, start, true);
    removeEventListener('load', onLoad);
    if (idleId && 'cancelIdleCallback' in window) cancelIdleCallback(idleId);
    if (timerId) clearTimeout(timerId);
  };
  const start = () => {
    if (building) return;
    cleanup();
    scheduled = false;
    if (!live || lost || scene) return;
    building = true;
    build().catch(() => {
      lost = true;
      leave();
    });
  };
  const queueIdle = () => {
    if (building) return;
    if ('requestIdleCallback' in window) {
      idleId = requestIdleCallback(start, { timeout: 1200 });
    } else {
      timerId = window.setTimeout(start, 150);
    }
  };
  const onLoad = () => {
    if (live) {
      preloadFetch(isSmall() ? world.dataset.small! : world.dataset.large!);
      preloadFetch(dracoJsUrl);
      preloadFetch(dracoWasmUrl);
    }
    requestAnimationFrame(queueIdle);
  };
  for (const ev of wakeEvents) addEventListener(ev, start, { capture: true, passive: true });
  if (document.readyState === 'complete') onLoad();
  else addEventListener('load', onLoad, { once: true });
}

/** The stop that belongs to what is being read on the plain page. */
function reading() {
  const line = innerHeight * 0.5;
  const above = (el: HTMLElement) => el.getBoundingClientRect().top <= line;
  const s = stops.filter((x) => above(x.el)).pop() ?? stops[0];
  const li = s.of.length > 1 ? steps.filter(above).pop() : null;
  return li ? Number(li.dataset.at) : s.of[0];
}
// Kept while the plain page is read: when the window grows again, everything has already moved.
let place = -1;
const keep = () => {
  if (!live && !LIVE.matches) place = reading();
};

function enter() {
  if (live || lost) return;
  live = true;
  root.classList.add('live');
  const at = place >= 0 ? place : (history.state?.stop ?? stopOf(location.hash));
  glide.set(Math.max(0, Math.min(LAST, at)));
  scrollTo(0, 0);
  if (tall) sheet.querySelector('details')!.open = false; // phones: the questions first, all of them
  shown = -1; copyKey = ''; lastDark = false; // sets everything again, also at the same stop
  copy();
  onZoom();
  for (const [t, n, f, o] of off) t.addEventListener(n, f, o);
  pause();
  if (scene) {
    scene.settle(story(glide.p));
    flight = null;
    fit();
    root.classList.add('ready');
  } else if (!building) {
    scheduleBuild();
  }
}

/** Back to the plain page: too little room, reduced motion switched on, or the 3D picture failed. */
function leave() {
  if (!live) return;
  live = false;
  cancelAnimationFrame(raf);
  for (const [t, n, f, o] of off) t.removeEventListener(n, f, o);
  for (const el of [world, railBox]) el.style.removeProperty('--dusk');
  dusk = 0; lastDark = false; copyKey = '';
  root.classList.remove('live', 'ready', 'warm', 'dark', 'zoomed');
  foot.inert = false;
  place = glide.target;
  const li = steps.find((x) => Number(x.dataset.at) === glide.target);
  if (li) li.scrollIntoView({ behavior: 'instant', block: 'center' });
  else stops.find((s) => s.of.includes(glide.target))?.el.scrollIntoView({ behavior: 'instant' });
}

LIVE.addEventListener('change', () => (LIVE.matches ? enter() : leave()));
addEventListener('scroll', keep, { passive: true });
addEventListener('pagehide', () => cancelAnimationFrame(raf));
addEventListener('pageshow', (e) => e.persisted && pause());
if (root.classList.contains('live')) enter();
root.dataset.tour = 'ok';

if (import.meta.env.DEV) {
  Object.assign(window, { tour: { glide, go, set: (i: number) => { glide.set(i); flight = null; scene?.settle(story(i)); }, get world() { return scene; }, get pose() { return pose; }, STOPS, COMPOSED, edge, retake: () => { path = route(tall); marks(); path = route(tall); }, retakeRaw: () => { path = route(tall); }, CLOSING } });
}
