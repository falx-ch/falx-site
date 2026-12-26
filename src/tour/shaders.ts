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
vec3 finish(vec3 c) {
  float l = dot(c, vec3(.3, .55, .15));
  c = mix(c, mix(vec3(l), c, .5) * vec3(.10, .17, .33), uDusk);
  return agx(c * 1.62);
}
/** Light haze towards the copy: the scene runs out into the page behind it. x left, y right, z below, w how far it reaches. */
/** Deep corners of the baked earth: bounced light from the bright field, no burnt patches. */
vec3 lift(vec3 c) { float l = dot(c, vec3(.3, .55, .15)); return c + vec3(.150, .108, .062) * smoothstep(.24, 0., l); }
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

export const plainVert = /* glsl */ `
varying vec2 vUv; varying vec3 vPos;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** Baked light: one picture for the broken state, one map for what the repair changes. */
export const masonryFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uRepaired; varying vec2 vUv; ${finish}
void main() {
  vec3 c = texture2D(uMap, vUv).rgb * 1.25 * mix(vec3(1.), texture2D(uChange, vUv).rgb * 4., uRepaired);
  if (!gl_FrontFacing) c *= .42; // seen through an open joint: the dark inside of the wall
  gl_FragColor = vec4(finish(c), 1.) * clear();
}`;

