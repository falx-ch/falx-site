// The pinned opening sequence: scroll position -> picture -> copy.
import { FRAMES, LIVE, PORTRAIT, SIZES, frameUrl, type Format, type PictureSet } from './frames';

type Table = [number, number][];

// Share of the scroll distance -> picture. The text beats get more distance
// than the camera moves between them.
const SCROLL: Table = [[0, 0], [0.07, 12], [0.2, 36], [0.4, 60], [0.52, 85], [0.83, 113], [0.94, 134], [0.98, 143], [1, 143]];

// Which part of the picture stays visible when the window is flatter than the
// picture (0 = top edge, 1 = bottom edge).
const ANCHOR: Record<PictureSet, Table> = {
  desktop: [[0, 1], [12, 1], [36, 0.5], [113, 0.5], [134, 0], [143, 0]],
  phone: [[0, 0.35], [12, 0.35], [36, 0], [59, 0], [85, 0.5], [113, 0.5], [134, 0.1], [143, 0.1]],
};

// The same table the other way round: picture -> share of the scroll distance.
const UNSCROLL: Table = SCROLL.slice(0, -1).map(([share, frame]) => [frame, share]);

// At the end the whole model is shown, whatever the shape of the window.
const CONTAIN: Table = [[0, 0], [126, 0], [138, 1], [143, 1]];

const NEAR = 12; // pictures kept unpacked on either side of the current one
const GLIDE = 105; // ms, how softly the picture follows the scroll position

const clamp = (x: number) => Math.min(1, Math.max(0, x));

function along(table: Table, x: number) {
  let i = 1;
  while (i < table.length - 1 && x > table[i][0]) i++;
  const [a, b] = [table[i - 1], table[i]];
  return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]));
}

