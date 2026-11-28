import { MAX_BLADES, TAB_S0, TAB_S1 } from './corolla-constants';

export const SLAB_VS = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uSA[${MAX_BLADES}];
uniform vec4 uSB[${MAX_BLADES}];
uniform vec4 uSC[${MAX_BLADES}];
uniform vec4 uGeo;
uniform vec2 uPivot;
uniform vec4 uMap;
uniform vec4 uPl;
uniform vec4 uPl2;
uniform vec4 uPl3;
uniform vec3 uRes;
uniform vec2 uShade;
out vec2 vP;
flat out vec4 vA;
flat out vec4 vB;
flat out vec4 vC;
void main() {
    int id = gl_VertexID / 6;
    int c = gl_VertexID - id * 6;
    int corner = c < 3 ? c : (c == 3 ? 2 : (c == 4 ? 1 : 3));
    vec4 A = uSA[id];
    vec4 B = uSB[id];
    vec4 C = uSC[id];
    vec2 u = A.xy;
    vec2 nO = B.x * vec2(u.y, -u.x);
    float pad = 4.0 / uMap.w + uShade.y;
    float r0 = uGeo.w + C.x;
    float s = (corner >> 1) == 0 ? r0 - pad : r0 + uGeo.y + pad;
    float k = ((corner & 1) == 0 ? -1.0 : 1.0) * (B.y + pad);
    vec2 local = s * u + k * nO;
    vP = local;
    vA = A;
    vB = B;
    vC = C;
    vec2 px = uMap.xy + uPivot * uMap.z + local * uMap.w;
    vec2 rel = px - uPl.xy;
    float D = uRes.z;
    float x2 = rel.x * uPl3.x - rel.y * uPl2.w * uPl3.y;
    float y2 = rel.y * uPl2.z;
    float w = max((D + rel.y * uPl2.w * uPl3.x + rel.x * uPl3.y) / D, 0.05);
    vec2 r = vec2(uPl2.x * x2 + uPl2.y * y2, -uPl2.y * x2 + uPl2.x * y2);
    vec2 scr = r + (uPl.xy + uPl.zw) * w;
    gl_Position = vec4(scr / uRes.xy * 2.0 - w, 0.0, w);
}`;

export const SLAB_FS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vP;
flat in vec4 vA;
flat in vec4 vB;
flat in vec4 vC;
uniform vec4 uGeo;
uniform vec4 uGeo2;
uniform sampler2D uTab;
uniform vec4 uTabC;
uniform vec4 uFilm;
uniform vec4 uRing;
uniform vec4 uRing2;
uniform vec3 uLite;
uniform vec3 uHot;
uniform vec3 uPink;
uniform vec3 uWarm;
uniform vec3 uLight;
uniform vec4 uLook;
uniform vec2 uShade;
out vec4 outColor;

const float PI = 3.14159265;

vec3 film(float row0, float c, float sl) {
    float u = (0.5 + clamp(sl, 0.0, 1.0) * 31.0) / 32.0;
    float v = (row0 + 0.5 + clamp(c, 0.0, 1.0) * 31.0) / 128.0;
    return textureLod(uTab, vec2(u, v), 0.0).rgb;
}

vec3 film2(float row0, float c, float sl, float side) {
    if (side <= 0.001) return film(row0, c, sl);
    if (side >= 0.999) return film(row0 + 32.0, c, sl);
    return mix(film(row0, c, sl), film(row0 + 32.0, c, sl), side);
}

float sdEllipse(vec2 p, vec2 ab) {
    p = abs(p);
    if (abs(ab.x - ab.y) < 1e-3 * ab.y) return length(p) - ab.x;
    if (p.x > p.y) { p = p.yx; ab = ab.yx; }
    float l = ab.y * ab.y - ab.x * ab.x;
    float m = ab.x * p.x / l;
    float m2 = m * m;
    float n = ab.y * p.y / l;
    float n2 = n * n;
    float c = (m2 + n2 - 1.0) / 3.0;
    float c3 = c * c * c;
    float q = c3 + m2 * n2 * 2.0;
    float d = c3 + m2 * n2;
    float g = m + m * n2;
    float co;
    if (d < 0.0) {
        float h = acos(clamp(q / c3, -1.0, 1.0)) / 3.0;
        float s = cos(h);
        float t = sin(h) * sqrt(3.0);
        float rx = sqrt(max(-c * (s + t + 2.0) + m2, 0.0));
        float ry = sqrt(max(-c * (s - t + 2.0) + m2, 0.0));
        co = (ry + sign(l) * rx + abs(g) / max(rx * ry, 1e-12) - m) / 2.0;
    } else {
        float h = 2.0 * m * n * sqrt(d);
        float s = sign(q + h) * pow(abs(q + h), 1.0 / 3.0);
        float u = sign(q - h) * pow(abs(q - h), 1.0 / 3.0);
        float rx = -s - u - c * 4.0 + 2.0 * m2;
        float ry = (s - u) * sqrt(3.0);
        float rm = sqrt(rx * rx + ry * ry);
        co = (ry / sqrt(max(rm - rx, 1e-12)) + 2.0 * g / max(rm, 1e-12) - m) / 2.0;
    }
    co = clamp(co, 0.0, 1.0);
    vec2 r = ab * vec2(co, sqrt(1.0 - co * co));
    return length(r - p) * sign(p.y - r.y);
}

void main() {
    vec2 u = vA.xy;
    float st = vA.z;
    float ct = vA.w;
    vec2 nO = vB.x * vec2(u.y, -u.x);
    float s = dot(vP, u);
    float k = dot(vP, nO);
    float px = max(sqrt(length(dFdx(vP)) * length(dFdy(vP))), 1e-4);

    float R = uGeo.x;
    float L = uGeo.y;
    float B = 0.5 * uGeo.z;
    float rho = clamp(max(uGeo2.x, 0.8 * px), 1e-3, min(B, R) - 1e-3);
    float r0 = uGeo.w + vC.x;
    float dsg = s - (r0 + 0.5 * L);
    float capS = dsg < 0.0 ? -1.0 : 1.0;
    float dc = abs(dsg) - (0.5 * L - R);
    float Rp = R - rho;
    float Bp = B - rho;
    float dcc = min(dc, Rp);
    float Ap = dc > 0.0 ? sqrt(max(Rp * Rp - dcc * dcc, 0.0)) : Rp;

    float eps = min(0.25 * px, 0.5 * Bp * ct + 1e-4);
    float ea = Rp * st + eps;
    float xk = max(abs(k) - (Bp * ct - eps), 0.0);
    float dcore = xk - ea;
    if (dc > 0.5 * px) {
        vec2 ep = vec2(xk, dc);
        vec2 er = vec2(ea, Rp);
        float k0 = length(ep / er);
        float k1 = max(length(ep / (er * er)), 1e-6);
        dcore = k0 * (k0 - 1.0) / k1;
        if (abs(dcore - rho) < 4.0 * px + 0.3 * abs(dcore) || ea < 6.0 * px) dcore = sdEllipse(ep, er);
    }
    float dist = dcore - rho;
    float cov = clamp(0.5 - dist / px, 0.0, 1.0);
    if (!(cov >= 0.0 && cov <= 1.0)) cov = 0.0;
    if (cov <= 0.0) {
        float sh = uShade.x * pow(1.0 - clamp(dist / max(uShade.y, 1e-3), 0.0, 1.0), 2.0);
        if (!(sh > 0.004)) discard;
        outColor = vec4(0.0, 0.0, 0.0, sh);
        return;
    }

    vec3 p3 = vec3(nO, 0.0);
    vec3 u3 = vec3(u, 0.0);
    vec3 w3 = st * p3 + vec3(0.0, 0.0, ct);
    vec3 n3 = ct * p3 - vec3(0.0, 0.0, st);
    float dcp = max(dc, 0.0);
    vec3 Wn = normalize(Ap * w3 + capS * dcp * u3 + 1e-4 * w3);
    vec3 Wi = normalize(-Ap * w3 + capS * dcp * u3 - 1e-4 * w3);
    float tau = atan(st, ct);

    float kF0 = -Ap * st - B * ct;
    float kF1 = Ap * st - B * ct;
    float kW0 = (Ap + rho) * st - Bp * ct;
    float kW1 = (Ap + rho) * st + Bp * ct;

    float sAl = clamp(0.2 + 0.8 * (s - r0) / L, 0.0, 1.0);
    float phase = uGeo2.z * 2.0 * PI;
    float travel = uGeo2.w;
    float side = vB.z;
    float sF = 0.6 + (sAl - 0.6) * uFilm.x + 0.025 * travel * sin(phase - sAl * 3.0);
    float sl = (sF - ${TAB_S0.toFixed(2)}) / ${(TAB_S1 - TAB_S0).toFixed(2)};

    int part = k < kF0 ? 0 : (k <= kF1 ? 1 : (k < kW0 ? 2 : (k <= kW1 ? 3 : 4)));
    float capIn = smoothstep(0.0, 0.6, dcp / R);
    vec3 face = vec3(0.0);
    vec3 wall = vec3(0.0);
    float cf = st;
    float lf = clamp((k - kF0) / max(kF1 - kF0, 1e-3), 0.0, 1.0);

    if (part <= 2) {
        float ci = (cf + uFilm.w - uTabC.x) / (uTabC.y - uTabC.x);
        face = film2(0.0, ci, sl, side);
        if (cf < 0.42) face *= mix(1.0, clamp(exp(1.6 * (0.5 - lf)), 0.45, 1.35), 1.0 - smoothstep(0.25, 0.42, cf));
        if (cf < uRing2.z + 0.06) {
            float rr = (sF - uRing.x - 0.02 * travel * sin(phase)) / uRing.y;
            float g = exp(-rr * rr) * uRing.z * (1.0 - smoothstep(uRing2.z - 0.06, uRing2.z + 0.06, cf));
            vec3 rb = 0.5 + 0.5 * cos(2.0 * PI * (uRing.w + uRing2.x * rr + vec3(0.0, 1.0 / 3.0, 2.0 / 3.0)));
            rb = uRing2.y + (1.0 - uRing2.y) * 0.9 * rb;
            face = mix(face, rb, clamp(g, 0.0, 1.0));
        }
        if (abs(cf - 0.37) < 0.24) {
            float dk = exp(-pow((cf - 0.37) / 0.08, 2.0)) * pow(1.0 - lf, 5.0) * smoothstep(0.55, 0.8, sF);
            face = mix(face, uWarm * vec3(0.48, 0.03, 0.05), clamp(dk * 1.2, 0.0, 1.0));
        }
        face *= mix(0.35, 1.0, smoothstep(0.0, max(uGeo2.y, 1e-3), (s - r0) / L));
    }
    if (part >= 2 || capIn > 0.0) {
        float wi = (Wn.z - uFilm.y + uFilm.w - uTabC.z) / (uTabC.w - uTabC.z);
        wall = film2(64.0, wi, sl, side);
        wall = mix(wall, uLite, clamp(uFilm.z, 0.0, 1.0) * smoothstep(0.9, 1.0, sAl));
    }

    vec3 N;
    vec3 col;
    float bev = 0.0;
    if (part == 0) {
        float phi = max(tau - acos(clamp((-(Ap * st + Bp * ct) - k) / rho, -1.0, 1.0)), 0.0);
        N = cos(phi) * (-n3) + sin(phi) * Wi;
        float a = tau > 1e-3 ? phi / tau : 1.0;
        col = mix(face * (1.0 - 0.55 * a), wall, a * capIn);
        bev = 0.35 * sin(PI * clamp(0.3 + 0.7 * a, 0.0, 1.0));
    } else if (part == 1) {
        N = -n3;
        col = face;
    } else if (part == 2) {
        float phi = clamp(acos(clamp((Ap * st - Bp * ct - k) / rho, -1.0, 1.0)) - tau, 0.0, 0.5 * PI);
        N = cos(phi) * (-n3) + sin(phi) * Wn;
        float a = phi / (0.5 * PI);
        float m = sin(PI * a);
        float capT = smoothstep(0.2, 0.7, dcp / R);
        col = mix(face, wall, smoothstep(0.25, 0.75, a)) * (1.0 - 0.6 * m * m * smoothstep(0.25, 0.5, st) * (1.0 - capT));
        bev = m * mix(1.0 - smoothstep(0.2, 0.45, st), 0.6, capT);
    } else if (part == 3) {
        N = Wn;
        col = wall;
    } else {
        float phi = clamp(asin(clamp((k - (Ap * st + Bp * ct)) / rho, -1.0, 1.0)) - tau, 0.0, 0.5 * PI);
        N = cos(phi) * Wn + sin(phi) * n3;
        float a = phi / max(0.5 * PI - tau, 1e-3);
        float capT = smoothstep(0.3, 0.9, dcp / R);
        col = mix(wall, uPink, smoothstep(0.0, 0.5, a) * (1.0 - capT)) * (1.0 - 0.8 * (1.0 - capT) * smoothstep(0.45, 1.0, a));
        bev = 0.6 * sin(PI * clamp(a * 1.6, 0.0, 1.0)) * (1.0 - smoothstep(0.2, 0.45, st));
    }

    float lit = clamp(dot(N, uLight) * 0.5 + 0.5, 0.0, 1.0);
    col *= mix(1.0 - uLook.x, 1.0, lit);
    float shin = max(uLook.z, 1.0);
    vec3 H = normalize(uLight + vec3(0.0, 0.0, 1.0));
    float glint = pow(max(dot(N, H), 0.0), 6.0);
    col += uHot * uLook.y * pow(max(bev, 0.0), 1.0 + shin * 0.05) * (0.35 + 0.75 * glint);
    col += uHot * uLook.y * 0.04 * pow(max(dot(N, H), 0.0), shin);
    col += uHot * uLook.y * vB.w * 0.8 * max(bev, 0.0) * (0.5 + 0.5 * glint);
    col *= 1.0 + 0.15 * vB.w;

    col = clamp(col, 0.0, 1.0);
    if (any(isnan(col))) col = vec3(0.0);
    outColor = vec4(col * cov, cov);
}`;

export const FX_VS = `#version 300 es
void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FX_FS = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uFx;
uniform vec2 uRes;
out vec4 outColor;
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 vd = (frag / uRes - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float vig = uFx.y * smoothstep(0.35, 1.0, length(vd) * 1.1);
    float n = (hash(frag + uFx.z * 13.1) - 0.5) * 2.0 * uFx.x * 0.25;
    float aW = max(n, 0.0);
    float aB = max(-n, 0.0);
    float a = clamp(vig + aB + aW, 0.0, 1.0);
    outColor = vec4(vec3(aW), a);
}`;