export const moverFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uPlaced; varying vec2 vUv; ${finish}
void main() { gl_FragColor = vec4(finish(mix(texture2D(uMap, vUv).rgb, texture2D(uChange, vUv).rgb, uPlaced) * 1.25), 1.) * clear(); }`;

export const groundFrag = /* glsl */ `
uniform sampler2D uMap, uChange; uniform float uRepaired, uGrown, uRow, uStack; varying vec2 vUv; varying vec3 vPos; ${finish}
void main() {
  float near = smoothstep(-.62, -.95, vPos.y);
  float k = mix(uRepaired, uRow, near * smoothstep(1.1, 1.4, vPos.x) * smoothstep(4.35, 4.15, vPos.x));
  k = mix(k, uStack, near * smoothstep(4.15, 4.35, vPos.x));
  k = mix(k, uGrown, smoothstep(1.0, 2.2, vPos.x) * (1. - near) * .7);
  // The baked shade of the new wheat only shows once the wheat stands there.
  vec3 before = texture2D(uMap, vUv).rgb, after = texture2D(uChange, vUv).rgb;
  float bare = (1. - uGrown) * smoothstep(.6, 1.1, vPos.x) * (1. - smoothstep(.45, .75, abs(vPos.y)) * step(0., vPos.y));
  after = mix(after, max(after, vec3(.46, .35, .23)), bare);
  vec3 c = lift(mix(before, after, k) * 1.25);
  gl_FragColor = vec4(finish(c), 1.) * clear();
}`;

export const plinthFrag = /* glsl */ `
uniform sampler2D uMap; varying vec2 vUv; ${finish}
void main() { gl_FragColor = vec4(finish(texture2D(uMap, vUv).rgb * 1.25), 1.) * clear(); }`;

export const floorFrag = /* glsl */ `
uniform sampler2D uMap; varying vec2 vUv; ${finish}
void main() { vec2 e = min(vUv, 1. - vUv); float a = max(0., (1. - texture2D(uMap, vUv).r) * 1.04 - .04) * smoothstep(0., .22, min(e.x, e.y)) * mix(.62, .5, uDusk); vec3 c = mix(vec3(.16, .17, .24), vec3(0., .01, .04), uDusk); gl_FragColor = vec4(c * a, a) * clear(); }`;

export const plantVert = /* glsl */ `
attribute vec3 aAt, aA, aB;
uniform float uTime, uGrow, uRepaired, uWind, uGrowing;
varying float vH, vTint, vLit, vYoung, vEar, vSun;
void main() {
  float g = 1.;
  if (uGrowing > .5 && aAt.x > .6) { float k = clamp((uGrow * 1.45 - aA.z) / .45, 0., 1.); g = k * k * (3. - 2. * k); }
  float s = aA.x * g, c = cos(aA.y), n = sin(aA.y);
  vec3 p = position * s; p.xy = mat2(c, n, -n, c) * p.xy;
  vec3 nn = normal; nn.xy = mat2(c, n, -n, c) * nn.xy;
  float h = max(0., position.z);
  float gust = sin(aAt.x * 1.3 + aAt.y * .9 - uTime * 1.25) * .6 + sin(aAt.x * 3.1 - aAt.y * 2.3 - uTime * 2.1) * .3 + sin(uTime * 3.3 + aA.y * 6.) * .18;
  p.x += (gust + .35) * uWind * h * h * s; p.y += gust * uWind * .4 * h * h * s;
  vH = uv.x; vEar = 1. - uv.y; vTint = aB.x; vLit = mix(aB.y, aB.z, uRepaired); vYoung = g;
  vSun = dot(normalize(nn + vec3(0., 0., .35)), normalize(vec3(-.26, -.57, .78)));
  vec4 w = vec4(aAt + p, 1.);
  if (g < .004) w.z = -50.;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * w;
}`;

export const plantFrag = /* glsl */ `
uniform vec3 uLow, uHigh, uYoung; uniform float uShade; varying float vH, vTint, vLit, vYoung, vEar, vSun; ${finish}
void main() {
  vec3 c = mix(uLow, uHigh, clamp(vTint, 0., 1.));
  c = mix(uYoung, c, smoothstep(.35, .95, vYoung));
  c *= mix(vec3(uShade) * vec3(1., .95, .85), vec3(1.), smoothstep(0., .8, vH)) * (1. + .22 * vEar);
  float sun = .26 + .80 * clamp(vLit, 0., 1.1); // the sky still reaches the deepest shade
  vec3 light = mix(vec3(.62, .70, .86), vec3(1.10, 1.03, .92), smoothstep(.25, .9, sun)) * sun;
  gl_FragColor = vec4(finish(c * light * (.62 + .62 * max(vSun, -.35))), 1.) * clear();
}`;

/* ---------------------------------------------------------------- water */

/** Sky and sun as the water sees them: a bright studio with one warm key light. */
const waterLight = /* glsl */ `
uniform float uTime;
const vec3 SUN = vec3(-.26, -.57, .78);
vec3 sky(vec3 r) { return mix(vec3(.50, .58, .68), vec3(.98, 1.0, 1.04), smoothstep(-.05, .75, r.z)); }
vec3 shine(vec3 body, vec3 n, vec3 v, float rough) {
  float f = .02 + .46 * pow(1. - max(dot(n, v), 0.), 5.);
  vec3 r = reflect(-v, n);
  return mix(body, sky(r), f) + vec3(1., .96, .88) * pow(max(dot(r, normalize(SUN)), 0.), rough) * .85;
}`;

export const channelVert = /* glsl */ `
uniform float uLevel, uGap, uTime; varying vec3 vPos;
void main() {
  vec3 p = position; float lip = smoothstep(-1.75, -1.21, p.x) * step(p.x, -1.0) * uGap;
  float e = uLevel; p.z = 2.742 + .203 * e * (1. - .30 * lip * e) - .012 * (1. - e);
  p.z += (sin(p.x * 9. - uTime * 5.) * .0022 + sin(p.x * 17. + p.y * 11. - uTime * 7.4) * .0013) * e;
  vPos = p; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.);
}`;

export const channelFrag = /* glsl */ `
uniform float uLevel, uGap, uFront, uTravel; varying vec3 vPos; ${finish} ${noise} ${waterLight}
void main() {
  float wob = (vnoise(vec2(vPos.y * 9., uTime * 1.6)) - .5) * .34 - abs(vPos.y) * .35;
  float ahead = vPos.x - (uFront + wob);
  if (ahead > 0. || (uGap > .5 && abs(vPos.x) < 1.212) || (uGap > .5 && vPos.x > 0. && uFront < 1.3)) discard;
  vec2 q = vec2(vPos.x - uTravel, vPos.y);
  float a = fbm(q * vec2(3.2, 8.)), ax = fbm((q + vec2(.03, 0.)) * vec2(3.2, 8.)), ay = fbm((q + vec2(0., .03)) * vec2(3.2, 8.));
  float b = vnoise(q * vec2(9., 26.) + uTime * .7), bx = vnoise((q + vec2(.015, 0.)) * vec2(9., 26.) + uTime * .7), by = vnoise((q + vec2(0., .015)) * vec2(9., 26.) + uTime * .7);
  vec3 n = normalize(vec3((a - ax) * 2.6 + (b - bx) * .8, (a - ay) * 2.6 + (b - by) * .8, 1.));
  vec3 v = normalize(cameraPosition - vPos);
  float edge = smoothstep(.30, .366, abs(vPos.y));
  vec3 body = mix(vec3(.012, .150, .245), vec3(.055, .305, .385), clamp(a * 1.1 - .15 + edge * .35, 0., 1.));
  vec3 c = shine(body, n, v, 190.);
  float froth = smoothstep(.55, .0, -ahead) * smoothstep(.34, .62, fbm(q * vec2(7., 15.)) + .25 * smoothstep(.22, 0., -ahead)) * step(uFront, 6.3);
  float lip = uGap * smoothstep(-1.62, -1.22, vPos.x) * step(vPos.x, -1.) * smoothstep(.50, .72, fbm(vec2(vPos.x * 5. - uTravel * 5., vPos.y * 26.)));
  float lace = smoothstep(.70, .82, fbm(q * vec2(2.2, 13.))) * .30;
  c = mix(c, vec3(.90, .95, .97), clamp(max(froth * .85, max(lip * .75, lace)), 0., 1.));
  float alpha = smoothstep(.02, .16, uLevel) * mix(.80, .95, uLevel);
  vec3 o = finish(c); gl_FragColor = vec4(o * alpha, alpha) * clear();
}`;

export const fallVert = /* glsl */ `
uniform float uTime, uBack; varying vec2 vS;
void main() {
  float s = position.x, u = position.y, dz = s * 3.02, r = sqrt(dz);
  vec3 p = vec3(-1.21 + .827 * r / (1. + .102 * r), u * .372 * (1. - .16 * s), 2.905 - dz * .986);
  float k = smoothstep(0., .5, s);
  p.x += k * (sin(u * 7. + r * 8. - uTime * 9.) * .012 + sin(u * 17. - uTime * 13. + r * 14.) * .008) - uBack * (.035 + .02 * s);
  p.y += k * sin(r * 11. - uTime * 8. + u * 3.) * .009;
  vS = vec2(s, u); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.);
}`;

export const fallFrag = /* glsl */ `
uniform float uFlow, uHead, uTail, uBack; varying vec2 vS; ${finish} ${noise} ${waterLight}
void main() {
  float s = vS.x, u = vS.y, r = sqrt(s * 3.02);
  float strand = fbm(vec2(u * 9. + uBack * 5., r * 1.5 - uTime * 2.3)), fine = vnoise(vec2(u * 34. + uBack * 9., r * 5. - uTime * 6.5));
  float rag = (vnoise(vec2(u * 8., uTime * 2.)) - .5) * .30;
  if (s > uHead + rag * uHead || s < uTail + rag * step(.001, uTail)) discard;
  float body = strand * .72 + fine * .28;
  float open = mix(-.05, .43, smoothstep(.02, 1., s)) + (1. - uFlow) * .42 + smoothstep(.80, 1.02, abs(u)) * .35;
  float a = smoothstep(open - .06, open + .16, body);
  float white = clamp(smoothstep(.46, .74, body) * mix(.35, 1., s) + smoothstep(.0, .05, s) * .12 + s * .28, 0., 1.);
  vec3 c = mix(vec3(.05, .27, .36), vec3(.93, .97, .99), white);
  c = mix(c, vec3(.60, .77, .84), .28 * (1. - white));
  a *= mix(.86, .74, s) * (1. - .35 * uBack);
  gl_FragColor = vec4(finish(c) * a, a) * clear();
}`;

export const poolFrag = /* glsl */ `
uniform float uSplash; varying vec2 vUv; varying vec3 vPos; ${finish} ${noise} ${waterLight}
void main() {
  if (vUv.y < .5) { // the polished cut at the front
    float t = clamp((vPos.z + .50) / .42, 0., 1.);
    vec3 g = mix(vec3(.006, .085, .160), vec3(.045, .27, .36), t); g = mix(g, vec3(.42, .68, .75), smoothstep(-.097, -.087, vPos.z));
    gl_FragColor = vec4(finish(g * 1.15), 1.) * clear(); return;
  }
  vec2 d = vPos.xy - vec2(.011, 0.); float l = length(d * vec2(1., .8)), dep = vUv.x;
  float ring = sin(l * 34. - uTime * 8.5) * exp(-l * 2.1) * uSplash;
  vec2 q = vPos.xy * 3.4; float a = fbm(q + uTime * vec2(.10, .06)), ax = fbm(q + vec2(.10, 0.) + uTime * vec2(.10, .06)), ay = fbm(q + vec2(0., .10) + uTime * vec2(.10, .06));
  vec2 dir = d / max(l, .001);
  vec3 n = normalize(vec3((a - ax) * .55 + dir.x * ring * .16, (a - ay) * .55 + dir.y * ring * .16, 1.));
  vec3 v = normalize(cameraPosition - vPos);
  vec3 body = mix(vec3(.075, .27, .31), vec3(.006, .095, .165), smoothstep(.05, .8, dep)) * (.82 + .36 * a);
  vec3 c = shine(body, n, v, 240.);
  float churn = fbm(vPos.xy * 8. - dir * uTime * 1.3), core = smoothstep(.62, .10, l + (churn - .5) * .62), net = smoothstep(.60, .74, fbm(vPos.xy * 6. - dir * uTime * .55)) * smoothstep(1.25, .35, l);
  c = mix(c, vec3(.93, .97, .99), clamp(core + net * .7, 0., 1.) * uSplash * .94);
  float alpha = mix(.45, .95, smoothstep(0., .32, dep)); alpha = max(alpha, core * uSplash) * smoothstep(0., .035, dep);
  gl_FragColor = vec4(finish(c) * alpha, alpha) * clear();
}`;

export const sprayVert = /* glsl */ `
attribute vec4 aSeed; uniform float uTime, uSplash, uSize; varying float vA;
void main() {
  float life = .55 + .45 * aSeed.w, t = fract(uTime / life + aSeed.x), an = aSeed.y * 6.2832;
  vec3 p = vec3(.011, (aSeed.z - .5) * .62, -.06), v = vec3(cos(an) * .55 + .12, sin(an) * .42, 1.05 + aSeed.w * 1.1);
  float T = t * life; p += v * T; p.z -= 3.1 * T * T;
  vA = uSplash * (1. - t) * smoothstep(0., .08, t) * step(-.09, p.z);
  vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.010 + .016 * aSeed.w * aSeed.x) / -mv.z;
}`;
export const sprayFrag = /* glsl */ `
varying float vA; ${finish}
void main() { float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .12, d) * vA * .8; gl_FragColor = vec4(finish(vec3(.95, .98, 1.)) * a, a) * clear(); }`;
