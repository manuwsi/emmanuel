/*
 * MUÉ, inside the case study: the body that comes apart (WebGL), the porthole of the hood and the crater glass,
 * the same code as on the launch site, mounted on parts of the page. Each mount returns setLang() and destroy().
 * Its data sits beside it in /mue/. Texts come from the page (French or English), figures are read on the model
 * or computed from the survey of 6 September 1980.
 */
const B = '/mue/';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, STILL = new URLSearchParams(location.search).has('still');
const RAD = Math.PI / 180, FOV = 24 * RAD, TF = Math.tan(FOV / 2), INK = '#0B0B0C';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a), 0, 1));
const dpr = () => Math.min(devicePixelRatio || 1, 2);
function lens3(eye, f, tf, aspect, near, far, shift) {                   // a camera: where it stands, where it looks, how wide. Returns what is needed to draw and to place labels
  let r = [f[1], -f[0], 0]; const rl = Math.hypot(r[0], r[1]) || 1; r = r.map(v => v / rl);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1], t = 1 / tf;
  const P = [t / aspect, 0, 0, 0, 0, t, 0, 0, -shift[0], -shift[1], (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0], vp = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + rr] * V[c * 4 + k]; vp[c * 4 + rr] = s; }
  return { vp, eye, f, project(p, w, h) { const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], q = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15]; return [(x / q * .5 + .5) * w, (.5 - y / q * .5) * h, q]; } };
}
function program(g, vs, fs) {
  const p = g.createProgram();
  for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
    const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
    g.attachShader(p, s);
  }
  g.linkProgram(p);
  const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = g.getActiveUniform(p, i).name.replace('[0]', ''); u[name] = g.getUniformLocation(p, name); }
  return { p, u };
}
async function bytes(src) {                                              // data kept as the red, green and blue of a PNG
  let im;
  try { im = await createImageBitmap(await (await fetch(src)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
  catch { im = new Image(); im.src = src; await im.decode(); }
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, o = new Uint8Array(c.width * c.height * 3);
  for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; }
  return o;
}
function hold(el, move) {                                                // holding and dragging on something
  let at = null;
  el.addEventListener('pointerdown', e => { at = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', e => { if (!at) return; move(e.clientX - at[0], e.clientY - at[1]); at = [e.clientX, e.clientY]; });
  const up = () => { at = null; el.style.cursor = ''; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => !!at;
}
/** What a mount has started: listeners, observers, loops. All of it stops when the case is left. */
function lifetime() {
  const offs = []; const l = { alive: true, add: f => offs.push(f), on(t, type, fn, o) { t.addEventListener(type, fn, o); offs.push(() => t.removeEventListener(type, fn, o)); }, end() { l.alive = false; offs.splice(0).forEach(f => { try { f(); } catch {} }); } };
  return l;
}

// ---------------------------------------------------------------- the body and its four pieces
// in drop order: the piece as worn, the same piece standing alone, and the spot on the ground where it ends up (metres, robot facing +x, seen from its right side)
const PIECES = [
  { k: 'Seismo',   on: 'on-seismo',   off: 'seismo',   spot: [-0.3, -1.95] },
  { k: 'Gas',      on: 'on-gas',      off: 'gas',      spot: [-1.05, -1.9] },
  { k: 'Position', on: 'on-position', off: 'position', spot: [0.5, -2.0] },
  { k: 'Camera',   on: 'on-camera',   off: 'camera',   spot: [1.3, -1.85] },
];
// one camera for each chapter: where it looks, from which side (degrees), how high, how far, how tight. The first is the strict profile the plate was rendered from.
const SHOTS = [
  { at: [-0.19, 0, 0.8],      az: 180, el: 3,  d: 7.7, zoom: 1.24 },
  { at: [-0.2, -0.2, 0.70],   az: 150, el: 13, d: 8.6, zoom: 1 },
  { at: [-0.05, -0.95, 0.44], az: 188, el: 22, d: 8.4, zoom: 1 },
  { at: [-0.2, -0.95, 0.44],  az: 168, el: 23, d: 8.4, zoom: 1 },
  { at: [0.05, -0.95, 0.46],  az: 192, el: 23, d: 8.4, zoom: 1 },
  { at: [0.15, -0.95, 0.46],  az: 198, el: 22, d: 8.4, zoom: 1 },
  { at: [0.1, -0.95, 0.44],   az: 194, el: 26, d: 9.8, zoom: 1 },
];
const PLATE = Math.tan(7.1 * RAD);                                       // the plate: half of its vertical angle, 3 wide for 2 high
// the black edition the page opens on: the woven shell and the soles are black, the hump stays red. It slides off as the page leaves the opening
const BLACK = { ivory: [[0.016, 0.016, 0.018], 0.58], gomme: [[0.022, 0.022, 0.024], 0.7] };
// the shell as woven: a warm ivory, a shade deeper than the studio's white so its form reads on the bench
const TRUE = { ivory: [[0.5, 0.462, 0.37], 0.9], gomme: [[0.56, 0.54, 0.48], 0.62] };
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aMA;   // place in the piece's box, normal, material and open sky
layout(location=3) in vec3 aF; layout(location=4) in vec3 aA; layout(location=5) in vec2 aS;    // the skin: place in its own object, place along a curved tube, how it is sewn
uniform mat4 uVP; uniform vec3 uLo, uSize, uMove, uEye; uniform float uFab;
out vec3 vN, vV, vF, vA, vP; out float vAo, vZ, vX; flat out int vM; flat out vec2 vS;
void main(){ vec3 p = uLo + aP * uSize + uMove; gl_Position = uVP * vec4(p, 1.); vN = aN; vV = uEye - p; vAo = aMA.y / 255.; vM = int(aMA.x + .5); vZ = p.z; vX = p.x; vF = aF * uFab; vA = aA; vS = aS; vP = p; }`;
const FS = `#version 300 es
precision highp float;
in vec3 vN, vV, vF, vA, vP; in float vAo, vZ, vX; flat in int vM; flat in vec2 vS; out vec4 o;
uniform vec3 uPal[12], uPalB[12]; uniform vec2 uPR[12], uPRB[12]; uniform float uCover, uDpr, uPick, uSkin; uniform vec3 uLens;
const float BAYER[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
float fbm(vec3 p, int n) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { if (i >= n) break; s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
// the shell, woven the way the Blender model is (mue_v9, shell()): soft folds and a grain, an 8 mm ripstop, and a dashed top-stitch
// on each side of every join. Returns a height in metres; thread says where the dark stitch shows.
float weave(out float thread, out float grid) {
  float fab = step(.5, vS.x), mode = floor(vS.x + .5), hz = vS.y * .001, px = length(fwidth(vP));   // px: how much surface one pixel covers
  vec3 F = vF;
  float h = .008 * fbm(F * 9., 2) + .0005 * fbm(F * 46., 3);
  vec3 q = F / .008, w = fwidth(q), d = abs(fract(q) - .5), l = smoothstep(.40 - w, .47 + w * .5, d);   // the ripstop: a raised thread at each edge of an 8 mm square
  grid = max(l.x, max(l.y, l.z)) * (1. - smoothstep(.2, .42, max(w.x, max(w.y, w.z)))) * fab;            // under three pixels a square, it could only shimmer
  h += .0006 * grid;
  float dz = abs(abs(F.z) - hz), az = fwidth(dz) + 1e-6, run = mode < 1.5 ? atan(F.y, F.x) * .12 : F.x + F.y;   // tubes and pills: rings across their z
  float bandR = 1. - smoothstep(.0012 - az, .0019 + az, dz), wideR = 1. - smoothstep(.0015, .0065, dz);
  float v = fract(atan(vA.y, vA.x) / 6.2831853 + 1.), dv = min(abs(v - .33), abs(v - .67)), av = fwidth(dv) + 1e-6;   // curved tubes: around them, along them
  float bandA = 1. - smoothstep(.0045 - av, .0068 + av, dv), wideA = 1. - smoothstep(.006, .024, dv);
  float arc = step(2.5, mode), r = mix(run, vA.z * .58, arc);
  float dash = 1. - smoothstep(.60, .66, fract(r / .014));
  thread = mix(bandR, bandA, arc) * dash * fab * (1. - smoothstep(.0018, .004, px));
  h += .0016 * (thread * .5 - mix(wideR, wideA, arc));
  return h * fab;
}
void main(){
  if (uPick > 0.) { float q = clamp(vZ / 2., 0., 1.) * 65535.; o = vec4(uPick / 255., floor(q / 256.) / 255., mod(q, 256.) / 255., 1.); return; }   // which piece, how high
  float thread, grid, h = weave(thread, grid), fab = step(.5, vS.x);             // the slopes of the weave, taken before anything is cut out
  vec3 dpx = dFdx(vP), dpy = dFdy(vP); float dhx = dFdx(h), dhy = dFdy(h);
  if (distance(gl_FragCoord.xy, uLens.xy) < uLens.z) discard;                     // inside the lens the body is drawn as a scan instead
  ivec2 cell = ivec2(mod(gl_FragCoord.xy / (uDpr * 1.5), 4.));                    // a piece that has left stays as a faint screen where it sat
  if ((BAYER[cell.x + cell.y * 4] + .5) / 16. > uCover) discard;
  vec3 base = uPal[vM]; vec2 pr = uPR[vM];
  float k = clamp((vX - uSkin) / .16 + .5, 0., 1.);                              // the black skin slides off from the head back: behind its edge the shell is ivory,
  if ((BAYER[cell.x + cell.y * 4] + .5) / 16. > k) { base = uPalB[vM]; pr = uPRB[vM]; }   // and across a band 16 cm wide the two mix in the same fine screen
  base *= 1. - .16 * grid;                                                        // the ripstop's grooves hold a little shade
  base = mix(base, vec3(.012, .012, .013), thread);                              // the stitch is a dark thread on either shell
  float rough = pr.x, metal = pr.y;
  vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.) N = -N;
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);           // the weave tilts the surface: bump from the height's slope along it
  N = normalize(abs(det) * N - sign(det) * (dhx * r1 + dhy * r2));
  vec3 key = normalize(vec3(.35, -.62, .70)), rim = normalize(vec3(-.6, .5, .45));
  float ao = vAo * vAo * (3. - 2. * vAo), kd = max(dot(N, key), 0.), rd = max(dot(N, rim), 0.), fr = pow(1. - max(dot(N, V), 0.), 4.);
  vec3 room = mix(vec3(.74, .74, .73), vec3(1.), N.z * .5 + .5);                  // a white studio: light from everywhere, a little less from the floor
  vec3 env = mix(vec3(.42), vec3(1.), smoothstep(-.25, .55, reflect(-V, N).z)) * (.35 + .65 * ao);
  float sp = pow(max(dot(N, normalize(key + V)), 0.), mix(180., 10., rough));
  vec3 dif = base * (room * (.24 + .76 * ao) * 1.05 + vec3(1., .98, .95) * 2.2 * kd * (.45 + .55 * ao) + vec3(.9, .95, 1.) * .55 * rd);
  vec3 soft = dif + env * (.035 + .07 * (1. - rough)) + fr * .11 * ao + sp * .5 * (1. - rough) + vec3(.9, .95, 1.) * .04 * rd * ao;   // black cloth still catches the room
  vec3 R = reflect(-V, N);                                                          // polished metal sees a studio: a pale floor, a dark horizon, a bright softbox overhead
  float band = exp(-pow((R.z - .04) / .13, 2.)), box = smoothstep(.9, .985, dot(normalize(R.xy + 1e-4), normalize(key.xy))) * smoothstep(-.05, .45, R.z);
  vec3 studio = (mix(vec3(.58, .58, .57), vec3(1.04), smoothstep(.0, .75, R.z)) * (1. - .8 * band) + box * .55) * (.45 + .55 * ao);
  vec3 c = mix(soft, base * mix(env, studio, smoothstep(.4, .05, rough)) * 1.6 + sp * 2. + fr * .25, metal);
  c += (1. - metal) * smoothstep(.45, .05, rough) * (.04 + .96 * pow(1. - max(dot(N, V), 0.), 5.)) * studio * .9;   // glossy black plates mirror the same studio, mostly at grazing angles
  c += fab * vec3(.9, .9, .88) * (.13 + .22 * grid) * pow(1. - max(dot(N, V), 0.), 2.5) * (.4 + .6 * ao);   // the satin of a woven shell at grazing light, brighter on its raised threads
  o = vec4(pow(1. - exp(-c * 1.2), vec3(1. / 2.2)), 1.);
}`;
const VS_DOT = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aMAS;   // material, open sky, a random byte
layout(location=3) in vec3 aQ;                                                                    // where the same dot lands in the piece standing alone
uniform mat4 uVP; uniform vec3 uLo, uSize, uMove, uEye, uLo2, uSize2, uMove2; uniform float uT, uPx, uAlpha, uRed, uN;
out vec4 vC;
void main(){
  vec3 p = uLo + aP * uSize + uMove; float seed = aMAS.z / 255., a, px = uPx;
  if (uT >= 0.) {                                                                 // the moult: the piece pours out of the body, bottom first, rises a little and settles into the piece standing alone
    vec3 q = uLo2 + aQ * uSize2 + uMove2; float wait = (.78 * float(gl_VertexID) / uN + .22 * seed) * .5, s = smoothstep(wait, wait + .5, uT), arc = sin(3.14159 * s);
    p = mix(p, q, s * s * (3. - 2. * s)) + vec3(sin(seed * 43.) * .035, cos(seed * 31.) * .035, .26 + .10 * fract(seed * 7.3)) * arc;
    a = .9 * smoothstep(0., .06, uT) * (1. - smoothstep(.93, 1., uT)); px *= 1. + .5 * arc;
  } else { vec3 V = normalize(uEye - p); a = uAlpha * mix(.85, .13, abs(dot(normalize(aN), V))); }   // the scan: edges seen side-on are dark, faces seen flat are light
  gl_Position = uVP * vec4(p, 1.); gl_PointSize = px;
  vC = vec4(abs(aMAS.x - uRed) < .5 ? vec3(.76, .17, .12) : vec3(.043, .043, .047), 1.) * a;
}`;
const FS_DOT = `#version 300 es
precision highp float;
in vec4 vC; out vec4 o; uniform vec4 uLens;
void main(){
  vec2 q = gl_PointCoord - .5; if (dot(q, q) > .25) discard;
  if (uLens.w > .5 && distance(gl_FragCoord.xy, uLens.xy) > uLens.z) discard;
  o = vC;
}`;
const VS_FLOOR = `#version 300 es
layout(location=0) in vec2 aXY; uniform mat4 uVP; out vec2 vXY;
void main(){ vXY = aXY; gl_Position = uVP * vec4(aXY, 0., 1.); }`;
const FS_FLOOR = `#version 300 es
precision highp float;
in vec2 vXY; out vec4 o; uniform vec4 uBlob[4], uBox; uniform sampler2D uSh;      // the body's own shadow, baked from above, and a soft one under each piece set down
void main(){
  vec2 uv = (vXY - uBox.xy) / (uBox.zw - uBox.xy); float a = 0.;
  if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) a = texture(uSh, uv).r * .78;
  for (int i = 0; i < 4; i++) { vec4 b = uBlob[i]; vec2 q = (vXY - b.xy) / b.z; a = max(a, b.w * .6 * exp(-dot(q, q) * 1.6)); }
  o = vec4(0., 0., 0., a * .5);
}`;

/** The body: the stage that stays while the chapters pass over it. root holds #shed and everything the site had in it. */
export function mountMoult(root, labels, opts = {}) {
  const $ = s => root.querySelector(s), life = lifetime(), on = life.on;
  let T = labels, alive = true;
  // the page may ask for a shorter walk through the chapters: data-pace is the share of a window one chapter takes (1 when absent).
  // A chapter's words are set in the middle of its share (at its foot on a phone), so the count is led by what a shorter share leaves above them
  const pace = () => clamp(+root.dataset.pace || 1, 0.5, 1), lead = K => (innerWidth <= 820 ? 1 : 0.5) * (1 - K);
  const OPEN_X = opts.openX ?? 0.3;                                       // how far right the robot stands while the title is beside it
  const S = { c: 0, turn: 0, tilt: 0, left: [0, 0, 0, 0], dirty: true, ptr: null, anchor: null, lens: { x: -999, y: -999, r: 110 }, under: -1, plate: 0, worn: 4 };
  let gl, G = {};
  const skin = () => lerp(1.1, -1.5, step(0.28, 0.92, S.c));             // where the edge of the black skin is along the body, head (+x) first
  function buildPiece(info, b, fb) {                                       // 12 bytes a vertex (place on 16 bits, normal, material, open sky), then triangles on 16 bits
    const nv = info.verts * 12, idx = new Uint16Array(b.buffer.slice(nv, nv + info.tris * 6));
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, b.subarray(0, nv), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 12, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 6);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, false, 12, 9);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, fb ? fb.slice(0, info.verts * 16) : new Uint8Array(info.verts * 16), gl.STATIC_DRAW);   // 16 bytes a vertex: the skin
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.SHORT, true, 16, 0);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.SHORT, true, 16, 6);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 2, gl.UNSIGNED_BYTE, false, 16, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return { vao, count: info.tris * 3, lo: info.lo, hi: info.hi, size: info.hi.map((h, i) => h - info.lo[i]) };
  }
  function buildCloud(info, piece, b) {                                    // the same piece as dots spread evenly over its surface, 12 bytes a dot
    const data = b.subarray(0, info.n * 12), buf = gl.createBuffer(), view = new DataView(data.buffer, data.byteOffset, data.byteLength), pos = new Float32Array(info.n * 3);
    for (let i = 0; i < info.n; i++) for (let a = 0; a < 3; a++) pos[i * 3 + a] = piece.lo[a] + view.getUint16(i * 12 + a * 2, true) / 65535 * piece.size[a];
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { buf, n: info.n, lo: piece.lo, size: piece.size, pos, vao: cloudVao(buf) };
  }
  function cloudVao(buf, then) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 12, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 6);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, false, 12, 9);
    if (then) { gl.bindBuffer(gl.ARRAY_BUFFER, then); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.UNSIGNED_SHORT, true, 12, 0); }
    return vao;
  }
  function resize() {
    const cv = G.canvas, w = Math.round(cv.clientWidth * dpr()), h = Math.round(cv.clientHeight * dpr());
    if (cv.width !== w || cv.height !== h) {
      cv.width = w; cv.height = h;
      gl.bindTexture(gl.TEXTURE_2D, G.pickTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, G.pickDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    }
    G.lensR = clamp(Math.min(cv.clientWidth, cv.clientHeight) * 0.128, 58, 128); S.lens.r = G.lensR * 0.74; G.drawn = null; S.dirty = true;
  }
  function shot() {                                                        // the camera between two chapters, plus what the hand has turned
    const i = clamp(Math.floor(S.c), 0, SHOTS.length - 1), j = Math.min(i + 1, SHOTS.length - 1), t = ease(clamp((S.c - i - 0.45) / 0.5, 0, 1)), a = SHOTS[i], b = SHOTS[j];
    return { at: a.at.map((v, k) => lerp(v, b.at[k], t)), az: (lerp(a.az, b.az, t) + S.turn) * RAD, el: clamp(lerp(a.el, b.el, t) + S.tilt, 2, 70) * RAD, d: lerp(a.d, b.d, t), zoom: lerp(a.zoom, b.zoom, t) };
  }
  function stageCam() {                                                    // the eye never depends on the window: a narrow window opens the angle instead, so the plate always fits the 3D exactly
    const cv = G.canvas, w = cv.clientWidth, h = cv.clientHeight, narrow = w < 820, c = shot(), ce = Math.cos(c.el);
    const tf = TF / c.zoom * Math.max(1, (narrow ? 1.05 : 1.6) / (w / h)) * (narrow ? lerp(1.18, 1, clamp(S.c * 2, 0, 1)) : 1), k = clamp(S.c * 2, 0, 1);
    const eye = [c.at[0] + Math.sin(c.az) * ce * c.d, c.at[1] + Math.cos(c.az) * ce * c.d, c.at[2] + Math.sin(c.el) * c.d];
    let f = c.at.map((v, n) => v - eye[n]); const fl = Math.hypot(...f); f = f.map(v => v / fl);
    const shift = narrow ? [0, lerp(0.5, 0.26, step(0.18, 0.55, S.c))] : [lerp(OPEN_X, 0.08, k), lerp(0.08, 0.03, k)], cam = lens3(eye, f, tf, w / h, 0.3, 60, shift);
    return Object.assign(cam, { w, h, tf, shift, pxm: h / (2 * c.d * tf), at: p => cam.project(p, w, h) });
  }
  function put(un, name, move, cover, pick) {
    if (cover <= 0.01) return; const m = G.pieces[name];
    gl.uniform3fv(un.uLo, m.lo); gl.uniform3fv(un.uSize, m.size); gl.uniform3fv(un.uMove, move); gl.uniform1f(un.uCover, cover); gl.uniform1f(un.uPick, pick);
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  }
  function draw() {
    const cv = G.canvas, cam = G.cam = stageCam(), k = cv.width / cam.w, L = S.lens, lens = [L.x * k, (cam.h - L.y) * k, L.r * k], un = G.piece.u;
    const hood = cam.at([0.72, 0, 0.8]), card = $('#card'), free = card.offsetWidth && hood[1] - L.r < card.offsetTop + card.offsetHeight + 12 ? card.offsetLeft - L.r - 16 : 1e9; S.anchor = { x: Math.min(hood[0], free), y: hood[1] };
    S.plate = G.plate && !S.turn && !S.tilt ? 1 - step(0.03, 0.24, S.c) : 0;   // the rendered plate stands in for the 3D while nothing has moved
    // what is solid now: the body, each piece worn (or the screen it leaves), each piece set down
    const Z = [0, 0, 0], solid = [['body', Z, 1, 1]];
    PIECES.forEach((p, i) => { const l = S.left[i]; solid.push([p.on, Z, lerp(1, 0.2, ease(clamp(l * 3.3, 0, 1))), l < 0.12 ? i + 2 : 0], [p.off, [p.spot[0], p.spot[1], 0], ease(clamp((l - 0.8) / 0.2, 0, 1)), l > 0.95 ? i + 6 : 0]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (S.plate < 0.995) {
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);                  // shadows on the floor
      const blobs = new Float32Array(16); PIECES.forEach((p, i) => blobs.set([p.spot[0], p.spot[1], 0.3, ease(clamp((S.left[i] - 0.75) / 0.25, 0, 1))], i * 4));
      gl.useProgram(G.floor.p); gl.uniformMatrix4fv(G.floor.u.uVP, false, cam.vp); gl.uniform4fv(G.floor.u.uBlob, blobs); gl.uniform4fv(G.floor.u.uBox, G.box);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.shadow); gl.uniform1i(G.floor.u.uSh, 0);
      gl.bindVertexArray(G.floorMesh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(G.piece.p);
      gl.uniformMatrix4fv(un.uVP, false, cam.vp); gl.uniform3fv(un.uEye, cam.eye); gl.uniform1f(un.uDpr, k); gl.uniform3fv(un.uLens, lens); gl.uniform1f(un.uSkin, skin());
      for (const [name, move, cover] of solid) put(un, name, move, cover, 0);
    }
    // dots: the scan inside the lens, seen through like an X-ray, then the pieces that are leaving right now
    const ud = G.dots.u, cloud = (c, move, alpha) => { gl.uniform3fv(ud.uLo, c.lo); gl.uniform3fv(ud.uSize, c.size); gl.uniform3fv(ud.uMove, move); gl.uniform1f(ud.uAlpha, alpha); gl.bindVertexArray(c.vao); gl.drawArrays(gl.POINTS, 0, c.n); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.useProgram(G.dots.p);
    gl.uniformMatrix4fv(ud.uVP, false, cam.vp); gl.uniform3fv(ud.uEye, cam.eye); gl.uniform1f(ud.uRed, G.redIndex); gl.uniform1f(ud.uT, -1); gl.uniform1f(ud.uPx, 1.7 * k); gl.uniform4f(ud.uLens, lens[0], lens[1], lens[2], 1);
    cloud(G.clouds.body, Z, 0.85);
    PIECES.forEach((p, i) => { const l = S.left[i]; cloud(G.clouds[p.on], Z, l < 0.5 ? 0.85 : 0.16); if (l > 0.85) cloud(G.clouds[p.off], [p.spot[0], p.spot[1], 0], 0.85); });
    gl.enable(gl.DEPTH_TEST); gl.uniform4f(ud.uLens, 0, 0, 0, 0); gl.uniform1f(ud.uPx, 2.3 * k);
    PIECES.forEach((p, i) => {
      const l = S.left[i]; if (l <= 0 || l >= 1) return; const a = G.clouds[p.on], b = G.clouds[p.off];
      gl.uniform3fv(ud.uLo, a.lo); gl.uniform3fv(ud.uSize, a.size); gl.uniform3fv(ud.uMove, Z); gl.uniform3fv(ud.uLo2, b.lo); gl.uniform3fv(ud.uSize2, b.size); gl.uniform3f(ud.uMove2, p.spot[0], p.spot[1], 0);
      gl.uniform1f(ud.uT, clamp((l - 0.04) / 0.86, 0, 1)); gl.uniform1f(ud.uN, a.n); gl.bindVertexArray(G.moult[i]); gl.drawArrays(gl.POINTS, 0, a.n);
    });
    gl.depthMask(true); gl.disable(gl.BLEND);
    // what is under the centre of the lens: draw each solid thing as a number and a height, read one pixel; at most nine times a second
    const now = performance.now(); if (now - (G.readAt || 0) < 110 && !STILL) { S.late = true; return; } G.readAt = now; S.late = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.pickFbo); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(G.piece.p); gl.uniformMatrix4fv(un.uVP, false, cam.vp);
    for (const [name, move, , pick] of solid) if (pick) put(un, name, move, 1, pick);
    const px = new Uint8Array(4); gl.readPixels(clamp(Math.round(lens[0]), 0, cv.width - 1), clamp(Math.round(lens[1]), 0, cv.height - 1), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const z = (px[1] * 256 + px[2]) / 65535 * 2, key = px[0] + ':' + z.toFixed(2);
    if (key !== S.under) { S.under = key; $('#read').innerHTML = px[0] ? `<b>${z < 0.995 ? Math.round(z * 100) + ' cm' : T.num(z, 2) + ' m'}</b>${T.under[px[0]]}${T.above}` : `<b>–</b>${T.moveLens}`; }
  }
  function thumb(name) {                                                   // a small portrait of a piece standing alone, drawn once for its disc
    const m = G.pieces[name], n = 168, c = m.lo.map((v, i) => v + m.size[i] / 2), d = Math.max(...m.size) * 3.1, az = 150 * RAD, el = 14 * RAD, ce = Math.cos(el);
    const eye = [c[0] + Math.sin(az) * ce * d, c[1] + Math.cos(az) * ce * d, c[2] + Math.sin(el) * d]; let f = c.map((v, i) => v - eye[i]); const fl = Math.hypot(...f); f = f.map(v => v / fl);
    const cam = lens3(eye, f, TF, 1, 0.05, 20, [0, 0]), un = G.piece.u, px = new Uint8Array(n * n * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.pickFbo); gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(G.piece.p); gl.uniformMatrix4fv(un.uVP, false, cam.vp); gl.uniform3fv(un.uEye, eye); gl.uniform1f(un.uDpr, 1); gl.uniform3f(un.uLens, -9999, -9999, 0); gl.uniform1f(un.uSkin, -9);
    put(un, name, [0, 0, 0], 1, 0); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), im = x.createImageData(n, n);
    for (let r = 0; r < n; r++) im.data.set(px.subarray((n - 1 - r) * n * 4, (n - r) * n * 4), r * n * 4);
    x.putImageData(im, 0, 0); return cv.toDataURL();
  }
  function layout() {                                                      // the plate, the lens, and the four discs: in the pill or standing by their piece on the ground
    const cam = G.cam, L = S.lens, narrow = cam.w < 820, st = $('#stage').getBoundingClientRect();
    if (!G.outW) G.outW = G.cells.map(c => Math.max(168, Math.ceil(44 + (c.querySelector('span')?.offsetWidth || 124))));   // a disc standing out is as wide as its words, in either language
    if (G.plate) {
      const hh = PLATE / cam.tf * cam.h / 2, hw = hh * 1.5, x0 = (cam.shift[0] * .5 + .5) * cam.w - hw, y0 = (.5 - cam.shift[1] * .5) * cam.h - hh, s = G.plate.style;
      s.width = hw * 2 + 'px'; s.height = hh * 2 + 'px'; s.transform = `translate(${x0}px,${y0}px)`; s.opacity = S.plate; s.visibility = S.plate > 0.004 ? 'visible' : 'hidden';
      s.webkitMaskImage = s.maskImage = `radial-gradient(circle ${L.r}px at ${L.x - x0}px ${L.y - y0}px,transparent 99.4%,#000 100%)`;
    }
    for (const id of ['#lens', '#lensbg']) { const s = $(id).style; s.width = s.height = L.r * 2 + 'px'; s.transform = `translate(${L.x - L.r}px,${L.y - L.r}px)`; }
    $('#span').textContent = T.across(T.num(L.r * 2 / cam.pxm, 2));
    const rd = $('#read'), half = rd.offsetWidth / 2 + 8; rd.style.transform = `translateX(calc(-50% + ${Math.round(clamp(L.x, half, cam.w - half) - L.x)}px))`;
    PIECES.forEach((p, i) => {
      const l = S.left[i], t = step(0.12, 0.92, l), r = G.slotEls[i].getBoundingClientRect(), a = cam.at([p.spot[0], p.spot[1] - 0.34, 0]), base = cam.at([p.spot[0], p.spot[1] - 0.2, 0]), el = G.cells[i], d = r.height;
      const outW = narrow ? 38 : G.outW[i], x = lerp(r.left - st.left, a[0] - outW / 2, t), y = lerp(r.top - st.top, a[1] + 16, t);
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.width = lerp(d, outW, step(0.6, 1, t)).toFixed(1) + 'px';
      el.classList.toggle('now', l > 0 && l < 1); el.classList.toggle('out', !narrow && t > 0.75); G.slotEls[i].classList.toggle('gone', l > 0.3);
      const sm = G.stems[i]; sm.setAttribute('x1', base[0]); sm.setAttribute('y1', base[1]); sm.setAttribute('x2', a[0]); sm.setAttribute('y2', a[1] + 16); sm.style.opacity = l >= 1 ? 1 : 0;
    });
    PIECES.forEach((p, i) => {                                             // a tag stands over its organ (under it for the belly drum): the stem draws first, the pill follows
      const m = G.pieces[p.on], el = G.tags[i], sm = G.tstems[i], under = p.k === 'Seismo', rise = [92, 64, 78, 58][i];
      const a = cam.at([m.lo[0] + m.size[0] / 2, m.lo[1] + m.size[1] / 2, under ? m.lo[2] : m.hi[2]]);
      const k = REDUCE ? (S.c > 0.5 ? 1 : 0) : clamp((S.c - 0.3 - i * 0.07) / 0.34, 0, 1), on = 1 - step(0, 0.08, Math.max(...S.left));   // the tags leave together when the first piece does: from there the discs name the pieces
      const ks = step(0, 0.6, k), kp = step(0.4, 1, k), o = narrow || !el.isConnected ? 0 : on, y2 = a[1] + (under ? rise : -rise) * ks;
      sm.setAttribute('x1', a[0]); sm.setAttribute('y1', a[1]); sm.setAttribute('x2', a[0]); sm.setAttribute('y2', y2); sm.style.opacity = ks > 0.01 ? o : 0;
      el.style.transform = `translate(${(a[0] - 15).toFixed(1)}px,${(a[1] + (under ? rise + (1 - kp) * -8 : -rise - el.offsetHeight + (1 - kp) * 8)).toFixed(1)}px)`;
      el.style.opacity = (kp * o).toFixed(3); el.style.visibility = kp * o > 0.004 ? 'visible' : 'hidden';
    });
  }
  function dots(cv, across, down, x0, y0, wide, tall, look) {              // a view of the body in dots, from the same scan: across and down say which two axes are looked at
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    const k = dpr(); if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
    const pad = look.pad, s = Math.min((w - pad * 2) / wide, (h - pad * 2) / tall), st = look.step, cols = Math.ceil(wide * s / st) + 1, rows = Math.ceil(tall * s / st) + 1, ox = (w - wide * s) / 2, oy = (h + tall * s) / 2;
    const grid = name => { const pos = G.clouds[name].pos, g = new Uint8Array(cols * rows); for (let i = 0; i < pos.length; i += 3) { const c = Math.floor((pos[i + across] - x0) * s / st), r = Math.floor((pos[i + down] - y0) * s / st); if (c >= 0 && c < cols && r >= 0 && r < rows) g[r * cols + c] = 1; } return g; };
    const body = grid('body'), mark = (g, ghost, skip) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (g[r * cols + c] && !(skip && skip[r * cols + c])) { x.beginPath(); x.arc(ox + c * st + st / 2, oy - r * st - st / 2, ghost ? st * 0.26 : st * 0.37, 0, 7); ghost ? x.stroke() : x.fill(); } };
    x.fillStyle = look.body; mark(body);
    PIECES.forEach((p, i) => { const gone = S.left[i] > 0.5; x.fillStyle = p.k === 'Position' ? look.red : look.piece; x.strokeStyle = look.ghost; x.lineWidth = 0.7; mark(grid(p.on), gone, gone ? body : null); });
    return { s, ox, oy };
  }
  function levelsNow() { const m = G.measures, e = i => ease(S.left[i]); return { head: lerp(m.head[0], m.head[1], e(3)), back: lerp(m.back[0], m.back[1], e(2)), belly: lerp(m.clear[0], m.clear[1], e(0)) }; }
  function levels() {                                                      // the card: three heights, and the profile in dots with a tick at each; the pieces still worn are the bright ones
    const m = G.measures, lv = levelsNow(), f = v => v < 0.995 ? Math.round(v * 100) + ' cm' : T.num(v, 2) + ' m';
    $('#levels').innerHTML = [[T.levels[0], lv.head], [T.levels[1], lv.back], [T.levels[2], lv.belly]].map(([n, v]) => `<dt>${n}</dt><dd>${f(v)}</dd>`).join('');
    const key = S.left.map(l => l.toFixed(2)).join(); if (key === G.drawn) return; G.drawn = key;
    const side = $('#side'), d = dots(side, 0, 2, -1.36, 0, 2.34, 1.62, { pad: 9, step: 3, body: 'rgba(17,17,19,.38)', piece: '#111113', red: '#C22B1F', ghost: 'rgba(17,17,19,.38)' });
    if (d) { const x = side.getContext('2d'); x.fillStyle = '#111113'; for (const z of [lv.head, lv.back, lv.belly]) x.fillRect(side.clientWidth - 8, Math.round(d.oy - z * d.s), 8, 1); }
  }
  function read() {                                                        // which chapter the page is at, and what that means for each piece
    const box = $('#shed').getBoundingClientRect(), K = pace(); S.c = clamp((-box.top / innerHeight + lead(K)) / K, 0, SHOTS.length - 1);
    const before = S.left.filter(l => l < 0.5).length;
    PIECES.forEach((p, i) => { S.left[i] = clamp((S.c - (i + 1.3)) / 0.6, 0, 1); });
    const worn = S.left.filter(l => l < 0.5).length, on = box.bottom > 90;
    const hint = $('#hint'); if (hint) hint.style.opacity = S.c > 0.25 ? 0 : 1;
    root.toggleAttribute('data-opening', S.c < 0.4); root.style.setProperty('--c', S.c.toFixed(3));   // the page may fade its opening with it                      // on the opening the body is alone with its name: the pill and the card come with the first chapter
    $('#count').textContent = `${worn}/4`; $('#worn').textContent = worn === 4 ? T.whole : worn ? T.worn(worn) : T.bare; S.worn = worn;
    if (worn !== before) { G.sweep = !G.sweep; $('#card').style.setProperty('--sweep', G.sweep ? '70%' : '-70%'); }               // the card catches the light each time the body changes
    levels(); S.dirty = true;
  }
  function bind() {
    const cv = G.canvas, stage = $('#stage'); let held = null;
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; held = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
    cv.addEventListener('pointermove', e => { if (!held) return; S.turn -= (e.clientX - held.x) * 0.3; S.tilt = clamp(S.tilt + (e.clientY - held.y) * 0.15, -12, 40); held = { x: e.clientX, y: e.clientY }; S.dirty = true; });
    const up = () => { held = null; cv.classList.remove('drag'); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const point = e => {                                                   // the lens follows the pointer while it is over the bench, and goes back to the head otherwise
      const r = stage.getBoundingClientRect(), inside = e.clientY > r.top && e.clientY < r.bottom && !!root.contains(e.target) && !e.target.closest?.('.dock,.card,.cell,.ch>div,.ch-open,a,button');
      S.ptr = inside ? { x: e.clientX - r.left, y: e.clientY - r.top } : null; S.dirty = true;
    };
    on(window, 'pointermove', e => { if (e.pointerType !== 'touch') point(e); }, { passive: true });
    cv.addEventListener('click', point);
    on(document.documentElement, 'pointerleave', () => { S.ptr = null; S.dirty = true; });
    on(window, 'scroll', read, { passive: true }); on(window, 'resize', () => { resize(); read(); });
  }
  function frame() {
    const L = S.lens, a = S.ptr ?? S.anchor;
    if (a) { const dx = a.x - L.x, dy = a.y - L.y, dr = G.lensR * (S.ptr ? 1 : 0.74) - L.r; if (Math.abs(dx) + Math.abs(dy) + Math.abs(dr) > 0.4) { const q = L.x < -900 || REDUCE ? 1 : 0.24; L.x += dx * q; L.y += dy * q; L.r += dr * q; S.dirty = true; } }
    if (S.late && !S.dirty && performance.now() - G.readAt > 110) S.dirty = true;
    if (S.dirty || G.settle > 0) { G.settle = S.dirty ? 36 : G.settle - 1; S.dirty = false; draw(); layout(); if (!S.ptr && L.x < -900) S.dirty = true; }   // a few more frames while the pill closes up
    if (alive) requestAnimationFrame(frame);
  }
  const picture = src => { const im = new Image(); im.src = src; return im.decode().then(() => im); };
  async function start() {
    const cv = $('#gl'); G.canvas = cv;
    gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: STILL });
    if (!gl) { $('#load').textContent = T.noGL; $('.hud').hidden = true; return; }
    let kit, scan, meshes, skins, clouds, shadow, plate;
    try {
      [kit, scan] = await Promise.all(['pieces.json', 'scan.json'].map(f => fetch(B + f).then(r => r.json())));
      [meshes, skins, clouds, shadow, plate] = await Promise.all([Promise.all(Object.values(kit.pieces).map(p => bytes(B + p.file))), Promise.all(Object.values(kit.pieces).map(p => p.fab ? bytes(B + p.fab).catch(() => null) : null)), Promise.all(Object.values(scan.clouds).map(c => bytes(B + c.file))), picture(B + 'shadow.png'), picture(B + 'plate.webp').catch(() => null), document.fonts.ready]);
    } catch { $('#load').textContent = T.failed; return; }
    if (!alive) return;
    G.piece = program(gl, VS, FS); G.floor = program(gl, VS_FLOOR, FS_FLOOR); G.dots = program(gl, VS_DOT, FS_DOT);
    G.pieces = Object.fromEntries(Object.entries(kit.pieces).map(([name, info], i) => [name, buildPiece(info, meshes[i], skins[i])]));
    G.clouds = Object.fromEntries(Object.entries(scan.clouds).map(([name, info], i) => [name, buildCloud(info, G.pieces[name], clouds[i])]));
    G.moult = PIECES.map(p => cloudVao(G.clouds[p.on].buf, G.clouds[p.off].buf));
    G.measures = scan.measures; G.box = new Float32Array(scan.measures.shadow); G.redIndex = kit.palette.findIndex(m => m.name === 'red');
    const pal = new Float32Array(36), palPR = new Float32Array(24), palB = new Float32Array(36), palBPR = new Float32Array(24);
    kit.palette.forEach((m, i) => { const b = BLACK[m.name], t = TRUE[m.name]; pal.set(t ? t[0] : m.color, i * 3); palPR.set([t ? t[1] : m.rough, m.metal], i * 2); palB.set(b ? b[0] : m.color, i * 3); palBPR.set([b ? b[1] : m.rough, m.metal], i * 2); });
    gl.useProgram(G.piece.p); gl.uniform1f(G.piece.u.uFab, kit.fab || 0.6); gl.uniform3fv(G.piece.u.uPal, pal); gl.uniform2fv(G.piece.u.uPR, palPR); gl.uniform3fv(G.piece.u.uPalB, palB); gl.uniform2fv(G.piece.u.uPRB, palBPR);
    G.shadow = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.shadow); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shadow);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    G.floorMesh = gl.createVertexArray(); gl.bindVertexArray(G.floorMesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-8, -8, 8, -8, -8, 8, 8, 8]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    G.pickTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.pickTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 4, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    G.pickDepth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, G.pickDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 4, 4);
    G.pickFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, G.pickFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, G.pickTex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, G.pickDepth); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (plate) { G.plate = $('#plate'); G.plate.src = plate.src; G.plate.hidden = false; }
    $('#load').style.display = 'none'; resize();
    // the pill: four slots, four discs with the portrait of their piece, four stems
    G.tall = []; G.slotEls = PIECES.map(() => { const i = document.createElement('i'); $('#slots').append(i); return i; });
    G.cells = PIECES.map((p, i) => {
      const b = document.createElement('button'), tall = Math.round(G.pieces[p.off].hi[2] * 100);
      b.className = 'cell'; b.type = 'button'; G.tall[i] = tall; b.setAttribute('aria-label', T.goTo(p.k)); b.innerHTML = `<i style="background-image:url(${thumb(p.off)})"></i><span><b>${p.k}</b><em>${T.stands(tall)}</em></span>`;
      b.addEventListener('click', () => { const K = pace(), y = $('#shed').getBoundingClientRect().top + scrollY + ((i + 2) * K - lead(K)) * innerHeight, l = window.__lenis; if (l) l.scrollTo(y, { immediate: REDUCE }); else scrollTo({ top: y, behavior: REDUCE ? 'auto' : 'smooth' }); }); $('#cells').append(b); return b;
    });
    G.stems = PIECES.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); $('#stems').append(l); return l; });
    // the tags: each piece named on the body with the organ it is, from the first scroll until the first drop
    G.tags = PIECES.map((p, i) => { const d = document.createElement('div'); d.className = 'otag'; d.innerHTML = `<b>${p.k}${p.k === 'Position' ? '<i></i>' : ''}</b><span>${T.organ?.[i] || ''}</span>`; $('#tags')?.append(d); return d; });
    G.tstems = PIECES.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('class', 'ts'); $('#stems').append(l); return l; });
    bind(); read();
    if (STILL) { const still = () => { draw(); if (!S.ptr) Object.assign(S.lens, S.anchor); draw(); layout(); layout(); }; window.mue = Object.assign(window.mue || {}, { S, read, shot: still }); still(); return; }
    if (alive) requestAnimationFrame(frame);
  }
  start().catch(e => { console.error(e); const l = $('#load'); if (l) l.textContent = T.drawFailed; });
  document.fonts?.ready.then(() => { G.outW = null; S.dirty = true; });
  return {
    setLang(next) {
      T = next; S.under = -1; G.drawn = null; G.outW = null;
      (G.tags || []).forEach((d, i) => { d.querySelector('span').textContent = T.organ?.[i] || ''; });
      (G.cells || []).forEach((b, i) => { const p = PIECES[i]; b.setAttribute('aria-label', T.goTo(p.k)); const em = b.querySelector('em'); if (em) em.textContent = T.stands(G.tall[i]); });
      const w = $('#worn'); if (w && G.measures) w.textContent = S.worn === 4 ? T.whole : S.worn ? T.worn(S.worn) : T.bare;
      if (G.measures) { levels(); S.dirty = true; }
    },
    destroy() { alive = false; life.end(); try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} },
  };
}

