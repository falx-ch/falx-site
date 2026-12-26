/**
 * The camera route. One entry per stop, in Blender's axes (metres of the model):
 * x along the channel (water runs to +x), -y towards the visitor, z up. The gap is at x = 0.
 * `at` = where the camera stands, `to` = what it looks at, `fov` = angle over the shorter side of the window,
 * `shift` = moves the picture in the window (+x right, +y up; 1 = half a window), so the copy gets empty ground.
 * `haze` = [left, right, below, reach]: how strongly the scene fades towards the copy, and how far into the window.
 * `via` = points on the way to the next stop, `t` between 0 and 1. The look runs ahead of the camera there.
 */
import type { Story } from './world';

export interface Pose {
  at: number[];
  to: number[];
  fov: number;
  shift: number[];
  haze: number[];
}
type Key = Pose & { t: number };
interface Stop {
  wide: Pose;
  tall: Pose;
  /** Wide windows: where the copy ended (or began, at the right) when the picture was composed, 0..1 of the width. */
  room?: number;
  viaWide?: Key[];
  viaTall?: Key[];
  /** Seconds to the next stop. */
  leg: number;
}

const pose = (at: number[], to: number[], fov: number, shift: number[], haze = [0, 0, 0, 0.35]): Pose => ({ at, to, fov, shift, haze });
const key = (t: number, at: number[], to: number[], fov: number, shift = [0, 0], haze = [0, 0, 0, 0.35]): Key => ({ t, at, to, fov, shift, haze });

export const START = 0;
export const PROBLEM = 1;
export const STEP = 2; // 2, 3, 4
export const EXAMPLE = 5;
export const WORK = 6;
export const ABOUT = 7;
export const CLOSING = 8;
export const FAQ = 9;

export const STOPS: Stop[] = [
  { // start: from the dry end; the works recede to the left, the water falls into the gap
    wide: pose([12.2, -10.0, 2.9], [0.4, 0, 1.45], 29, [0.61, -0.1], [0.95, 0, 0, 0.32]),
    tall: pose([8.6, -13.5, 3.2], [0.2, 0, 1.3], 25, [0.02, -0.4]),
    room: 0.44,
    leg: 2.0,
  },
  { // problem: up on the channel, the full stream breaks off right in front
    wide: pose([4.9, -5.2, 6.3], [-0.9, 0, 2.2], 33, [0.66, 0.02], [0.6, 0, 0, 0.3]),
    tall: pose([5.4, -6.4, 7.6], [-0.7, 0, 1.9], 33, [0.0, 0.5], [0, 0, 1, 0.5]),
    room: 0.44,
    leg: 2.3,
  },
  { // 1 simplify: water off; the seven stones lie in order in front of the open gap
    wide: pose([8.4, -7.0, 2.2], [1.4, -0.7, 1.05], 33, [0.62, 0], [1, 0, 0, 0.38]),
    tall: pose([6.6, -8.4, 3.0], [1.4, -0.7, 1.1], 33, [0.04, 0.4], [0, 0, 1, 0.42]),
    room: 0.357,
    leg: 3.4,
  },
  { // 2 automate: low in front of the arch, looking up through the opening
    wide: pose([2.7, -6.4, 0.95], [0.0, 0, 1.85], 38, [0.66, 0], [1, 0, 0, 0.51]),
    tall: pose([1.9, -7.6, 1.0], [0, 0, 1.8], 31, [0, 0.36], [0, 0, 1, 0.42]),
    room: 0.357,
    leg: 3.4,
  },
  { // 3 extend: up and to the right, the water runs on to the dry field
    wide: pose([9.6, -9.0, 4.7], [2.9, -0.4, 1.35], 32, [0.49, 0], [1, 0, 0, 0.45]),
    tall: pose([8.6, -9.8, 5.4], [2.7, -0.4, 1.35], 31, [0, 0.42], [0, 0, 1, 0.42]),
    room: 0.357,
    leg: 1.8,
  },
  { // example: straight in front; the channel is the time line of the seven days
    wide: pose([0, -20, 8.2], [0, 0, 1.4], 30, [0, -0.42]),
    // Upright windows: straight from above. The dry half of the model runs out below the window, so the channel can be drawn large.
    tall: pose([2.4, 0, 26], [-2.1, 0, 0], 26, [-0.5, -0.4], [0, 0, 1, 0.03]),
    leg: 2.0,
    // Through the open arch at x = 2.4. The look goes ahead through the opening, along the back of the
    // colonnade, so there is always stone in view; then the camera draws back from it.
    viaWide: [key(0.36, [3.3, -4.6, 1.3], [1.6, 2.6, 1.3], 40), key(0.5, [2.5, -0.3, 1.25], [-0.6, 1.9, 1.35], 54), key(0.68, [3.5, 2.7, 1.25], [-2.2, 0.4, 1.5], 48, [-0.2, 0])],
  },
  { // working together: behind the works, the arches as a colonnade
    wide: pose([4.7, 5.6, 1.15], [0.1, 0, 1.75], 38, [-0.62, 0], [0, 1, 0, 0.6]),
    tall: pose([6.4, 7.8, 2.4], [0.5, 0, 1.6], 34, [0, 0.7], [0, 0, 1, 0.68]),
    room: 0.47,
    leg: 1.8,
  },
  { // about us: close above the running water, looking up the stream
    wide: pose([8.0, 0.9, 4.1], [0.4, 0, 2.75], 34, [0.54, 0.02], [0.95, 0, 0, 0.38]),
    tall: pose([8.6, 0.9, 5.0], [0.0, 0, 2.6], 30, [0, 0.62], [0, 0, 1, 0.62]),
    room: 0.45,
    leg: 1.9,
  },
  { // closing: the whole work from the front right
    wide: pose([9, -25, 8.5], [0, 0, 1.0], 28, [0, -0.36]),
    tall: pose([17, -21, 9.5], [0, 0, 0.9], 33.5, [-0.1, -0.3]), // room for the shadow on the right
    leg: 1.9,
  },
  { // questions: further away and higher, at dusk
    wide: pose([13, -21, 12], [0, 0, 1.0], 27, [-0.45, -0.3]),
    tall: pose([12, -26, 9], [0, 0, 1.0], 27, [0, -0.62], [0, 0, 0.8, 0.02]),
    leg: 1,
  },
];

