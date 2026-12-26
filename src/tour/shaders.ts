/** Shared shader code. The scene lives in Blender's axes: x along the channel, -y towards the visitor, z up. */

/** Light and colour response, the same for baked and live surfaces, so nothing looks pasted in. */
export const finish = /* glsl */ `
uniform float uDusk; uniform vec4 uHaze; uniform vec2 uWindow;
vec3 agx(vec3 c) {
  const mat3 IN = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 OUT = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  c = IN * max(c, vec3(1e-6));
  c = clamp((log2(c) + 12.47393) / 16.5, 0., 1.);
  vec3 a = c * c, b = a * a;
  c = 15.5 * b * a - 40.14 * b * c + 31.96 * b - 6.868 * a * c + .4298 * a + .1191 * c - .00232;
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = pow(max(c, 0.), vec3(1.22)) * 1.06;
  c = l + (c - l) * 1.12;
  return clamp(OUT * c, 0., 1.);
}
/** Evening comes in two steps: first the low golden sun, then the blue of the last light. glow is what the last sun still reaches. */
vec3 finish(vec3 c, vec3 glow) {
  float l = dot(c, vec3(.3, .55, .15)), gold = smoothstep(0., .42, uDusk), night = smoothstep(.34, 1., uDusk);
  c = mix(c, mix(vec3(l), c, .8) * vec3(1.02, .70, .43), gold * (1. - night));
  c = mix(c, mix(vec3(l), c, .5) * vec3(.115, .165, .30), night);
  return agx((c + glow * gold) * 1.62);
}
vec3 finish(vec3 c) { return finish(c, vec3(0.)); }
/** The low sun stands to the right: it catches edges and the sides of the piers, not the fronts. */
vec3 rim(vec3 c, vec3 p) {
  vec3 n = normalize(cross(dFdx(p), dFdy(p)));
  if (dot(n, cameraPosition - p) < 0.) n = -n;
  float low = smoothstep(.40, .92, dot(n, vec3(.86, -.30, .41))) + .16 * smoothstep(.6, 1., n.z);
  return c * vec3(1.25, .56, .20) * low * mix(.35, 1., smoothstep(.2, 2.6, p.z));
}
/** Light haze towards the copy: the scene runs out into the page behind it. x left, y right, z below, w how far it reaches. */
/** Deep corners of the baked earth: bounced light from the bright field, no burnt patches. */
vec3 lift(vec3 c) { float l = dot(c, vec3(.3, .55, .15)); return c + vec3(.150, .108, .062) * (1. - smoothstep(0., .24, l)); }
float clear() {
  vec2 q = gl_FragCoord.xy / uWindow;
  float l = uHaze.x * (1. - smoothstep(uHaze.w - .22, uHaze.w + .24, q.x));
  float r = uHaze.y * (1. - smoothstep(uHaze.w - .09, uHaze.w + .20, 1. - q.x));
  float b = uHaze.z * (1. - smoothstep(uHaze.w - .10, uHaze.w + .12, q.y));
  return (1. - l) * (1. - r) * (1. - b);
}`;

export const noise = /* glsl */ `
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return vnoise(p) * .55 + vnoise(p * 2.13 + 7.1) * .3 + vnoise(p * 4.31 + 3.7) * .15; }`;

/** Stone at the water's edge is wet: darker and richer up to a hand's breadth above the surface. */
const wet = /* glsl */ `
uniform float uLevel, uGap, uFront;
vec3 wet(vec3 c, vec3 p) {
  float line = 2.742 + .203 * uLevel, up = p.z - line;
  float k = (1. - smoothstep(.012, .050, up + .012 * sin(p.x * 23.) * sin(p.x * 7.3))) * step(2.6, p.z) * (1. - smoothstep(.40, .43, abs(p.y))) * step(p.x, uFront) * smoothstep(.1, .5, uLevel);
  if (uGap > .5 && p.x > -1.2) k = 0.;
  return mix(c, c * c * vec3(.62, .60, .58) + c * vec3(.16, .17, .18), k);
}`;