// ---------------------------------------------------------------- the relief, in dots
const NX = 327, NY = 466, CELL = 30;                                     // the survey: one height every 30 m, row 0 in the south
let reliefJob = null;
function relief() {
  return reliefJob ??= (async () => {
    const [b, M] = await Promise.all([bytes(B + 'hauteur.png'), fetch(B + 'mission.json').then(r => r.json())]);
    const H = new Float32Array(NX * NY); for (let i = 0; i < NX * NY; i++) H[i] = (b[i * 3] * 256 + b[i * 3 + 1]) / 20 + 600;
    const at = (j, i) => H[clamp(i, 0, NY - 1) * NX + clamp(j, 0, NX - 1)];
    const mix2 = (g, nx, ny, fx, fy) => { fx = clamp(fx, 0, nx - 1.001); fy = clamp(fy, 0, ny - 1.001); const j = fx | 0, i = fy | 0, u = fx - j, v = fy - i, k = i * nx + j; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + nx] * (1 - u) + g[k + nx + 1] * u) * v; };
    const Hm = (x, y) => mix2(H, NX, NY, x / CELL, y / CELL);
    const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    const Hc = (x, y) => { const fx = x / CELL, fy = y / CELL, j = Math.floor(fx), i = Math.floor(fy), u = fx - j, v = fy - i, row = k => cub(at(j - 1, i + k), at(j, i + k), at(j + 1, i + k), at(j + 2, i + k), u); return cub(row(-1), row(0), row(1), row(2), v); };
    // how dark each place is: a low sun in the west-north-west, as on the map, and the shadows the relief casts
    const el = 24 * RAD, sun = [-0.954 * Math.cos(el), 0.30 * Math.cos(el), Math.sin(el)], rise = Math.tan(el), dark = new Float32Array(NX * NY);
    for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) {
      const x = j * CELL, y = i * CELL, z = H[i * NX + j]; let lit = 1;
      for (let d = 45; d < 6000; d += 30 + d * 0.05) if (Hm(x - 0.954 * d, y + 0.30 * d) > z + rise * d + 4) { lit = 0.12; break; }
      const nx = (at(j - 1, i) - at(j + 1, i)) / (2 * CELL), ny = (at(j, i - 1) - at(j, i + 1)) / (2 * CELL), nd = Math.max(0, (nx * sun[0] + ny * sun[1] + sun[2]) / Math.hypot(nx, ny, 1));
      dark[i * NX + j] = clamp(1 - (0.2 + 0.8 * lit * Math.pow(nd, 0.8) * 1.25), 0.05, 1);
    }
    const grid = (nx, ny) => { const o = new Uint32Array((nx - 1) * (ny - 1) * 6); let n = 0; for (let i = 0; i < ny - 1; i++) for (let j = 0; j < nx - 1; j++) { const k = i * nx + j; o[n++] = k; o[n++] = k + 1; o[n++] = k + nx; o[n++] = k + 1; o[n++] = k + nx + 1; o[n++] = k + nx; } return o; };
    const base = new Float32Array(NX * NY * 4); for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) base.set([j * CELL, i * CELL, H[i * NX + j], dark[i * NX + j]], (i * NX + j) * 4);
    // around the crater the same survey is drawn finer, one dot every 6 m, with smooth heights in between
    const FN = 501, FS_ = 6, FX = 3400, FY = 7100, fine = new Float32Array(FN * FN * 4), fz = new Float32Array(FN * FN);
    for (let i = 0; i < FN; i++) for (let j = 0; j < FN; j++) { const x = FX + j * FS_, y = FY + i * FS_, z = Hc(x, y); fz[i * FN + j] = z; fine.set([x, y, z, mix2(dark, NX, NY, x / CELL, y / CELL)], (i * FN + j) * 4); }
    const Hf = (x, y) => mix2(fz, FN, FN, (x - FX) / FS_, (y - FY) / FS_);
    const sees = (a, b) => { for (let i = 8; i < 300; i++) { const t = i / 300; if (Hm(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) > lerp(a[2], b[2], t) + 1) return false; } return true; };
    const slope = (x, y) => Math.atan(Math.hypot(Hm(x + CELL, y) - Hm(x - CELL, y), Hm(x, y + CELL) - Hm(x, y - CELL)) / (2 * CELL)) / RAD;
    return { M, Hm, Hf, sees, slope, base, baseIdx: grid(NX, NY), fine, fineIdx: grid(FN, FN), win: [FX, FY, FX + (FN - 1) * FS_, FY + (FN - 1) * FS_] };
  })();
}
const VS_T = `#version 300 es
layout(location=0) in vec4 aP;                                                    // east, north, altitude in metres, and how dark the ground is there
uniform mat4 uVP; uniform vec3 uEye; uniform vec4 uWin; uniform float uStep, uFocal, uSink, uKind, uFar, uMark, uFill, uMax, uNear;
out float vA;
void main(){
  vec3 p = aP.xyz; float d = distance(uEye, p);
  bool inside = uSink > .5 && p.x > uWin.x + 40. && p.x < uWin.z - 40. && p.y > uWin.y + 40. && p.y < uWin.w - 40.;   // where the finer drawing takes over
  if (uKind < .5) { vA = aP.w; if (inside) p.z -= 700.; gl_PointSize = 1.; }       // the ground itself, which hides what is behind it
  else if (uKind < 1.5) {                                                         // one dot for each height: the darker the ground, the bigger the dot
    p += normalize(uEye - p) * uStep * .6;
    float size = uFocal * uStep / d * uFill * sqrt(aP.w);
    gl_PointSize = clamp(size, 1., uMax);
    vA = min(size * size, 1.) * (1. - .7 * smoothstep(uFar * .2, uFar, d)) * smoothstep(uStep * uNear, uStep * uNear * 3., d);
  } else { p += normalize(uEye - p) * 30.; gl_PointSize = uMark; vA = 1.; }        // the way in
  gl_Position = uVP * vec4(p, 1.);
  if (uKind > .5 && inside) gl_Position = vec4(2., 2., 2., 1.);
}`;
const FS_T = `#version 300 es
precision highp float;
in float vA; out vec4 o; uniform float uKind; uniform vec3 uInk, uGround;
void main(){
  if (uKind < .5) { o = vec4(uGround * (1. - .10 * vA), 1.); return; }
  float a = vA * smoothstep(.5, .36, length(gl_PointCoord - .5)); if (a < .01) discard;
  o = vec4(uInk * a, a);
}`;
function reliefView(cv, T, fine) {                                       // one drawing of the relief on one canvas; the porthole and the crater glass each have theirs
  const g = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: STILL }); if (!g) return null;
  const pr = program(g, VS_T, FS_T), u = pr.u, marks = [];
  const mesh = (pts, idx) => {
    const vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, pts, g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    if (idx) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW); }
    return { vao, n: pts.length / 4, ni: idx ? idx.length : 0 };
  };
  const base = mesh(T.base, T.baseIdx), win = fine ? mesh(T.fine, T.fineIdx) : null;
  return {
    mark(pts, px) { marks.push({ m: mesh(new Float32Array(pts)), px }); },
    draw(eye, f, fov, near, far, look) {
      const k = dpr(), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const tf = Math.tan(fov * RAD / 2), cam = lens3(eye, f, tf, w / h, near, far, [0, 0]);
      g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(pr.p);
      g.uniformMatrix4fv(u.uVP, false, cam.vp); g.uniform3fv(u.uEye, eye); g.uniform4fv(u.uWin, T.win); g.uniform1f(u.uFocal, h / (2 * tf)); g.uniform1f(u.uFar, far); g.uniform1f(u.uFill, look.fill); g.uniform1f(u.uMax, look.max * k); g.uniform1f(u.uNear, look.near);
      g.uniform3f(u.uInk, 0.043, 0.043, 0.047); g.uniform3f(u.uGround, 0.93, 0.935, 0.935);
      const pass = (m, kind, step, how) => { g.uniform1f(u.uKind, kind); g.uniform1f(u.uStep, step); g.uniform1f(u.uSink, win && m === base ? 1 : 0); g.bindVertexArray(m.vao); how(m); };
      const tris = m => g.drawElements(g.TRIANGLES, m.ni, g.UNSIGNED_INT, 0), pts = m => g.drawArrays(g.POINTS, 0, m.n);
      g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.depthMask(true); pass(base, 0, 30, tris); if (win) pass(win, 0, 6, tris);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); pass(base, 1, 30, pts); if (win) pass(win, 1, 6, pts);
      for (const { m, px } of marks) { g.uniform3f(u.uInk, 1, 1, 1); g.uniform1f(u.uMark, (px + 3) * k); pass(m, 2, 30, pts); g.uniform3f(u.uInk, 0.043, 0.043, 0.047); g.uniform1f(u.uMark, px * k); pass(m, 2, 30, pts); }
      return Object.assign(cam, { w: cv.clientWidth, h: cv.clientHeight, tf, at: p => cam.project(p, cv.clientWidth, cv.clientHeight) });
    },
  };
}
const bearing = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD + 360) % 360;
const metres = (v, T) => v >= 995 ? T.num(v / 1000, 2) + ' km' : Math.round(v) + ' m';
function spread(list, wide) {                                            // list: things with a place on screen (q) and a tag (el); names that would sit on each other step down
  const put = [];
  for (const it of [...list].sort((a, b) => a.q[1] - b.q[1])) {
    let dy = 0; for (const o of put) if (Math.abs(o.x - it.q[0]) < wide && Math.abs(o.y - it.q[1] - dy) < 27) dy = o.y + 27 - it.q[1];
    put.push({ x: it.q[0], y: it.q[1] + dy }); it.el.style.transform = `translate(${it.q[0].toFixed(1)}px,${(it.q[1] - 12).toFixed(1)}px)`; it.el.firstChild.style.transform = `translateY(${dy.toFixed(1)}px)`;
  }
}
function tagEl(parent) { const el = document.createElement('p'); el.className = 'tag'; el.innerHTML = '<span></span>'; parent.append(el); return el; }
function whenNear(el, go, life) { if (STILL) return go(); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '80% 0px' }); io.observe(el); life.add(() => io.disconnect()); }
function whileSeen(el, tick, life) {                                           // run a drawing only while it is on screen
  let seen = false, running = false, last = 0;
  const loop = t => { if (!seen || !life.alive) { running = false; return; } tick(Math.min(0.1, (t - last) / 1000 || 0)); last = t; requestAnimationFrame(loop); };
  const io = new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); if (seen && !running && life.alive) { running = true; last = performance.now(); requestAnimationFrame(loop); } }); io.observe(el); life.add(() => io.disconnect());
}

