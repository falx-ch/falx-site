/** The aqueduct as a live 3D scene: baked light on stone and earth, live water, plants and moving stones. */
import {
  BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene,
  Quaternion, ShaderMaterial, Texture, Vector3, WebGLRenderer, DoubleSide, Vector2, Vector4, SRGBColorSpace, LinearMipmapLinearFilter, type IUniform, type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/examples/jsm/loaders/DRACOLoader.js';
import moves from './moves.json';
import * as glsl from './shaders';
import type { Pose } from './stops';

type Uniforms = Record<string, IUniform>;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yieldTask = () => new Promise<void>((r) => setTimeout(r, 0));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** What the story asks for. Water and growth follow in their own time. */
export interface Story {
  /** 7..36: the seven arch stones fly into place. */
  ring: number;
  /** 29..48: the five wall layers follow. */
  wall: number;
  /** Is water let into the channel? */
  supply: boolean;
  /** 0 = the arch stones lie about where they fell, 1 = they lie sorted in a row. */
  order: number;
  /** 0 = day, 1 = dusk. */
  dusk: number;
}

const [RING_OPEN, RING_DONE, WALL_OPEN, WALL_DONE] = [7, 36, 29, 47.6];
const X_IN = -6.6;
const X_OUT = 6.7;
const LIP = -1.21;
/** Where the seven arch stones lie before anyone has put them in order: x, y, height, lean (x, y), turn. */
const FALLEN: Record<string, number[]> = {
  Voussoir_1: [1.38, -1.42, 0, 0.05, 0, 0.8],
  Voussoir_2: [1.95, -2.02, -0.02, 0, 0.1, -1.25],
  Voussoir_3: [2.52, -1.2, 0, 0, -0.08, 0.3],
  Keystone: [3.02, -1.98, 0, 0.04, 0.1, 1.3],
  Voussoir_5: [3.55, -1.35, 0, -0.05, 0, -0.72],
  Voussoir_6: [3.99, -1.92, 0, 0, 0.12, 0.87],
  Voussoir_7: [4.52, -1.2, 0, 0.05, 0, -1.3],
};

export class World {
  readonly renderer: WebGLRenderer;
  readonly camera = new PerspectiveCamera(30, 1, 0.05, 160);
  private scene = new Scene();
  private shared = {
    uTime: { value: 0 }, uDusk: { value: 0 }, uRepaired: { value: 0 }, uGrow: { value: 0 }, uGrown: { value: 0 }, uRow: { value: 0 }, uLoose: { value: 0 }, uStones: { value: Array.from({ length: 7 }, () => new Vector4()) }, uStack: { value: 0 },
    uLevel: { value: 1 }, uGap: { value: 1 }, uFront: { value: X_OUT }, uTravel: { value: 0 }, uFlow: { value: 1 }, uHead: { value: 1.3 }, uTail: { value: 0 }, uSplash: { value: 1 }, uSize: { value: 800 },
    uHaze: { value: new Vector4() }, uWindow: { value: new Vector2(1, 1) },
  } satisfies Uniforms;
  private movers: { ob: Object3D; rows: number[][]; wall: boolean; placed: IUniform; fallen?: number[] }[] = [];
  private pour: Mesh[] = [];
  private span!: Mesh; // the water over the gap, once it is closed
  private small: boolean;
  private look = new Vector3();
  private turn = new Quaternion();
  private now: Story = { ring: RING_OPEN, wall: WALL_OPEN, supply: true, order: 0, dusk: 0 };
  private late = false; // the stones are behind the camera and catch up

  constructor(canvas: HTMLCanvasElement, small: boolean) {
    this.small = small;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.camera.up.set(0, 0, 1);
  }

  private mat(vertexShader: string, fragmentShader: string, extra: Uniforms = {}, more: Record<string, unknown> = {}) {
    return new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...this.shared, ...extra }, ...more });
  }

  async load(source: string | Promise<ArrayBuffer>, dracoConfig: { js: string; wasm: string } = DRACO_GLTF_CONFIG) {
    const draco = new DRACOLoader().setDecoderPath(dracoConfig);
    draco.preload();
    const loader = new GLTFLoader().setDRACOLoader(draco);
    const gltf = typeof source === 'string' ? await loader.loadAsync(source) : await loader.parseAsync(await source, '');
    draco.dispose();
    await yieldTask();
    const get = (n: string) => gltf.scene.getObjectByName(n) as Mesh;
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const maps = (m: Mesh): Uniforms => {
      const s = m.material as unknown as { map: Texture | null; emissiveMap: Texture | null };
      for (const t of [s.map, s.emissiveMap]) {
        if (!t) continue;
        t.colorSpace = SRGBColorSpace;
        t.anisotropy = aniso;
        t.minFilter = LinearMipmapLinearFilter;
        t.generateMipmaps = true;
      }
      return { uMap: { value: s.map }, uChange: { value: s.emissiveMap } };
    };
    const put = (m: Mesh, material: ShaderMaterial, order = 0) => {
      m.material = material;
      m.renderOrder = order;
      m.frustumCulled = false;
      this.scene.add(m);
      return m;
    };

    const stone = get('Aqueduct_static');
    put(stone, this.mat(glsl.plainVert, glsl.masonryFrag, maps(stone), { side: DoubleSide }));
    const ground = get('Ground_low');
    put(ground, this.mat(glsl.plainVert, glsl.groundFrag, maps(ground)));
    const plinth = get('Plinth');
    put(plinth, this.mat(glsl.plainVert, glsl.plinthFrag, maps(plinth)));
    const floor = get('Floor');
    put(floor, this.mat(glsl.plainVert, glsl.floorFrag, maps(floor), { transparent: true, premultipliedAlpha: true, depthWrite: false }), -1);

    let shared: Uniforms | null = null;
    for (const [name, rows] of Object.entries(moves as Record<string, number[][]>)) {
      const m = get(name);
      shared ??= maps(m);
      const placed = { value: 0 };
      put(m, this.mat(glsl.plainVert, glsl.moverFrag, { ...shared, uPlaced: placed }));
      const wall = !/^(Voussoir|Keystone)/.test(name);
      this.movers.push({ ob: m, rows, wall, placed, fallen: FALLEN[name] });
    }

    await yieldTask();
    await this.plants(get);
    await yieldTask();
    this.water(get('Pool'));
    await yieldTask();
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  private async plants(get: (n: string) => Mesh) {
    const kind = (at: string, model: string, share: number, low: number[], high: number[], opt: { wind?: number; shade?: number; growing?: boolean; part?: [number, number] } = {}) => {
      const src = get(at).geometry;
      const pos = src.getAttribute('position');
      const a = src.getAttribute('_a') as unknown as { array: Float32Array };
      const b = src.getAttribute('_b') as unknown as { array: Float32Array };
      const [part, parts] = opt.part ?? [0, 1];
      const total = Math.floor(pos.count * share);
      const pick: number[] = [];
      for (let i = part; i < total; i += parts) pick.push(i);
      const gather = (arr: ArrayLike<number>) => {
        const out = new Float32Array(pick.length * 3);
        for (let k = 0; k < pick.length; k++) {
          const i = pick[k] * 3;
          const o = k * 3;
          out[o] = arr[i];
          out[o + 1] = arr[i + 1];
          out[o + 2] = arr[i + 2];
        }
        return new InstancedBufferAttribute(out, 3);
      };
      const base = get(model).geometry;
      const g = new InstancedBufferGeometry();
      g.index = base.index;
      for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, base.getAttribute(n));
      g.setAttribute('aAt', gather(pos.array));
      g.setAttribute('aA', gather(a.array));
      g.setAttribute('aB', gather(b.array));
      g.instanceCount = pick.length;
      const material = this.mat(glsl.plantVert, glsl.plantFrag, {
        uLow: { value: new Vector3(...low) }, uHigh: { value: new Vector3(...high) }, uYoung: { value: new Vector3(0.24, 0.3, 0.06) },
        uWind: { value: opt.wind ?? 0 }, uShade: { value: opt.shade ?? 0.45 }, uGrowing: { value: opt.growing ? 1 : 0 },
      }, { side: DoubleSide });
      const m = new Mesh(g, material);
      m.frustumCulled = false;
      this.scene.add(m);
    };
    const share = 1; // aquaedukt-klein-v2.glb already ships the 60% subset
    for (let i = 0; i < 3; i++) {
      kind('at_wheat', `wheat_${i}_m`, share, [0.56, 0.35, 0.11], [0.9, 0.69, 0.32], { wind: 0.35, shade: 0.42, growing: true, part: [i, 3] });
      await yieldTask();
    }
    kind('at_cypress', 'cypress_m', 1, [0.06, 0.115, 0.045], [0.12, 0.2, 0.075], { wind: 0.018, shade: 0.4, growing: true });
    kind('at_bush', 'bush_m', 1, [0.055, 0.11, 0.04], [0.13, 0.2, 0.07], { shade: 0.4 });
    await yieldTask();
    kind('at_grass', 'grass_m', share, [0.12, 0.16, 0.035], [0.3, 0.3, 0.09], { wind: 0.6 });
    kind('at_dry', 'dry_m', 1, [0.38, 0.25, 0.1], [0.6, 0.44, 0.2], { wind: 0.4 });
    await yieldTask();
    kind('at_twig', 'twig_m', 1, [0.2, 0.12, 0.06], [0.34, 0.21, 0.11]);
    kind('at_pebble', 'pebble_m', share, [0.42, 0.34, 0.24], [0.62, 0.52, 0.38], { shade: 1 });
  }

  private water(pool: Mesh) {
    const clear = { transparent: true, premultipliedAlpha: true, depthWrite: false };
    // The stream ends exactly at the lip, with the same row of points the fall begins with: no gap and no overlap.
    const across = 18;
    const stream = this.mat(glsl.channelVert, glsl.channelFrag, {}, clear);
    const skin = (from: number, to: number) => {
      const g = new PlaneGeometry(to - from, 0.776, Math.ceil((to - from) * (this.small ? 17.2 : 32.8)), across).translate((from + to) / 2, 0, 0);
      const x = g.getAttribute('position');
      for (let i = 0; i < x.count; i++) for (const end of [from, to]) if (Math.abs(x.getX(i) - end) < 1e-4) x.setX(i, end);
      return this.add(new Mesh(g, stream), 2);
    };
    skin(-6.394, LIP);
    this.span = skin(LIP, -LIP);
    skin(-LIP, 6.394);
    pool.material = this.mat(glsl.plainVert, glsl.poolFrag, {}, clear);
    this.add(pool, 1);

    const [n, m] = [56, across];
    const at: number[] = [];
    const ix: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) at.push((i / n) * Math.sqrt(3.02), (j / m) * 2 - 1, 0); // even steps in time, so the bend at the lip is fine
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j;
      ix.push(a, a + 1, a + m + 2, a, a + m + 2, a + m + 1);
    }
    const sheet = new BufferGeometry();
    sheet.setAttribute('position', new Float32BufferAttribute(at, 3));
    sheet.setIndex(ix);
    for (const back of [1, 0]) {
      const f = new Mesh(sheet, this.mat(glsl.fallVert, glsl.fallFrag, { uBack: { value: back } }, { ...clear, side: DoubleSide }));
      this.pour.push(this.add(f, 4 - back));
    }
    const drops = this.small ? 90 : 220;
    const seed = new Float32Array(drops * 4).map((_, i) => (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1).map(Math.abs);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(new Float32Array(drops * 3), 3));
    g.setAttribute('aSeed', new Float32BufferAttribute(seed, 4));
    const spray = new Points(g, this.mat(glsl.sprayVert, glsl.sprayFrag, {}, clear));
    this.pour.push(this.add(spray as unknown as Mesh, 5));
  }

  private add(m: Mesh, order: number) {
    m.renderOrder = order;
    m.frustumCulled = false;
    this.scene.add(m);
    return m;
  }

  /**
   * Quick ways back: the wall stays closed until the channel has run dry, then the stones catch up with the camera.
   * On every other way they follow it directly.
   */
  private works(s: Story, dt: number): Story {
    const now = this.now;
    const dry = this.shared.uLevel.value < 0.03;
    if (now.wall >= WALL_DONE && s.wall < WALL_DONE && !dry) this.late = true;
    if (!this.late) return Object.assign(now, s);
    const go = (cur: number, to: number, speed: number) => (cur < to ? Math.min(to, cur + speed * dt) : Math.max(to, cur - speed * dt));
    if (now.wall < WALL_DONE || dry || s.wall >= WALL_DONE) {
      // Down: wall, arch, row on the ground. Up again: the other way round.
      const { wall, ring, order } = now;
      if (ring >= RING_DONE) now.wall = go(wall, s.wall, 48);
      if (wall <= WALL_OPEN && order >= 1) now.ring = go(ring, s.ring, 75);
      if (ring <= RING_OPEN) now.order = go(order, s.order, 2.6);
      this.late = now.wall !== s.wall || now.ring !== s.ring || now.order !== s.order;
    }
    return Object.assign(now, { dusk: s.dusk, supply: s.supply && (!this.late || s.wall >= WALL_DONE) });
  }

  /** Everything that follows the camera stop directly. */
  private stones(s: Story) {
    let n = 0;
    for (const m of this.movers) {
      const c = clamp(s[m.wall ? 'wall' : 'ring'], 0, 59);
      const i = Math.min(58, Math.floor(c));
      const f = c - i;
      const [a, b] = [m.rows[i], m.rows[i + 1]];
      const v = a.map((x, k) => x + (b[k] - x) * f);
      let yaw = 0;
      if (m.fallen) {
        // One after the other they are picked up, turned the same way and set down in the row.
        const t = smooth(n * 0.085, n * 0.085 + 0.49, s.order);
        m.fallen.forEach((x, k) => { if (k < 5) v[k] = k < 2 ? x + (v[k] - x) * t : v[k] + x * (1 - t); });
        yaw = m.fallen[5] * (1 - t);
        v[2] += 0.5 * Math.sin(Math.PI * t);
        this.shared.uStones.value[n++].set(v[0], v[1], yaw, Math.max(0, 1 - 1.6 * Math.sin(Math.PI * t)));
      }
      m.ob.position.set(v[0], v[1], v[2]);
      m.ob.rotation.set(v[3], v[4], v[5]);
      if (yaw) m.ob.quaternion.premultiply(this.turn.setFromAxisAngle(this.camera.up, yaw)); // turned on the ground, not on its own axis
      m.placed.value = smooth(43.5, WALL_DONE, s.wall); // the light of the finished work, once every joint is covered
    }
    const u = this.shared;
    u.uLoose.value = 1 - smooth(0.62, 1, s.order);
    u.uRow.value = Math.max(smooth(7.5, 16, s.ring), u.uLoose.value);
    u.uStack.value = smooth(30, 42, s.wall);
    u.uRepaired.value = 0.35 * smooth(20, 35, s.ring) + 0.65 * smooth(34, WALL_DONE, s.wall);
    u.uGap.value = s.wall >= WALL_DONE ? 0 : 1;
    u.uDusk.value = s.dusk;
  }

  /** Water and plants jump to where they come to rest for this story. */
  settle(s: Story) {
    const u = this.shared;
    const closed = s.wall >= WALL_DONE;
    this.now = { ...s };
    this.late = false;
    u.uGap.value = closed ? 0 : 1;
    u.uLevel.value = s.supply ? 1 : 0;
    u.uFront.value = s.supply ? (closed ? X_OUT : LIP + 0.4) : X_IN;
    u.uHead.value = s.supply && !closed ? 1.3 : 0;
    u.uTail.value = 0;
    u.uFlow.value = u.uSplash.value = s.supply && !closed ? 1 : 0;
    u.uGrow.value = u.uGrown.value = s.supply && closed ? 1 : 0;
  }

  /** The water runs in its own time, so a stop is reached first and the water arrives after it. */
  private flow(s: Story, dt: number) {
    const u = this.shared;
    const closed = u.uGap.value === 0;
    const go = (cur: number, to: number, speed: number) => (cur < to ? Math.min(to, cur + speed * dt) : Math.max(to, cur - speed * dt));
    if (s.supply) {
      if (u.uLevel.value < 0.03 && u.uFront.value > X_IN + 0.1) u.uFront.value = X_IN;
      u.uLevel.value = go(u.uLevel.value, 1, u.uFront.value > X_IN + 0.8 ? 1.1 : 0.7);
      const end = closed ? X_OUT : LIP + 0.4;
      u.uFront.value = u.uFront.value > end ? end : go(u.uFront.value, end, 6.4);
    } else {
      u.uLevel.value = go(u.uLevel.value, 0, closed ? 1.3 : 0.55);
    }
    const pouring = !closed && u.uFront.value > LIP && u.uLevel.value > 0.16;
    if (pouring) {
      if (u.uTail.value > 0) { u.uTail.value = 0; u.uHead.value = 0; }
      u.uHead.value = go(u.uHead.value, 1.3, 0.55 + u.uHead.value * 2.4);
    } else if (u.uHead.value > 0) {
      u.uTail.value = go(u.uTail.value, 1.4, 0.4 + u.uTail.value * 2.4);
      if (u.uTail.value >= 1.4) { u.uTail.value = 0; u.uHead.value = 0; }
    }
    u.uFlow.value = go(u.uFlow.value, pouring ? clamp(u.uLevel.value * 1.25) : 0.35, 1.6);
    const hit = u.uHead.value >= 1 && u.uTail.value < 0.9 ? u.uFlow.value : 0;
    u.uSplash.value = go(u.uSplash.value, hit, hit > u.uSplash.value ? 3 : 1.1);
    const wet = closed && s.supply && u.uFront.value > 0.4;
    u.uGrow.value = u.uGrown.value = go(u.uGrow.value, wet ? 1 : 0, wet ? 0.55 : 0.8);
    u.uTravel.value += dt * 1.15 * Math.max(0.25, u.uLevel.value);
    for (const m of this.pour) m.visible = u.uHead.value > 0 || u.uSplash.value > 0.01;
  }

  /** Is the water still on its way? Used by the tests and to know when a still picture can be taken. */
  get calm() {
    const u = this.shared;
    if (this.late) return false;
    return u.uGap.value === 0 ? u.uFront.value >= X_OUT && u.uGrow.value >= 1 : u.uLevel.value === 1 || (u.uLevel.value === 0 && u.uHead.value === 0);
  }

  resize(w: number, h: number, dpr: number) {
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.getDrawingBufferSize(this.shared.uWindow.value);
    this.camera.aspect = w / h;
    this.shared.uSize.value = h * dpr * 1.9;
  }

  place(p: Pose) {
    const c = this.camera;
    c.position.set(p.at[0], p.at[1], p.at[2]);
    c.lookAt(this.look.set(p.to[0], p.to[1], p.to[2]));
    // `fov` spans the shorter side of the window, so the subject keeps its size in every shape.
    const half = Math.tan((p.fov * Math.PI) / 360);
    c.fov = (Math.atan(c.aspect >= 1 ? half : half / c.aspect) * 360) / Math.PI;
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] = -p.shift[0];
    c.projectionMatrix.elements[9] = -p.shift[1];
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
    this.shared.uHaze.value.fromArray(p.haze);
  }

  /** Where a point of the scene stands in the window, 0..1. */
  project(p: readonly number[]) {
    const v = new Vector3(p[0], p[1], p[2]).project(this.camera);
    return [(v.x + 1) / 2, (1 - v.y) / 2] as const;
  }

  draw(story: Story, time: number, dt: number) {
    this.shared.uTime.value = time;
    const s = this.works(story, dt);
    this.stones(s);
    this.flow(s, dt);
    this.span.visible = this.shared.uGap.value === 0;
    this.renderer.render(this.scene, this.camera);
  }

  get triangles() {
    return this.renderer.info.render.triangles;
  }

  dispose() {
    this.renderer.dispose();
  }
}