export const plainVert = /* glsl */ `
varying vec2 vUv; varying vec3 vPos;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** Baked light: one picture for the broken state, one map for what the repair changes. */
export const masonryFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uRepaired; varying vec2 vUv; varying vec3 vPos; ${finish} ${wet}
void main() {
  vec3 c = texture2D(uMap, vUv).rgb * 1.25 * mix(vec3(1.), texture2D(uChange, vUv).rgb * 4., uRepaired);
  if (!gl_FrontFacing) c *= .42; // seen through an open joint: the dark inside of the wall
  c = wet(c, vPos);
  gl_FragColor = vec4(finish(c, uDusk > 0. ? rim(c, vPos) : vec3(0.)), 1.) * clear();
}`;

export const moverFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uPlaced; varying vec2 vUv; varying vec3 vPos; ${finish} ${wet}
void main() {
  vec3 c = wet(mix(texture2D(uMap, vUv).rgb, texture2D(uChange, vUv).rgb, uPlaced) * 1.25, vPos);
  gl_FragColor = vec4(finish(c, uDusk > 0. ? rim(c, vPos) : vec3(0.)), 1.) * clear();
}`;

export const groundFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uRepaired, uGrown, uRow, uStack, uLoose; uniform vec4 uStones[7]; varying vec2 vUv; varying vec3 vPos; ${finish}
void main() {
  float near = (1. - smoothstep(-.95, -.62, vPos.y));
  float k = mix(uRepaired, uRow, near * smoothstep(1.1, 1.4, vPos.x) * (1. - smoothstep(4.15, 4.35, vPos.x)));
  k = mix(k, uStack, near * smoothstep(4.15, 4.35, vPos.x));
  k = mix(k, uGrown, smoothstep(1.0, 2.2, vPos.x) * (1. - near) * .7);
  // The baked shade of the new wheat only shows once the wheat stands there.
  vec3 before = texture2D(uMap, vUv).rgb, after = texture2D(uChange, vUv).rgb;
  float bare = (1. - uGrown) * smoothstep(.6, 1.1, vPos.x) * (1. - smoothstep(.45, .75, abs(vPos.y)) * step(0., vPos.y));
  after = mix(after, max(after, vec3(.46, .35, .23)), bare);
  vec3 c = lift(mix(before, after, k) * 1.25);
  // Straight from above the eye looks between the stalks: the ground glows with the light of the field.
  float above = smoothstep(.80, .97, normalize(cameraPosition - vPos).z) * mix(1., uGrown, step(.6, vPos.x));
  c = mix(c, c * vec3(1.40, 1.30, 1.05) + vec3(.150, .100, .035), above * smoothstep(1.0, 1.7, abs(vPos.x)));
  if (uLoose > 0. && vPos.y < -.4 && vPos.x > .6) { // soft shade under the stones that lie about
    float dark = 0.;
    for (int i = 0; i < 7; i++) {
      vec2 d = vPos.xy - uStones[i].xy - vec2(.05, .07); float co = cos(uStones[i].z), si = sin(uStones[i].z);
      vec2 b = abs(mat2(co, -si, si, co) * d) - vec2(.17, .50);
      dark = max(dark, (1. - smoothstep(-.06, .22, length(max(b, 0.)) + min(max(b.x, b.y), 0.))) * uStones[i].w);
    }
    c *= mix(vec3(1.), vec3(.34, .33, .36), dark * uLoose);
  }
  gl_FragColor = vec4(finish(c), 1.) * clear();
}`;

export const plinthFrag = /* glsl */ `
uniform sampler2D uMap; varying vec2 vUv; ${finish}
varying vec3 vPos;
void main() { vec3 c = texture2D(uMap, vUv).rgb * 1.25 * mix(1., .55, uDusk); gl_FragColor = vec4(finish(c, uDusk > 0. ? rim(c, vPos) : vec3(0.)), 1.) * clear(); }`;