export function initSequence() {
  const track = document.querySelector<HTMLElement>('.seq')!;
  const stage = track.querySelector<HTMLElement>('.stage')!;
  const canvas = track.querySelector('canvas')!;
  const context = canvas.getContext('2d')!;
  const sections = [...document.querySelectorAll<HTMLElement>('.after > section')];
  const mark = track.querySelector<HTMLElement>('[data-mark]')!;
  const stepsBlock = track.querySelector<HTMLElement>('[data-steps]')!;
  const pair = (value: string) => value.split(',').map(Number) as [number, number];
  const copies = [...track.querySelectorAll<HTMLElement>('.copy')].map((el) => ({
    el,
    link: el.querySelector('a'),
    fadeIn: pair(el.dataset.in!),
    fadeOut: pair(el.dataset.out!),
    swap: Number(el.dataset.swap ?? Infinity),
  }));

  const live = matchMedia(LIVE);
  const portrait = matchMedia(PORTRAIT);
  const pick = (): PictureSet => (portrait.matches ? 'phone' : 'desktop');

  let format: Format = 'avif';
  let set: PictureSet = pick();
  let run = 0; // counts restarts; work from an older run is thrown away
  let images: (HTMLImageElement | null)[] = [];
  let bitmaps = new Map<number, ImageBitmap>();
  let unpacking = new Set<number>();
  let want = 0; // picture the scroll position asks for
  let current = 0; // eased position on its way there
  let shown = -1; // picture on the canvas
  let raf = 0;
  let last = 0;
  let geo = { w: 0, h: 0, k: 0, pw: 0, ph: 0 };
  // Where the visitor is, so that a new window shape does not move them away.
  let spot: { share: number } | { section: HTMLElement; part: number } = { share: 0 };
  let focused: Element | null = null; // the control in use, if it is in view
  let shape = '';

  const stick = () => (live.matches ? parseFloat(getComputedStyle(stage).top) || 0 : header());
  const header = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  // The last stage height of the track is the exit, see ScrollSequence.astro.
  const travel = () => Math.max(1, track.offsetHeight - 2 * stage.offsetHeight);
  const travelled = () => stick() - track.getBoundingClientRect().top;
  const target = () => along(SCROLL, clamp(travelled() / travel()));

  const top = (el: Element) => el.getBoundingClientRect().top;
  const inView = (el: Element) => top(el) >= header() - 1 && el.getBoundingClientRect().bottom <= innerHeight + 1;
  // The picture in the middle of a text's time on stage.
  const middle = (copy: (typeof copies)[number]) =>
    copy === copies[0] ? 0 : (copy.fadeIn[1] + Math.min(FRAMES - 1, copy.fadeOut[0])) / 2;

  function remember() {
    const active = document.activeElement;
    focused = active && active !== document.body && inView(active) ? active : null;
    if (live.matches ? travelled() <= travel() : top(sections[0]) > innerHeight / 2) {
      if (live.matches) spot = { share: clamp(travelled() / travel()) };
      else {
        const seen = copies.filter(({ el }) => top(el) <= innerHeight / 2);
        spot = { share: along(UNSCROLL, middle(seen[seen.length - 1] ?? copies[0])) };
      }
      return;
    }
    const section = sections.filter((el) => top(el) <= header() + 1).pop() ?? sections[0];
    spot = { section, part: (header() - top(section)) / section.offsetHeight };
  }

  function restore() {
    let by: number;
    if ('section' in spot) by = top(spot.section) + spot.part * spot.section.offsetHeight - header();
    else if (live.matches) by = spot.share * travel() - travelled();
    else {
      const frame = along(SCROLL, spot.share);
      const distance = (copy: (typeof copies)[number]) => Math.abs(middle(copy) - frame);
      const near = copies.reduce((a, b) => (distance(b) < distance(a) ? b : a));
      by = near === copies[0] ? -scrollY : top(near.el) - header();
    }
    scrollBy({ top: by, behavior: 'instant' });
    if (focused && focused === document.activeElement && !inView(focused)) {
      focused.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  // Phone browsers report a new size whenever their address bar slides away.
  // Only a change of the layout itself counts.
  const layout = () => [live.matches, pick(), stage.offsetWidth, live.matches && stage.offsetHeight].join();

  function measure(pos: number) {
    const [iw, ih] = SIZES[set];
    const w = stage.offsetWidth;
    const h = stage.offsetHeight;
    // Fill the window, but never hide more than 18 % of the picture height.
    const full = Math.max(h / ih, Math.min(w / iw, h / (0.82 * ih)));
    const whole = Math.min(w / iw, h / ih);
    const t = along(CONTAIN, pos);
    const k = full + (whole - full) * t * t * (3 - 2 * t);
    if (geo.k === k && geo.w === w && geo.h === h) return;
    geo = { w, h, k, pw: iw * k, ph: ih * k };
    canvas.style.width = `${geo.pw}px`;
    canvas.style.height = `${geo.ph}px`;
    canvas.style.left = `${(w - geo.pw) / 2}px`;
    canvas.classList.toggle('fade', geo.pw < w - 1);
    stage.style.setProperty('--pw', `${geo.pw}px`);
    stage.style.setProperty('--ph', `${geo.ph}px`);
  }

  // Picture position and copy follow the picture that is really shown, also
  // while pictures are still loading on a slow line.
  function place() {
    const pos = shown < 0 || Math.abs(shown - current) <= 1 ? current : shown;
    measure(pos);
    const top = (geo.h - geo.ph) * along(ANCHOR[set], pos);
    canvas.style.top = `${top}px`;
    stage.style.setProperty('--pt', `${top}px`);
    for (const { el, link, fadeIn, fadeOut, swap } of copies) {
      const up = clamp((pos - fadeIn[0]) / (fadeIn[1] - fadeIn[0]));
      const off = clamp((pos - fadeOut[0]) / (fadeOut[1] - fadeOut[0]));
      const opacity = up * (1 - off);
      const on = opacity > 0.5;
      el.style.opacity = String(opacity);
      el.style.transform = `translateY(${(1 - up) * 14 - off * 14}px)`;
      el.classList.toggle('on', on);
      el.classList.toggle('second', pos > swap);
      if (link) {
        link.tabIndex = on ? 0 : -1;
        if (!on && document.activeElement === link) link.blur();
      }
    }
  }

  function unpackNear() {
    const c = Math.round(current);
    const mine = run;
    const ahead = Math.sign(want - current || 1);
    for (const [i, bitmap] of bitmaps) {
      if (Math.abs(i - c) > NEAR + 4 && i !== shown) {
        bitmap.close();
        bitmaps.delete(i);
      }
    }
    for (let d = 0; d <= NEAR && unpacking.size < 6; d++) {
      for (const i of d ? [c + d * ahead, c - d * ahead] : [c]) {
        const image = images[i];
        if (!image || bitmaps.has(i) || unpacking.has(i)) continue;
        unpacking.add(i);
        createImageBitmap(image).then(
          (bitmap) => {
            if (mine !== run) return bitmap.close();
            unpacking.delete(i);
            bitmaps.set(i, bitmap);
            kick();
          },
          () => {
            if (mine !== run) return;
            unpacking.delete(i);
            images[i] = null;
          },
        );
      }
    }
  }

  function draw() {
    const c = Math.round(current);
    let best = -1;
    for (const i of bitmaps.keys()) if (best < 0 || Math.abs(i - c) < Math.abs(best - c)) best = i;
    if (best < 0 || best === shown) return;
    context.drawImage(bitmaps.get(best)!, 0, 0, canvas.width, canvas.height);
    shown = best;
    canvas.dataset.frame = String(best);
  }

  function tick(now: number) {
    raf = 0;
    const dt = Math.min(50, now - last || 16);
    last = now;
    current += (want - current) * (1 - Math.exp(-dt / GLIDE));
    if (Math.abs(want - current) < 0.04) current = want;
    unpackNear();
    draw();
    place();
    if (current !== want) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  function kick() {
    if (!live.matches) return;
    want = target();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  async function load(i: number, mine: number) {
    const image = new Image();
    image.src = frameUrl(format, set, i);
    await image.decode();
    if (mine !== run) return;
    images[i] = image;
    kick();
  }

  // The menu link "So gehen wir vor" leads to the steps: a scroll position in
  // the pinned version, a place in the text in the still version.
  function setMethodTarget() {
    (live.matches ? stepsBlock : mark).removeAttribute('id');
    (live.matches ? mark : stepsBlock).id = 'methode';
  }

  function reset() {
    cancelAnimationFrame(raf);
    raf = last = 0;
    for (const bitmap of bitmaps.values()) bitmap.close();
    bitmaps = new Map();
    unpacking = new Set();
    images = Array(FRAMES).fill(null);
    shown = -1;
    geo = { w: 0, h: 0, k: 0, pw: 0, ph: 0 };
    delete canvas.dataset.frame;
    delete track.dataset.loaded;
  }

  function showStills() {
    for (const { el, link } of copies) {
      el.removeAttribute('style');
      el.classList.remove('on', 'second');
      link?.removeAttribute('tabindex');
    }
  }

  // Runs again when the window turns, gets too small or large enough, or the
  // visitor changes the motion setting.
  async function start(again = true) {
    const mine = ++run;
    reset();
    track.classList.toggle('live', live.matches);
    setMethodTarget();
    if (!live.matches) showStills();
    if (again) restore();
    shape = layout();
    if (!live.matches) return;

    set = pick();
    [canvas.width, canvas.height] = SIZES[set];
    canvas.dataset.set = set;
    current = want = target();
    place(); // the text is there before the first picture
    const first = Math.round(want);
    try {
      await load(first, mine);
    } catch {
      if (mine !== run) return;
      format = 'webp'; // browser without AVIF
      await load(first, mine).catch(() => {});
    }
    if (mine !== run) return;
    canvas.dataset.format = format;

    // Every eighth picture first, so that scrolling works early, then the rest.
    const rest = [...Array(FRAMES).keys()].filter((i) => i !== first);
    const queue = [...new Set([...rest.filter((i) => i % 8 === 0), ...rest])];
    let lost: number[] = [];
    const worker = async () => {
      while (queue.length && mine === run) {
        const i = queue.shift()!;
        await load(i, mine).catch(() => lost.push(i));
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    // Browsers now and then refuse to unpack a picture while the window is
    // changing. A little later the same picture works.
    for (let pause = 250; pause <= 1000 && lost.length && mine === run; pause *= 2) {
      await new Promise((done) => setTimeout(done, pause));
      const again = lost;
      lost = [];
      await Promise.all(again.map((i) => load(i, mine).catch(() => lost.push(i))));
    }
    if (mine === run) track.dataset.loaded = String(images.filter(Boolean).length);
  }

  function adapt() {
    if (layout() === shape) return;
    if (live.matches !== track.classList.contains('live') || (live.matches && pick() !== set)) return void start();
    restore();
    shape = layout();
    if (!live.matches) return;
    place();
    kick();
  }

  addEventListener(
    'scroll',
    () => {
      if (layout() !== shape) return; // the browser moved the page, not the visitor
      remember();
      kick();
    },
    { passive: true },
  );
  addEventListener('focusin', () => layout() === shape && remember());
  addEventListener('resize', adapt);
  live.addEventListener('change', adapt);

  // Tabbing back up to the last button: the page below may already cover it.
  stage.addEventListener('focusin', (event) => {
    if (!live.matches || !(event.target as HTMLElement).matches(':focus-visible')) return;
    const over = travelled() - travel();
    if (over > 0) scrollBy({ top: -over, behavior: 'instant' });
  });

  start(false);
  // The browser looked for the steps before they had their place.
  const visit = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (location.hash === '#methode' && visit?.type === 'navigate') {
    document.getElementById('methode')!.scrollIntoView({ behavior: 'instant' });
  }
  remember();
  track.dataset.ready = '';
}