/** The porthole: what the hood faces from where it stands, and what it has in sight from each of the two spots. */
export function mountHood(root, labels) {
  const $ = s => root.querySelector(s), life = lifetime(), on = life.on, api = { lang: () => {} };
  let T = labels;
  async function startHood() {
    const port = $('#port'); let R, view;
    try { R = await relief(); view = reliefView($('#hood'), R, true); } catch { view = null; }
    if (!life.alive) return;
    if (!view) { port.insertAdjacentHTML('beforeend', `<p class="off">${T.noGLshort}</p>`); $('#aim').hidden = true; return; }
    const st = R.M.stations, km = p => [p[0] * 1000, p[1] * 1000], EYE = 0.55;                                       // the hood standing alone is 55 cm tall
    const spots = [[0, km(st.CAMERA)], [1, km(st.CAMERA_ALT)]].map(([k, p]) => ({ k, p, eye: [p[0], p[1], R.Hf(p[0], p[1]) + EYE], slope: Math.round(R.slope(p[0], p[1])) }));
    const targets = [[0, R.M.dome, 0], [1, st.SEISMO, 0.3], [2, st.GAS, 0.44], [3, st.POSITION, 0.95]].map(([k, p, tall]) => { const q = km(p); return { k, p: [q[0], q[1], R.Hm(q[0], q[1]) + tall], el: tagEl($('#marks')) }; });
    const top = [targets[0].p]; for (const r of [60, 120]) for (let a = 0; a < 8; a++) { const x = top[0][0] + Math.sin(a * 45 * RAD) * r, y = top[0][1] + Math.cos(a * 45 * RAD) * r; top.push([x, y, R.Hm(x, y)]); }   // the dome is a mass: seventeen places on its top
    const V = { spot: 0, eye: spots[0].eye.slice(), yaw: bearing(spots[0].eye, targets[0].p), pitch: 1, dirty: true };
    const apart = Math.round(Math.hypot(spots[0].p[0] - spots[1].p[0], spots[0].p[1] - spots[1].p[1])), seg = $('#spots');
    const list = () => {                                                   // from this spot: how far each thing is, and whether the relief hides it
      const s = spots[V.spot];
      $('#sight').innerHTML = `<li class="where"><b>${T.ground}</b><span>${T.slopeUp(s.slope, Math.round(s.eye[2] - EYE).toLocaleString('en').replace(',', ' '))}</span><i>${V.spot ? T.proposed(apart) : T.planned}</i></li>`
        + targets.map((t, n) => {
          const part = n ? 0 : top.filter(q => R.sees(s.eye, q)).length; t.seen = n ? R.sees(s.eye, t.p) : part > 0; t.far = Math.hypot(t.p[0] - s.eye[0], t.p[1] - s.eye[1]);
          return `<li class="${t.seen ? '' : 'out'}"><b>${T.targets[t.k]}</b><span>${metres(t.far, T)} · ${Math.round(bearing(s.eye, t.p))}°</span><i>${!t.seen ? T.behind : n ? T.inSight : T.domePart(part, top.length)}</i></li>`;
        }).join('');
      targets.forEach(t => { t.el.classList.toggle('hid', !t.seen); t.el.firstChild.innerHTML = `${T.targets[t.k]}<i>${t.seen ? metres(t.far, T) : T.hidden}</i>`; });
    };
    spots.forEach((s, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.innerHTML = `${T.spots[s.k]}<span>${T.slope(s.slope)}</span>`; s.btn = b;
      b.addEventListener('click', () => { V.spot = i; seg.style.setProperty('--at', i); seg.querySelectorAll('button').forEach((c, n) => c.setAttribute('aria-checked', n === i)); list(); V.dirty = true; });
      b.setAttribute('aria-checked', i === 0); seg.append(b);
    });
    list();
    hold(port, (dx, dy) => { V.yaw = (V.yaw - dx * 0.09 + 360) % 360; V.pitch = clamp(V.pitch + dy * 0.06, -24, 10); V.dirty = true; });
    on(window, 'resize', () => { V.dirty = true; });
    const tape = cam => {                                                  // the bearings along the top, read off the same camera as the ground below; a dot where each thing lies
      const cv = $('#tape'), k = dpr(), w = cam.w, h = cam.h; if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
      const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = INK; x.strokeStyle = 'rgba(11,11,12,.6)'; x.lineWidth = 1; x.font = '500 11px MXArchivo, Archivo, sans-serif'; x.textAlign = 'center';
      const y0 = h * 0.085, half = w * (w < 600 ? 0.26 : 0.3), yaw = V.yaw, flat = b => cam.at([cam.eye[0] + Math.sin(b * RAD) * 1000, cam.eye[1] + Math.cos(b * RAD) * 1000, cam.eye[2] + Math.tan(V.pitch * RAD) * 1000 * Math.cos((b - yaw) * RAD)]);
      x.beginPath();
      for (let b = Math.ceil((yaw - 40) / 5) * 5; b <= yaw + 40; b += 5) {
        const p = flat(b); if (p[2] <= 0 || Math.abs(p[0] - w / 2) > half) continue; const bb = (b + 360) % 360, px = Math.round(p[0]) + .5;
        x.moveTo(px, y0); x.lineTo(px, y0 + (bb % 15 === 0 ? 9 : 4)); if (bb % 15 === 0) x.fillText(bb % 90 === 0 ? 'NESW'[bb / 90] : bb + '°', px, y0 + 24);
      }
      x.stroke();
      for (const t of targets) { const p = flat(bearing(cam.eye, t.p)); if (p[2] > 0 && Math.abs(p[0] - w / 2) < half) { x.beginPath(); x.arc(p[0], y0 - 7, 3, 0, 7); t.seen ? x.fill() : x.stroke(); } }
    };
    const tick = () => {
      const goal = spots[V.spot].eye, d = Math.hypot(goal[0] - V.eye[0], goal[1] - V.eye[1], goal[2] - V.eye[2]);
      if (d > 0.05) { const q = REDUCE || STILL ? 1 : 0.09; V.eye = V.eye.map((v, i) => lerp(v, goal[i], q)); V.eye[2] = Math.max(V.eye[2], R.Hf(V.eye[0], V.eye[1]) + EYE); V.dirty = true; }
      if (!V.dirty) return; V.dirty = false;
      const cp = Math.cos(V.pitch * RAD), cam = view.draw(V.eye, [Math.sin(V.yaw * RAD) * cp, Math.cos(V.yaw * RAD) * cp, Math.sin(V.pitch * RAD)], 42, 0.4, 30000, { fill: 0.82, max: 9, near: 1.5 });
      const shown = targets.filter(t => { const p = t.q = cam.at(t.p), on = p[2] > 0 && p[0] > 0 && p[0] < cam.w && p[1] > cam.h * 0.3 && p[1] < cam.h; t.el.style.display = on ? '' : 'none'; return on; }); spread(shown, 130);
      tape(cam); $('#aim').innerHTML = `<b>${Math.round(V.yaw) % 360}°</b>${T.looking}`;
    };
    api.lang = () => { list(); spots.forEach(s => { s.btn.innerHTML = `${T.spots[s.k]}<span>${T.slope(s.slope)}</span>`; }); V.dirty = true; };
    if (STILL) { window.mue = Object.assign(window.mue || {}, { hood: { V, tick, spots } }); tick(); return; }
    whileSeen(port, tick, life);
  }
  whenNear(root, () => startHood().catch(e => console.error(e)), life);
  return { setLang(next) { T = next; api.lang(); }, destroy() { life.end(); } };
}