export const floorFrag = /* glsl */ `
uniform sampler2D uMap; varying vec2 vUv; ${finish} ${noise}
void main() {
  // Eight soft looks at a coarser copy of the picture: no blocks from its compression, no steps in the shade.
  float open = 0., turn = 6.28 * hash(gl_FragCoord.xy); vec2 e = min(vUv, 1. - vUv);
  for (int i = 0; i < 8; i++) { float t = turn + float(i) * 2.4; open += textureLod(uMap, vUv + vec2(cos(t), sin(t)) * .013 * sqrt((float(i) + .5) / 8.), 2.5).r; }
  float a = max(0., (1. - open / 8.) * 1.06 - .06 + (hash(gl_FragCoord.yx) - .5) * .008) * smoothstep(0., .22, min(e.x, e.y)) * mix(.62, .5, uDusk); vec3 c = mix(vec3(.16, .17, .24), vec3(0., .01, .04), uDusk); gl_FragColor = vec4(c * a, a) * clear(); }`;

export const plantVert = /* glsl */ `
attribute vec3 aAt, aA, aB;
uniform float uTime, uGrow, uRepaired, uWind, uGrowing;
varying float vH, vTint, vLit, vYoung, vEar, vSun, vAbove;
void main() {
  float g = 1.;
  if (uGrowing > .5 && aAt.x > .6) { float k = clamp((uGrow * 1.45 - aA.z) / .45, 0., 1.); g = k * k * (3. - 2. * k); }
  float s = aA.x * g, c = cos(aA.y), n = sin(aA.y);
  vec3 p = position * s; p.xy = mat2(c, n, -n, c) * p.xy;
  vec3 nn = normal; nn.xy = mat2(c, n, -n, c) * nn.xy;
  float h = max(0., position.z);
  float gust = sin(aAt.x * 1.3 + aAt.y * .9 - uTime * 1.25) * .6 + sin(aAt.x * 3.1 - aAt.y * 2.3 - uTime * 2.1) * .3 + sin(uTime * 3.3 + aA.y * 6.) * .18;
  p.x += (gust + .35) * uWind * h * h * s; p.y += gust * uWind * .4 * h * h * s;
  vAbove = smoothstep(.80, .97, normalize(cameraPosition - aAt).z);
  vH = uv.x; vEar = 1. - uv.y; vTint = aB.x; vLit = mix(aB.y, aB.z, uRepaired); vYoung = g;
  vSun = dot(normalize(nn + vec3(0., 0., .35)), normalize(vec3(-.26, -.57, .78)));
  vec4 w = vec4(aAt + p, 1.);
  if (g < .004) w.z = -50.;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * w;
}`;

export const plantFrag = /* glsl */ `
uniform vec3 uLow, uHigh, uYoung; uniform float uShade; varying float vH, vTint, vLit, vYoung, vEar, vSun, vAbove; ${finish}
void main() {
  vec3 c = mix(uLow, uHigh, clamp(vTint, 0., 1.));
  c = mix(uYoung, c, smoothstep(.35, .95, vYoung));
  c *= mix(vec3(uShade) * vec3(1., .95, .85), vec3(1.), smoothstep(0., .8, vH)) * (1. + .22 * vEar);
  float sun = .26 + .80 * clamp(vLit, 0., 1.1); // the sky still reaches the deepest shade
  vec3 light = mix(vec3(.62, .70, .86), vec3(1.10, 1.03, .92), smoothstep(.25, .9, sun)) * sun;
  gl_FragColor = vec4(finish(c * light * (.62 + .62 * max(vSun, -.35)) * (1. + .35 * vAbove), c * vec3(1.1, .50, .18) * .34 * smoothstep(.35, 1., vH) * sun), 1.) * clear();
}`;

/* ---------------------------------------------------------------- water */

