// La carte en lumière : une carte réelle (63 × 88 mm) posée devant un fond de velours,
// éclairée par une seule lampe. Tout est calculé par rayon : la carte, son relief,
// son foil à réseau de diffraction, et l'ombre portée sur le fond.

export const VERT = `
attribute vec2 p;
varying vec2 vNdc;
void main() { vNdc = p; gl_Position = vec4(p, 0.0, 1.0); }
`;

export const FRAG = `
precision highp float;
varying vec2 vNdc;

uniform sampler2D uA;      // l'illustration de la carte (sRGB)
uniform sampler2D uB;      // r: poids du foil, g: relief gravé, b: orientation des traits
uniform vec2 uRes;         // taille du canvas en px
uniform vec2 uTexel;       // 1 / taille de texture
uniform float uAspect;     // largeur / hauteur du canvas
uniform float uCamZ;
uniform vec2 uTilt;        // rotation de la carte (x, y) en radians
uniform vec3 uLight;       // position de la lampe
uniform float uSigma;      // largeur de la bande de diffraction
uniform float uTime;
uniform float uShift;     // décalage vertical de la carte (téléphone, sous le titre)

const float CARD_W = 0.7159;   // 63 / 88
const float BACK_Z = -0.14;
const float TAN_H = 0.2679;    // tan(15°)

mat3 rot(vec2 t) {
  float cx = cos(t.x), sx = sin(t.x), cy = cos(t.y), sy = sin(t.y);
  mat3 rx = mat3(1.0, 0.0, 0.0,  0.0, cx, sx,  0.0, -sx, cx);
  mat3 ry = mat3(cy, 0.0, -sy,  0.0, 1.0, 0.0,  sy, 0.0, cy);
  return ry * rx;
}

// courbes CIE (ajustement de Wyman, Sloan & Shirley)
float g(float x, float m, float s1, float s2) { float t = (x - m) / (x < m ? s1 : s2); return exp(-0.5 * t * t); }
vec3 spectrum(float l) {
  float X = 1.056 * g(l, 599.8, 37.9, 31.0) + 0.362 * g(l, 442.0, 16.0, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2);
  float Y = 0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1);
  float Z = 1.217 * g(l, 437.0, 11.8, 36.0) + 0.681 * g(l, 459.0, 26.0, 13.8);
  vec3 c = vec3( 3.2406 * X - 1.5372 * Y - 0.4986 * Z,
                -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
                 0.0557 * X - 0.2040 * Y + 1.0570 * Z);
  return max(c, 0.0);
}

float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec3 ro = vec3(0.0, 0.0, uCamZ);
  vec3 rd = normalize(vec3(vNdc.x * TAN_H * uAspect, (vNdc.y + uShift) * TAN_H, -1.0));
  mat3 R = rot(uTilt);
  vec3 n0 = R * vec3(0.0, 0.0, 1.0);
  vec3 ax = R * vec3(1.0, 0.0, 0.0);
  vec3 ay = R * vec3(0.0, 1.0, 0.0);
  vec3 L = uLight;

  vec3 col;
  float tc = -dot(ro, n0) / dot(rd, n0);
  vec3 P = ro + tc * rd;
  vec2 lp = vec2(dot(P, ax), dot(P, ay));
  float sd = sdRound(lp, vec2(CARD_W * 0.5, 0.5), 0.034);
  float px = 2.0 / uRes.y * uCamZ * TAN_H;     // taille d'un pixel sur la carte

  // ---------- fond : velours, lumière de la lampe, ombre de la carte
  float tb = (BACK_Z - ro.z) / rd.z;
  vec3 B = ro + tb * rd;
  vec3 lb = L - B;
  float db = length(lb);
  float lamB = max(lb.z / db, 0.0);
  float attB = 1.0 / (1.0 + 0.9 * db * db);
  float s = -dot(B, n0) / dot(lb, n0);
  float shadow = 1.0;
  if (s > 0.0 && s < 1.0) {
    vec3 Q = B + s * lb;
    vec2 q = vec2(dot(Q, ax), dot(Q, ay));
    float pen = 0.012 + 0.9 * length(Q - B) / max(length(L - Q), 0.05);
    shadow = smoothstep(-pen, pen, sdRound(q, vec2(CARD_W * 0.5, 0.5), 0.034));
  }
  float grainB = hash(floor(B.xy * 900.0)) * 0.5 + 0.75;
  vec3 back = vec3(0.034, 0.033, 0.036) * grainB * (0.18 + 2.6 * lamB * attB) * mix(0.28, 1.0, shadow);
  col = back;

  if (sd < px * 1.5 && tc > 0.0) {
    vec2 uv = vec2(lp.x / CARD_W + 0.5, 0.5 - lp.y);
    vec3 alb = pow(texture2D(uA, uv).rgb, vec3(2.2));
    vec4 Bt = texture2D(uB, uv);
    float foil = Bt.r;

    // relief gravé -> normale
    float hx = texture2D(uB, uv + vec2(uTexel.x, 0.0)).g - texture2D(uB, uv - vec2(uTexel.x, 0.0)).g;
    float hy = texture2D(uB, uv - vec2(0.0, uTexel.y)).g - texture2D(uB, uv + vec2(0.0, uTexel.y)).g;
    vec3 nl = normalize(vec3(-hx * 1.6, -hy * 1.6, 1.0));
    vec3 N = R * nl;

    vec3 l = L - P; float dl = length(l); l /= dl;
    vec3 v = normalize(ro - P);
    vec3 h = normalize(l + v);
    float att = 1.0 / (1.0 + 0.55 * dl * dl);
    float I = 2.4 * att;
    float dif = max(dot(N, l), 0.0);
    float nh = max(dot(N, h), 0.0);

    // l'impression : diffuse, un peu moins là où le foil domine
    vec3 print = alb * (0.03 + I * dif) * (1.0 - 0.4 * foil);
    // le foil : un miroir teinté par l'encre qui le recouvre
    vec3 metal = mix(vec3(0.7), alb, 0.3) * (0.03 + 0.85 * I * pow(nh, 18.0)) * foil;

    // diffraction : les stries suivent les traits de l'illustration
    // un réseau de fond régulier (le film holographique), dévié par la gravure de l'illustration
    float th = 0.42 * sin(Bt.b * 6.2831853);
    vec3 g0 = R * vec3(cos(th), -sin(th), 0.0);
    vec3 gW = normalize(g0 - N * dot(g0, N));
    vec3 tW = normalize(cross(N, gW));
    vec3 w = l + v;
    float u = abs(dot(w, gW));
    float along = dot(w, tW);
    float lobe = exp(-(along * along) / (uSigma * uSigma));
    float d = 1350.0;
    vec3 spec = vec3(0.0);
    for (int m = 1; m <= 2; m++) {
      float lam = d * u / float(m);
      if (lam > 385.0 && lam < 730.0) spec += spectrum(lam) * (m == 1 ? 1.0 : 0.3);
    }
    float lum = dot(spec, vec3(0.2126, 0.7152, 0.0722));
    spec = mix(vec3(lum), spec, 0.8);
    float near = pow(nh, 3.0);
    vec3 c = print + metal + spec * lobe * near * I * 1.9 * foil;
    // vernis : un reflet net qui traverse la carte
    c += vec3(pow(nh, 300.0) * 0.22 * I);

    float a = 1.0 - smoothstep(-px, px, sd);
    col = mix(col, c, a);
  }

  col = aces(col * 1.12);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (2.2 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`;