export const LAST = STOPS.length - 1;

/** The poses as composed above; tour.ts fits some of them to the room the copy leaves. */
export const COMPOSED = STOPS.map(({ wide, tall, room }) => ({ wide, tall, room }));

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const line = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** State of the works at any place of the route. On the way back the water is shut off first, so the channel is empty when it opens. */
export function story(p: number, target = p): Story {
  return {
    ring: 7 + 29 * line(2.0, 2.96, p),
    wall: 29 + 19 * line(3.0, 3.52, p),
    supply: p < 1.04 || (p > 3.54 && target > 3.54),
    order: line(1.18, 1.94, p),
    ripe: smooth(4.12, 4.85, p),
    dusk: smooth(8.15, 9, p),
  };
}

/** One smooth curve per number of the pose through all keys, without overshoot. */
function curve(xs: number[], ys: number[]) {
  const n = xs.length;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const d = h.map((w, i) => (ys[i + 1] - ys[i]) / w);
  const m = xs.map((_, i) => {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) return 0;
    const [a, b] = [2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]];
    return (a + b) / (a / d[i - 1] + b / d[i]);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const t = Math.min(1, Math.max(0, (x - xs[i]) / h[i]));
    const s = 1 - t;
    return (1 + 2 * t) * s * s * ys[i] + t * s * s * h[i] * m[i] + t * t * (3 - 2 * t) * ys[i + 1] - t * t * s * h[i] * m[i + 1];
  };
}

const flat = (p: Pose) => [...p.at, ...p.to, p.fov, ...p.shift, ...p.haze];
const deep = (v: number[]): Pose => ({ at: v.slice(0, 3), to: v.slice(3, 6), fov: v[6], shift: v.slice(7, 9), haze: v.slice(9, 13) });

export function route(tall: boolean) {
  const xs: number[] = [];
  const ys: number[][] = [];
  STOPS.forEach((s, i) => {
    xs.push(i);
    ys.push(flat(tall ? s.tall : s.wide));
    for (const k of (tall ? s.viaTall : s.viaWide) ?? []) {
      xs.push(i + k.t);
      ys.push(flat(k));
    }
  });
  const f = ys[0].map((_, c) => curve(xs, ys.map((y) => y[c])));
  return (p: number): Pose => deep(f.map((g) => g(p)));
}

/** A flight over the model, for journeys to a stop that is not next door. */
export function fly(a: Pose, b: Pose, t: number): Pose {
  const mid = [0, 0, 1.4];
  const polar = (p: number[]) => {
    const [x, y, z] = p.map((v, i) => v - mid[i]);
    const r = Math.hypot(x, y, z);
    return [Math.atan2(x, -y), Math.asin(z / r), r];
  };
  const [A, B] = [polar(a.at), polar(b.at)];
  const mix = (x: number, y: number) => x + (y - x) * t;
  let turn = B[0] - A[0];
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const lift = Math.sin(Math.PI * t);
  const az = A[0] + turn * t;
  const el = Math.min(1.45, mix(A[1], B[1]) + 0.22 * lift);
  const r = Math.exp(mix(Math.log(A[2]), Math.log(B[2]))) * (1 + 0.35 * lift) + 3 * lift;
  const m = flat(a).map((v, i) => mix(v, flat(b)[i]));
  const out = deep(m);
  out.at = [mid[0] + r * Math.sin(az) * Math.cos(el), mid[1] - r * Math.cos(az) * Math.cos(el), mid[2] + r * Math.sin(el)];
  return out;
}

/** Days 0 to 7 of the example along the channel (wide) or down it (tall). */
/** On the upright picture the words stand beside the model, level with their mark. */
export const DAY_WORDS = (day: number) => [DAY_AT(day, true)[0], 2.75, 0.1];
export const DAY_AT = (day: number, tall: boolean) => (tall ? [-5.7 + day, 0, 2.95] : [-4.8 + (day / 7) * 9.6, 0, 2.95]);