/** Sky and sun as the water sees them: a bright studio with one warm key light, in the evening the glow over the horizon. */
const waterLight = /* glsl */ `
uniform float uTime;
const vec3 SUN = vec3(-.26, -.57, .78);
/** Smooth noise that also knows its own slope: x = height, yz = slope. */
vec3 wave(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.), d = 30. * f * f * (f * (f - 2.) + 1.);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), e = hash(i + vec2(1, 1)), k = a - b - c + e;
  return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * (vec2(b - a, c - a) + k * u.yx));
}
/** One layer of ripples, left out where it would be finer than the picture. */
vec3 layer(vec2 q, vec2 f, vec2 move, float high, float px) {
  vec3 w = wave(q * f + move); float seen = (1. - smoothstep(.22, .62, px * max(f.x, f.y * .6)));
  return vec3((w.x - .5) * high, w.yz * f * high) * seen;
}
/** The net of light that ripples throw on the ground below them. */
float caustic(vec2 p, float t) {
  p = mod(p, 6.28318) - 250.; vec2 i = p; float c = 1.;
  for (int n = 0; n < 4; n++) {
    float k = t * (1. - 3.5 / float(n + 1));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 200. / length(vec2(p.x, p.y) / max(abs(vec2(sin(i.x + k), cos(i.y + k))), vec2(1e-4)));
  }
  return min(pow(abs(1.17 - pow(c / 4., 1.4)), 8.), 4.);
}
vec3 sky(vec3 r) {
  vec3 day = mix(vec3(.34, .52, .74), vec3(.94, 1.0, 1.07), smoothstep(.05, .85, r.z));
  return day;
}
/** Reflected sky, the sun on the crests and, in the evening, the warm band over the horizon. */
vec3 shine(vec3 body, vec3 n, vec3 up, vec3 v, out vec3 glow) {
  float f = .025 + .55 * pow(1. - clamp(dot(n, v), 0., 1.), 5.);
  vec3 r = reflect(-v, n), flat_ = reflect(-v, up), rs = reflect(-v, normalize(n + up * .35)); // up: the way the water faces without its ripples
  // The sun is drawn half way towards the mirrored view, so its glitter is found from every stop.
  vec3 s = normalize(normalize(SUN) + flat_ * .9);
  float g = max(dot(rs, s), 0.), spark = pow(g, 260.) * .36 + pow(g, 60.) * .13; // soft gleams on the backs of the ripples, no white dots
  glow = vec3(1.25, .50, .16) * (f * .30 * (1. - smoothstep(.1, .75, r.z)) + .012) + vec3(1.3, .72, .34) * spark * .30;
  return mix(body, sky(r), f) + vec3(1., .97, .90) * spark;
}`;

/** The skin of the stream. The fall begins on the same line with the same heights, so there is no joint between the two. */
const surface = /* glsl */ `
uniform float uLevel, uGap, uTime;
float surface(vec2 p) {
  float lip = smoothstep(-1.75, -1.21, p.x) * step(p.x, -1.0) * uGap, e = uLevel;
  return 2.742 + .203 * e * (1. - .30 * lip * e) - .012 * (1. - e)
    + (sin(p.x * 9. - uTime * 5.) * .0022 + sin(p.x * 17. + p.y * 11. - uTime * 7.4) * .0013) * e;
}`;

/**
 * The look of running water, for the stream and the fall alike. at: place along and across the stream; past the lip the
 * way along goes on as the water would have run on level ground, so the ripples travel over the edge and are drawn out by the fall.
 * t, up: along the water and out of it. pull: how much the fall has drawn it out. drop: 0 in the channel, 1 well below the lip.
 * thin: 0 for deep water, 1 for a clear sheet with nothing but air behind it.
 */
