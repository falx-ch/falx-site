/** The aqueduct as a live 3D scene: baked light on stone and earth, live water, plants and moving stones. */
import {
  BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene,
  ShaderMaterial, Texture, Vector3, WebGLRenderer, DoubleSide, Vector2, Vector4, SRGBColorSpace, LinearMipmapLinearFilter, type IUniform, type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/examples/jsm/loaders/DRACOLoader.js';
import moves from './moves.json';
import * as glsl from './shaders';
import type { Pose } from './stops';

type Uniforms = Record<string, IUniform>;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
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
  /** 0 = day, 1 = dusk. */
  dusk: number;
}

const WALL_DONE = 47.6;
const X_IN = -6.6;
const X_OUT = 6.7;
const LIP = -1.21;

export class World {
  readonly renderer: WebGLRenderer;
  readonly camera = new PerspectiveCamera(30, 1, 0.05, 160);
  private scene = new Scene();
  private shared = {
    uTime: { value: 0 }, uDusk: { value: 0 }, uRepaired: { value: 0 }, uGrow: { value: 0 }, uGrown: { value: 0 }, uRow: { value: 0 }, uStack: { value: 0 },
    uLevel: { value: 1 }, uGap: { value: 1 }, uFront: { value: X_OUT }, uTravel: { value: 0 }, uFlow: { value: 1 }, uHead: { value: 1.3 }, uTail: { value: 0 }, uSplash: { value: 1 }, uSize: { value: 800 },
    uHaze: { value: new Vector4() }, uWindow: { value: new Vector2(1, 1) },
  } satisfies Uniforms;
  private movers: { ob: Object3D; rows: number[][]; wall: boolean; placed: IUniform }[] = [];
  private pour: Mesh[] = [];
  private small: boolean;
  private look = new Vector3();

  constructor(canvas: HTMLCanvasElement, small: boolean) {
    this.small = small;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.camera.up.set(0, 0, 1);
  }

  private mat(vertexShader: string, fragmentShader: string, extra: Uniforms = {}, more: Record<string, unknown> = {}) {
    return new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...this.shared, ...extra }, ...more });
  }

  async load(url: string) {
    const draco = new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG);
    const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(url);
    draco.dispose();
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
      this.movers.push({ ob: m, rows, wall, placed });
    }

    this.plants(get);
    this.water(get('Pool'));
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  private plants(get: (n: string) => Mesh) {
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
        pick.forEach((i, k) => out.set([arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]], k * 3));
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
    const share = this.small ? 0.6 : 1;
    for (let i = 0; i < 3; i++) kind('at_wheat', `wheat_${i}_m`, share, [0.56, 0.35, 0.11], [0.9, 0.69, 0.32], { wind: 0.35, shade: 0.42, growing: true, part: [i, 3] });
    kind('at_cypress', 'cypress_m', 1, [0.06, 0.115, 0.045], [0.12, 0.2, 0.075], { wind: 0.018, shade: 0.4, growing: true });
    kind('at_bush', 'bush_m', 1, [0.055, 0.11, 0.04], [0.13, 0.2, 0.07], { shade: 0.4 });
    kind('at_grass', 'grass_m', share, [0.12, 0.16, 0.035], [0.3, 0.3, 0.09], { wind: 0.6 });
    kind('at_dry', 'dry_m', 1, [0.38, 0.25, 0.1], [0.6, 0.44, 0.2], { wind: 0.4 });
    kind('at_twig', 'twig_m', 1, [0.2, 0.12, 0.06], [0.34, 0.21, 0.11]);
    kind('at_pebble', 'pebble_m', share, [0.42, 0.34, 0.24], [0.62, 0.52, 0.38], { shade: 1 });
  }

  private water(pool: Mesh) {
    const clear = { transparent: true, premultipliedAlpha: true, depthWrite: false };
    const skin = new PlaneGeometry(12.788, 0.776, this.small ? 220 : 420, 10);
    this.add(new Mesh(skin, this.mat(glsl.channelVert, glsl.channelFrag, {}, clear)), 2);
    pool.material = this.mat(glsl.plainVert, glsl.poolFrag, {}, clear);
    this.add(pool, 1);

    const [n, m] = [48, 18];
    const at: number[] = [];
    const ix: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) at.push((i / n) ** 1.6, (j / m) * 2 - 1, 0);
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

  /** Everything that follows the camera stop directly. */
  private stones(s: Story) {
    for (const m of this.movers) {
      const c = clamp(s[m.wall ? 'wall' : 'ring'], 0, 59);
      const i = Math.min(58, Math.floor(c));
      const f = c - i;
      const [a, b] = [m.rows[i], m.rows[i + 1]];
      const v = a.map((x, k) => x + (b[k] - x) * f);
      m.ob.position.set(v[0], v[1], v[2]);
      m.ob.rotation.set(v[3], v[4], v[5]);
      m.placed.value = smooth(43.5, WALL_DONE, s.wall); // the light of the finished work, once every joint is covered
    }
    const u = this.shared;
    u.uRow.value = smooth(7.5, 16, s.ring);
    u.uStack.value = smooth(30, 42, s.wall);
    u.uRepaired.value = 0.35 * smooth(20, 35, s.ring) + 0.65 * smooth(34, WALL_DONE, s.wall);
    u.uGap.value = s.wall >= WALL_DONE ? 0 : 1;
    u.uDusk.value = s.dusk;
  }

  /** Water and plants jump to where they come to rest for this story. */
  settle(s: Story) {
    const u = this.shared;
    const closed = s.wall >= WALL_DONE;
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
      u.uFront.value = u.uFront.value > end ? end : go(u.uFront.value, end, 5.4);
    } else {
      u.uLevel.value = go(u.uLevel.value, 0, 0.55);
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
    const wet = closed && s.supply && u.uFront.value > 1.5;
    u.uGrow.value = u.uGrown.value = go(u.uGrow.value, wet ? 1 : 0, wet ? 0.36 : 0.8);
    u.uTravel.value += dt * 1.15 * Math.max(0.25, u.uLevel.value);
    for (const m of this.pour) m.visible = u.uHead.value > 0 || u.uSplash.value > 0.01;
  }

  /** Is the water still on its way? Used by the tests and to know when a still picture can be taken. */
  get calm() {
    const u = this.shared;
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
    this.stones(story);
    this.flow(story, dt);
    this.renderer.render(this.scene, this.camera);
  }

  get triangles() {
    return this.renderer.info.render.triangles;
  }

  dispose() {
    this.renderer.dispose();
  }
}
