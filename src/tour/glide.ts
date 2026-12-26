/**
 * The stop controller. It knows nothing about the page or the scene: it turns raw wheel, swipe and key input
 * into calm glides between numbered stops.
 *
 *  1. Every device is measured in the same unit first (`wheelPixels`).
 *  2. A gesture may ask for one stop. While the camera glides, at most `AHEAD` stops may be waiting.
 *  3. Turning round throws away everything that was waiting and all speed: the way back starts
 *     from the place the visitor sees at that moment.
 */
export const AHEAD = 2;
const TRIGGER = 28; // px of wheel travel that count as a wish to move on
const QUIET = 130; // ms without wheel events: the gesture is over
const REPEAT = 420; // ms before a wheel that keeps turning asks again

/** Wheel travel in CSS pixels, whatever the browser reports, limited per event. */
export function wheelPixels(e: { deltaY: number; deltaMode: number }, page: number) {
  const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? page : 1);
  return Math.max(-140, Math.min(140, px));
}

export class Glide {
  p = 0;
  target = 0;
  /** Set while travelling to a stop that is not next door: the camera flies over instead of along the route. */
  from = 0;
  private v = 0;
  private c = [0, 0, 0, 0, 0, 0];
  private t = 0;
  private d = 0;

  readonly last: number;
  private leg: (i: number) => number;

  /** `last` = number of the last stop, `leg(i)` = seconds from stop i to the next. */
  constructor(last: number, leg: (i: number) => number) {
    this.last = last;
    this.leg = leg;
  }

  get moving() {
    return this.d > 0;
  }

  /** Seconds from a to b along the route; several stops at once go quicker. */
  private time(a: number, b: number) {
    let s = 0;
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    for (let i = Math.floor(lo); i < hi; i++) s += this.leg(i) * Math.sqrt(Math.min(hi, i + 1) - Math.max(lo, i));
    return s;
  }

  private start(keep: boolean, seconds?: number) {
    const dist = this.target - this.p;
    if (Math.abs(dist) < 1e-4) return this.set(this.target);
    this.from = this.p;
    const v = keep && this.v * dist > 0 ? this.v : 0; // speed counts only towards the new stop: on the last frame of a glide it may still point the other way
    let d = seconds ?? Math.max(0.6, this.time(this.p, this.target));
    if (v !== 0) d = Math.min(d, (2.1 * dist) / v); // never so slow that the camera would overshoot
    // Fifth-degree curve: leaves with today's speed, arrives with none, no jolt in between.
    const h = dist - v * d;
    this.c = [this.p, v * d, 0, 10 * h + 4 * v * d, -15 * h - 7 * v * d, 6 * h + 3 * v * d];
    this.t = 0;
    this.d = d;
  }

  /** One wish to move on, +1 or -1. Returns false at either end. */
  step(dir: 1 | -1) {
    const heading = Math.sign(this.target - this.p);
    if (this.moving && heading !== 0 && heading !== dir) {
      this.v = 0;
      this.target = dir > 0 ? Math.ceil(this.p) : Math.floor(this.p);
      this.start(false);
      return true;
    }
    const next = Math.max(0, Math.min(this.last, this.target + dir));
    if (next === this.target) return false;
    if (Math.abs(next - this.p) > AHEAD) return true; // enough is waiting already
    this.target = next;
    this.start(true);
    return true;
  }

  /** Straight to a stop, from wherever the camera is. */
  go(i: number) {
    const to = Math.max(0, Math.min(this.last, i));
    if (to === this.target) return;
    const same = this.moving && Math.sign(to - this.p) === Math.sign(this.target - this.p);
    this.target = to;
    this.start(same, Math.min(3, Math.max(0.8, Math.abs(to - this.p) > 1.01 ? 1.7 + 0.16 * Math.abs(to - this.p) : this.time(this.p, to))));
  }

  set(i: number) {
    this.p = this.target = this.from = i;
    this.v = this.t = this.d = 0;
  }

  tick(dt: number) {
    if (!this.d) return;
    this.t += dt;
    const x = Math.min(1, this.t / this.d);
    const c = this.c;
    if (x >= 1) return this.set(this.target);
    // Rounding must not carry it past the first or last stop: there is no leg to measure the way back with.
    this.p = Math.max(0, Math.min(this.last, c[0] + x * (c[1] + x * (c[2] + x * (c[3] + x * (c[4] + x * c[5]))))));
    this.v = (c[1] + x * (2 * c[2] + x * (3 * c[3] + x * (4 * c[4] + x * 5 * c[5])))) / this.d;
  }
}

/** Turns a stream of wheel events into single wishes. A trackpad keeps sending for a second after the fingers left: that is still one gesture. */
export class Wheel {
  private sum = 0;
  private against = 0;
  private last = -1e9;
  private fired = -1e9;
  private dir = 0;
  private spent = false;
  private low = 0;
  private notched = 0;
  private pause = QUIET;

  /** Returns +1, -1 or 0. */
  feed(px: number, now: number): 1 | -1 | 0 {
    if (Math.abs(px) < 1) return 0;
    const dir = Math.sign(px) as 1 | -1;
    const size = Math.abs(px);
    const gap = now - this.last;
    this.last = now;
    if (gap > this.pause) this.reset();
    if (dir !== this.dir) {
      // A tiny counter-move is the tail of a gesture, not a wish to turn round.
      // Many of them in a row are one.
      this.against += size;
      if (this.spent && size < 6 && this.against < TRIGGER) return 0;
      const slow = this.against - size;
      this.reset();
      this.dir = dir;
      this.sum = slow;
    } else this.against = 0;
    this.notched = size >= 90 && gap > 22 ? this.notched + 1 : 0; // a trackpad sends far closer together
    if (this.spent) {
      const since = now - this.fired;
      this.low = since <= 260 ? size : Math.min(this.low, size); // the push itself may still be growing
      if (this.pause > QUIET) return 0;
      const wheel = this.notched > 1 && since > REPEAT; // a mouse wheel that keeps turning
      const flick = since > 260 && size > 24 && size > this.low * 2.2 + 8; // the fingers pushed again
      if (!wheel && !flick) return 0;
      this.sum = TRIGGER;
    }
    this.sum += size;
    if (this.sum < TRIGGER) return 0;
    this.sum = 0;
    this.spent = true;
    this.low = size;
    this.fired = now;
    return dir;
  }

  /** The wheel was used for something else (a panel that scrolls): only a new gesture after a clear pause may move the camera. */
  spend(now: number, px: number) {
    this.dir = Math.sign(px);
    this.last = this.fired = now;
    this.spent = true;
    this.low = Math.abs(px);
    this.sum = 0;
    this.pause = 340;
  }

  private reset() {
    this.sum = 0;
    this.against = 0;
    this.spent = false;
    this.dir = 0;
    this.low = 0;
    this.notched = 0;
    this.pause = QUIET;
  }
}