/** The crater glass: the whole site, turned in the hand, the four stations and the way in. */
export function mountCrater(root, labels) {
  const $ = s => root.querySelector(s), life = lifetime(), on = life.on, api = { lang: () => {} };
  let T = labels;
  async function startCrater() {
    const disc = $('#disc'); let R, view;
    try { R = await relief(); view = reliefView($('#crater'), R, false); } catch { view = null; }
    if (!life.alive) return;
    if (!view) { disc.insertAdjacentHTML('beforeend', `<p class="fine" style="position:absolute;inset:0;display:grid;place-items:center;padding:0 20%;text-align:center">${T.noGLshort}</p>`); $('#north').hidden = true; return; }
    const M = R.M, km = p => [p[0] * 1000, p[1] * 1000], up = (p, lift = 0) => [p[0], p[1], R.Hm(p[0], p[1]) + lift], c = up(km(M.dome));
    const way = [];
    for (const leg of ['START>SEISMO', 'SEISMO>GAS', 'GAS>POSITION', 'POSITION>CAMERA']) { const pts = M.legs[leg].map(km); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45)); for (let s = 0; s < n; s++) way.push(...up([lerp(a[0], b[0], s / n), lerp(a[1], b[1], s / n)]), 1); } }
    view.mark(way, 3);
    const pins = [M.stations.SEISMO, M.stations.GAS, M.stations.POSITION, M.stations.CAMERA, M.start].map((p, n) => ({ p: up(km(p), 8), el: tagEl($('#pins')), n }));
    const name = () => pins.forEach(q => { q.el.firstChild.innerHTML = q.n < 4 ? `<u>${q.n + 1}</u>${T.pins[q.n]}` : T.pins[q.n]; }); name(); api.lang = name;
    const V = { az: 200, el: 38, dirty: true }, held = hold(disc, (dx, dy) => { V.az = (V.az - dx * 0.35 + 360) % 360; V.el = clamp(V.el + dy * 0.2, 22, 70); V.dirty = true; });
    on(window, 'resize', () => { V.dirty = true; });
    const tick = dt => {
      if (!REDUCE && !STILL && !held()) { V.az = (V.az + dt * 2.2) % 360; V.dirty = true; }
      if (!V.dirty) return; V.dirty = false;
      const ce = Math.cos(V.el * RAD), dist = 5000, eye = [c[0] + Math.sin(V.az * RAD) * ce * dist, c[1] + Math.cos(V.az * RAD) * ce * dist, c[2] + Math.sin(V.el * RAD) * dist];
      let f = c.map((v, i) => v - eye[i]); const fl = Math.hypot(...f); f = f.map(v => v / fl);
      const cam = view.draw(eye, f, 30, 200, 40000, { fill: 1.08, max: 30, near: 2 });
      for (const p of pins) p.q = cam.at(p.p); spread(pins, 112);
      const b = -(V.az + 180) * RAD, R = root.querySelector('#glass').clientWidth * 0.5 * 0.88 + 5;                                  // north rides the rim as the crater turns
      $('#north').style.transform = `translate(${(Math.sin(b) * R).toFixed(1)}px,${(-Math.cos(b) * R).toFixed(1)}px)`;
    };
    if (STILL) { window.mue = Object.assign(window.mue || {}, { crater: { V, tick } }); tick(0); return; }
    whileSeen(disc, tick, life);
  }
  whenNear(root, () => startCrater().catch(e => console.error(e)), life);
  return { setLang(next) { T = next; api.lang(); }, destroy() { life.end(); } };
}