const current = /* glsl */ `
uniform float uTravel;
struct Water { vec3 c, glow; float shore, foam, fold; };
Water current(vec2 at, vec3 t, vec3 up, vec3 v, float pull, float drop, float thin, float lip, float px) {
  Water o; float side = abs(at.y);
  // The stream is quick in the middle and held back by the walls; the ripples bend with it.
  vec2 q = vec2(at.x - uTravel, at.y);
  q.x += side * side * 1.5;
  vec3 slow = wave(q * vec2(1.7, 4.2));
  q += (slow.yz * .035 - .02) * vec2(1., .5);
  vec3 w = layer(q, vec2(3.4, 9.), vec2(-uTime * .5, uTime * .23), .040, px)
    + layer(q, vec2(8.3, 17.), vec2(-uTime * 1.3, -uTime * .5), .0200, px)
    + layer(q, vec2(19., 31.), vec2(-uTime * 2.4, uTime * 1.1), .0095, px)
    + layer(q, vec2(43., 59.), vec2(-uTime * 4.2, -uTime * 1.9), .0030, px);
  // Falling water is drawn into cords: long folds across the sheet that catch the sky and the sun like the ripples above.
  vec3 cord = vec3(0.);
  if (drop > 0.) cord = (wave(q * vec2(1.3, 15.)) - vec3(.5, 0., 0.)) + .45 * (wave(q * vec2(2.9, 37.) + 5.) - vec3(.5, 0., 0.));
  w.yz = w.yz * (1. + .5 * drop) + vec2(0., cord.z * .34) * drop;
  vec3 n = normalize(up - t * w.y * pull - vec3(0., 1., 0.) * w.z);
  // Depth: deep blue in the middle, clear and light over the stone at the sides.
  float shore = smoothstep(.17, .385, side + w.x * .9 + (slow.x - .5) * .05);
  shore = mix(shore, shore * .35 + .30 * smoothstep(-.1, .6, cord.x), drop); // no stone below the fall: light comes through where it is thin
  vec3 body = mix(vec3(.003, .082, .235), vec3(.070, .345, .420), shore);
  body = mix(body, mix(vec3(.120, .345, .540), vec3(.330, .580, .710), clamp(shore + cord.x * .5 + .2, 0., 1.)), thin * .88); // little water, much air: pale and clear
  body *= 1. + clamp(dot(w.yz, vec2(.45, .95)), -.55, .9) * (1. - .5 * thin); // slopes towards the sun let more light through
  float net = caustic(q * vec2(5.6, 9.5) + w.yz * .25 + slow.x * 3., uTime * .75) * (1. - smoothstep(.016, .060, px));
  body += vec3(.30, .46, .44) * min(net, 1.5) * mix(.58, .86, shore) * mix(1., .55, drop);
  o.c = shine(body, n, up, v, o.glow);
  // Contact: a dark wet joint along the wall with a fine light rim on the water beside it. It ends with the wall.
  float joint = smoothstep(.366, .384, side + w.x * .25), brim = (1. - smoothstep(0., .012 + px, abs(side - .357 + w.x * .25)));
  float wall = 1. - smoothstep(0., .25, drop);
  o.c = mix(o.c, vec3(.020, .060, .075), joint * .75 * wall) + vec3(.62, .74, .76) * brim * .28 * wall;
  // Foam: a few flecks before the lip, torn open more and more on the way down.
  o.foam = 0.;
  if (lip > 0.) {
    float fleck = fbm(q * vec2(5., 22.)), tear = fbm(q * vec2(2.6, 11.) + 9.);
    o.foam = lip * smoothstep(.56, .80, fleck) * .45 * (1. - drop) + drop * smoothstep(.66 - .24 * drop, .92 - .20 * drop, tear * .5 + fleck * .3 + (cord.x + .7) * .15 + w.x * 1.2);
    // Fine threads of air, drawn out by the fall.
    float thread = vnoise(q * vec2(1.6, 46.)) * .6 + vnoise(q * vec2(2.7, 83.) + 3.) * .4;
    o.foam = max(o.foam, thin * .62 * smoothstep(.56, .80, thread) * (1. - smoothstep(.010, .030, px)));
  }
  o.shore = shore; o.fold = clamp(.5 + cord.x * .8, 0., 1.);
  return o;
}`;

export const channelVert = /* glsl */ `
varying vec3 vPos; ${surface}
void main() {
  vec3 p = position; p.z = surface(p.xy);
  vPos = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;

export const channelFrag = /* glsl */ `
uniform float uLevel, uGap, uFront; varying vec3 vPos; ${finish} ${noise} ${waterLight} ${current}
void main() {
  float px = sqrt(length(dFdx(vPos.xy)) * length(dFdy(vPos.xy))); // before anything is left out, so it is always defined
  float wob = (vnoise(vec2(vPos.y * 9., uTime * 1.6)) - .5) * .34 - abs(vPos.y) * .35;
  float ahead = vPos.x - (uFront + wob);
  if (ahead > 0. || (uGap > .5 && vPos.x > 0. && uFront < 1.3)) discard;
  float lip = uGap * smoothstep(-1.75, -1.215, vPos.x) * step(vPos.x, -1.);
  Water o = current(vPos.xy, vec3(1., 0., 0.), vec3(0., 0., 1.), normalize(cameraPosition - vPos), 1., 0., 0., lip, px);
  vec2 q = vec2(vPos.x - uTravel + vPos.y * vPos.y * 1.5, vPos.y);
  float froth = (1. - smoothstep(.0, .55, -ahead)) * smoothstep(.34, .62, fbm(q * vec2(7., 15.)) + .25 * (1. - smoothstep(0., .22, -ahead))) * step(uFront, 6.3);
  vec3 c = mix(o.c, vec3(.90, .95, .97), clamp(max(froth * .85 * (1. - lip), o.foam), 0., 1.));
  // At the lip the bed ends: there the water covers by itself, so what lies behind it draws no line.
  float alpha = smoothstep(.02, .16, uLevel) * mix(mix(.80, mix(.97, .74, o.shore), uLevel), .97, lip);
  vec3 g = finish(c, o.glow); gl_FragColor = vec4(g * alpha, alpha) * clear();
}`;

export const fallVert = /* glsl */ `
uniform float uBack; varying vec3 vPos, vAlong; varying vec2 vAt; ${surface}
void main() {
  // r grows with the time since the lip; the water keeps its pace along x and drops with the square of r.
  float r = position.x, u = position.y, s = r * r / 3.02, run = 1. + .102 * r;
  float x = -1.21 + .827 * r / run, y = u * .388, free = smoothstep(0., 1.2, r);
  vec3 p = vec3(x, y * (1. - .18 * smoothstep(0., 1.738, r)), surface(vec2(-1.21, y)) - r * r * .986);
  p.x += free * (sin(u * 7. + r * 8. - uTime * 9.) * .012 + sin(u * 17. - uTime * 13. + r * 14.) * .008) - uBack * free * .055;
  p.y += free * sin(r * 11. - uTime * 8. + u * 3.) * .009;
  vPos = p; vAt = vec2(r, y); vAlong = vec3(.827 / (run * run), 0., -1.972 * r);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;

export const fallFrag = /* glsl */ `
uniform float uFlow, uHead, uTail, uBack; varying vec3 vPos, vAlong; varying vec2 vAt; ${finish} ${noise} ${waterLight} ${current}
void main() {
  float r = vAt.x, s = r * r / 3.02, u = vAt.y / .388, run = 1. + .102 * r, drop = smoothstep(0., 1.25, r), thin = smoothstep(0., 1.05, r);
  vec2 at = vec2(-1.21 + .827 * r / run, vAt.y);
  float px = sqrt(length(dFdx(at)) * length(dFdy(at)));
  float rag = (vnoise(vec2(u * 8., uTime * 2.)) - .5) * .30;
  if (s > uHead + rag * uHead || s < uTail + rag * step(.001, uTail)) discard;
  vec3 t = normalize(vAlong), up = vec3(-t.z, 0., t.x), v = normalize(cameraPosition - vPos);
  if (dot(up, v) < 0.) up = -up; // seen from behind
  Water o = current(at + uBack * vec2(3.7, 0.), t, up, v, .827 / (run * run) / length(vAlong), drop, thin, 1., px);
  // At the foot it breaks up into the foam of the pond instead of ending in a cut.
  float foot = s + (vnoise(vec2(u * 7. + uBack * 4., uTime * 3.)) - .5) * .12;
  float white = clamp(max(o.foam * .9, .70 * smoothstep(.72, .98, foot)), 0., 1.);
  vec3 c = mix(o.c, vec3(.90, .95, .97), white);
  // Whole at the lip; further down the edges fray and the sheet opens between the strands.
  float strand = fbm(vec2(at.x * 2.2 - uTravel * 2.2 + uBack * 5., at.y * 24.));
  float open = mix(-.3, .34, drop) + (1. - uFlow) * .42 * smoothstep(0., .3, r) + smoothstep(.72, 1.02, abs(u)) * .42 * smoothstep(.05, .9, r);
  // The bend still covers like the stream. Then the sheet clears: what stands behind it shows through the thin water,
  // while folds, foam and the mirrored light keep their body.
  float gleam = smoothstep(.45, 1.1, dot(o.c, vec3(.3, .55, .15)));
  float film = mix(.97, mix(.40, .68, o.fold), thin);
  film = max(film, mix(film, .84, max(white, gleam * .8)));
  float a = smoothstep(open - .08, open + .14, strand) * film;
  a *= 1. - smoothstep(.88, .99, foot);
  a *= mix(1., .55 * smoothstep(.1, .6, r), uBack);
  gl_FragColor = vec4(finish(c, o.glow) * a, a) * clear();
}`;

export const poolFrag = /* glsl */ `
uniform float uSplash; varying vec2 vUv; varying vec3 vPos; ${finish} ${noise} ${waterLight}
void main() {
  float px = sqrt(length(dFdx(vPos.xy)) * length(dFdy(vPos.xy)));
  float pc = length(vec2(dFdx(vPos.z), dFdy(vPos.z)));
  if (vUv.y < .5) { // the polished cut at the front
    float x = vPos.x, down = -.075 - vPos.z, t = clamp(down / .425, 0., 1.);
    float bed = max(-.5, max(-.075 - (x + 1.27) * 1.22, -.075 - (.87 - x) * 1.0)), up = vPos.z - bed; // height above the river bed
    vec3 g = mix(vec3(.016, .112, .245), vec3(.006, .052, .135), smoothstep(0., .55, t)); g = mix(g, vec3(.003, .022, .060), smoothstep(.40, 1., t));
    // Light falls in from above in slanting shafts and dies away.
    g += vec3(.022, .060, .078) * smoothstep(.36, .78, fbm(vec2((x + down * .45) * 4.5 + uTime * .05, down * 1.3 - uTime * .08))) * exp(-down * 7.);
    // The stones of the bed show through the last hand's breadth of water.
    float grain = fbm(vPos.xz * vec2(17., 24.)); vec3 silt = mix(vec3(.045, .060, .062), vec3(.150, .150, .120), smoothstep(.30, .70, grain));
    g = mix(g, silt * mix(1.15, .45, t), exp(-max(up, 0.) * 15.) * .72);
    // The skin of the water: a soft, uneven gleam that clings to the edge, and shade right below it.
    float skin = down - .004 * sin(x * 21. + uTime * .9) * sin(x * 7.3 - uTime * .5);
    g = mix(g, vec3(.060, .185, .310), (1. - smoothstep(.0, .030 + pc, skin)) * mix(.35, .75, vnoise(vec2(x * 6. - uTime * .3, 2.))));
    float body = mix(.86, .97, smoothstep(0., .4, t));
    gl_FragColor = vec4(finish(g * 1.1) * body, body) * clear(); return;
  }
  vec2 d = vPos.xy - vec2(.011, 0.); float l = length(d * vec2(1., .8)), dep = vUv.x;
  float ring = sin(l * 34. - uTime * 8.5) * exp(-l * 2.1) * uSplash;
  vec2 q = vPos.xy, dir = d / max(l, .001);
  vec3 w = layer(q, vec2(2.6), uTime * vec2(.10, .16), .040, px) + layer(q, vec2(6.1), uTime * vec2(-.31, .24), .024, px)
    + layer(q, vec2(14.), uTime * vec2(.62, -.50), .0105, px) + layer(q, vec2(31.), uTime * vec2(-1.1, -.9), .0042, px);
  vec3 n = normalize(vec3(-w.yz + dir * ring * .16, 1.)), v = normalize(cameraPosition - vPos);
  float deep = smoothstep(.03, .72, dep + w.x * 1.5);
  vec3 body = mix(vec3(.085, .345, .400), vec3(.004, .080, .215), deep) * (1. + clamp(dot(w.yz, vec2(.45, .95)), -.5, .8));
  body += vec3(.30, .46, .44) * min(caustic(q * 4.6 + w.yz * .3, uTime * .55), 1.3) * (1. - smoothstep(.016, .060, px)) * mix(.76, .30, deep) * (1. - .8 * uSplash * (1. - smoothstep(.6, 1.6, l)));
  vec3 glow, c = shine(body, n, vec3(0., 0., 1.), v, glow);
  // Foam drifts outwards in two pictures that take turns, so it never draws out into rays.
  vec2 out_ = d / (l + .22); float ta = fract(uTime * .55), tb = fract(ta + .5), swap = abs(2. * ta - 1.);
  vec2 qa = vPos.xy - out_ * ta * .55 + floor(uTime * .55) * 3.7, qb = vPos.xy - out_ * tb * .55 + floor(uTime * .55 + .5) * 5.3;
  float churn = mix(fbm(qa * 11.), fbm(qb * 11.), swap), lace = mix(fbm(qa * 27. + 4.), fbm(qb * 27. + 4.), swap);
  float core = (1. - smoothstep(.02, .60, l + (churn - .5) * .75)) * mix(.55, 1., smoothstep(.30, .62, lace));
  float net = smoothstep(.50, .66, churn * .45 + lace * .55) * (1. - smoothstep(.20, 1.10, l + (churn - .5) * .5));
  c = mix(c, vec3(.86, .93, .96), clamp(core * .88 + net * .50, 0., 1.) * uSplash);
  float alpha = mix(.45, .95, smoothstep(0., .32, dep)); alpha = max(alpha, core * uSplash) * smoothstep(0., .035, dep);
  gl_FragColor = vec4(finish(c, glow) * alpha, alpha) * clear();
}`;

export const sprayVert = /* glsl */ `
attribute vec4 aSeed; uniform float uTime, uSplash, uSize; varying float vA, vMist;
void main() {
  float life = .55 + .45 * aSeed.w, t = fract(uTime / life + aSeed.x), an = aSeed.y * 6.2832;
  vec3 p = vec3(.011, (aSeed.z - .5) * .62, -.06), v = vec3(cos(an) * .55 + .12, sin(an) * .42, 1.05 + aSeed.w * 1.1);
  float T = t * life; p += v * T; p.z -= 3.1 * T * T;
  vA = uSplash * (1. - t) * smoothstep(0., .08, t) * step(-.09, p.z);
  vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.008 + .012 * aSeed.w * aSeed.x) / -mv.z; vMist = 0.;
  if (aSeed.x > .55) { // the larger half is mist: big, faint and slow
    float s = fract(uTime * .32 * life + aSeed.y * 7.); p = vec3(.011 + (aSeed.w - .5) * .7 * (.4 + s), (aSeed.z - .5) * (.7 + .7 * s), -.05 + s * (.28 + .3 * aSeed.w)); vMist = 1.;
    mv = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vA = uSplash * sin(3.1416 * s) * .105; gl_PointSize = uSize * (.13 + .15 * s) / -mv.z;
  }
}`;
export const sprayFrag = /* glsl */ `
varying float vA, vMist; ${finish}
void main() { float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(mix(.12, .0, vMist), .5, d)) * vA * mix(.7, 1., vMist); gl_FragColor = vec4(finish(vec3(.95, .98, 1.)) * a, a) * clear(); }`;
