import type { RGB, Palette, Swatch, Live, Placement, Advanced, Spring } from './corolla-types';
import {
  SLAB_UNIFORMS,
  type SlabUniform,
  TAB_W,
  TAB_ROWS,
  TAB_S0,
  TAB_S1,
  RECIPES,
  FACE_C,
  WALL_C,
  FILM_S,
} from './corolla-constants';
import { SLAB_VS } from './corolla-shaders';

export const COLOR_CACHE = new Map<string, RGB>();

export function parseColor(input: string | undefined, fallback: string): RGB {
  const key = typeof input === 'string' ? input : '';
  const hit = COLOR_CACHE.get(key);
  if (hit) return hit;
  let s = key.trim();
  const v = s.match(/^var\([^,]+,\s*(.+)\)$/);
  if (v) s = v[1].trim();
  let out: RGB | null = null;
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) {
      h = h.split('').map((c) => c + c).join('');
    }
    if (h.length >= 6) {
      out = [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
      ];
    }
  }
  if (!out) {
    m = s.match(/^rgba?\(([^)]+)\)$/i);
    if (m) {
      const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      if (parts.length >= 3 && parts.slice(0, 3).every((n) => isFinite(n))) {
        out = [parts[0] / 255, parts[1] / 255, parts[2] / 255];
      }
    }
  }
  if (!out) out = key === fallback ? [0, 0, 0] : parseColor(fallback, fallback);
  if (COLOR_CACHE.size > 200) COLOR_CACHE.clear();
  COLOR_CACHE.set(key, out);
  return out;
}

export function mixRGB(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function scaleRGB(a: RGB, k: number): RGB {
  return [a[0] * k, a[1] * k, a[2] * k];
}

export function swatch(p: Palette, k: string): RGB {
  switch (k as Swatch) {
    case 'W': return p.warm;
    case 'C': return p.cool;
    case 'P': return p.pink;
    case 'D': return p.deep;
    case 'L': return p.lite;
    case 'T': return p.teal;
    case 'H': return p.hot;
    default: return [0, 0, 0];
  }
}

export function recipe(p: Palette, r: string): RGB {
  const [ab, t, g] = r.split(' ');
  return scaleRGB(mixRGB(swatch(p, ab[0]), swatch(p, ab[1]), parseFloat(t)), parseFloat(g));
}

export function lerpTable(stations: number[], rows: RGB[][], c: number, k: number): RGB {
  const n = stations.length;
  const asc = stations[n - 1] > stations[0];
  let i = 0;
  while (i < n - 2 && (asc ? c > stations[i + 1] : c < stations[i + 1])) i++;
  const t = clamp((c - stations[i]) / (stations[i + 1] - stations[i]), 0, 1);
  return mixRGB(rows[i][k], rows[i + 1][k], t);
}

export function bakeTables(p: Palette, out: Uint8Array) {
  const tabs: [string[][], number[]][] = [
    [RECIPES.faceL, FACE_C],
    [RECIPES.faceR, FACE_C],
    [RECIPES.wallL, WALL_C],
    [RECIPES.wallR, WALL_C],
  ];
  for (let t = 0; t < 4; t++) {
    const [rec, st] = tabs[t];
    const rows = rec.map((row) => row.map((r) => recipe(p, r)));
    const c0 = st[0];
    const c1 = st[st.length - 1];
    for (let y = 0; y < TAB_ROWS; y++) {
      const c = c0 + ((c1 - c0) * y) / (TAB_ROWS - 1);
      const keys = FILM_S.map((_, k) => lerpTable(st, rows, c, k));
      for (let x = 0; x < TAB_W; x++) {
        const sv = TAB_S0 + ((TAB_S1 - TAB_S0) * x) / (TAB_W - 1);
        let k = 0;
        while (k < FILM_S.length - 2 && sv > FILM_S[k + 1]) k++;
        const f = clamp((sv - FILM_S[k]) / (FILM_S[k + 1] - FILM_S[k]), 0, 1);
        const col = mixRGB(keys[k], keys[k + 1], f);
        const o = ((t * TAB_ROWS + y) * TAB_W + x) * 4;
        for (let ch = 0; ch < 3; ch++) out[o + ch] = Math.round(clamp(col[ch], 0, 1) * 255);
        out[o + 3] = 255;
      }
    }
  }
}

export function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    console.warn('CorollaGleam shader:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function link(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) {
    console.warn('CorollaGleam link:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export class U4 {
  private last = new Float64Array(4).fill(NaN);
  constructor(private loc: WebGLUniformLocation | null) {}
  set(gl: WebGL2RenderingContext, a: number, b: number, c: number, d: number) {
    const l = this.last;
    if (l[0] === a && l[1] === b && l[2] === c && l[3] === d) return;
    l[0] = a; l[1] = b; l[2] = c; l[3] = d;
    gl.uniform4f(this.loc, a, b, c, d);
  }
  reset() {
    this.last.fill(NaN);
  }
}

export interface SlabProgram {
  prog: WebGLProgram;
  U: Record<SlabUniform, WebGLUniformLocation | null>;
  u4: Record<'uTabC' | 'uFilm' | 'uRing' | 'uRing2' | 'uGeo' | 'uGeo2' | 'uPl' | 'uPl2' | 'uLook', U4>;
}

export function makeSlabProgram(gl: WebGL2RenderingContext, fs: string): SlabProgram | null {
  const prog = link(gl, SLAB_VS, fs);
  if (!prog) return null;
  const U = {} as Record<SlabUniform, WebGLUniformLocation | null>;
  for (const n of SLAB_UNIFORMS) U[n] = gl.getUniformLocation(prog, n);
  const u = (n: SlabUniform) => new U4(U[n]);
  return {
    prog,
    U,
    u4: {
      uTabC: u('uTabC'),
      uFilm: u('uFilm'),
      uRing: u('uRing'),
      uRing2: u('uRing2'),
      uGeo: u('uGeo'),
      uGeo2: u('uGeo2'),
      uPl: u('uPl'),
      uPl2: u('uPl2'),
      uLook: u('uLook'),
    },
  };
}

export function clamp(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}

export function sameLive(a: Live | null, b: Live): boolean {
  if (!a) return false;
  const keys = ['background', 'count', 'innerRadius', 'scale', 'warm', 'cool', 'hover', 'breathe', 'speed', 'spin'] as const;
  for (const k of keys) if (a[k] !== b[k]) return false;
  for (const k of Object.keys(b.pl) as (keyof Placement)[]) if (a.pl[k] !== b.pl[k]) return false;
  for (const k of Object.keys(b.adv) as (keyof Advanced)[]) if (a.adv[k] !== b.adv[k]) return false;
  return true;
}

export function stepSpring(sp: Spring, target: number, dt: number, t: number) {
  const w = 5.8 / Math.max(t, 1e-3);
  let left = dt;
  while (left > 1e-6) {
    const h = Math.min(left, 0.004);
    const a = w * w * (target - sp.x) - 2 * w * sp.v;
    sp.v += a * h;
    sp.x += sp.v * h;
    left -= h;
  }
  if (Math.abs(target - sp.x) < 1e-4 && Math.abs(sp.v) < 1e-3) {
    sp.x = target;
    sp.v = 0;
  }
}

export function median(arr: ArrayLike<number>, n: number) {
  const t = Array.prototype.slice.call(arr, 0, n).sort((a: number, b: number) => a - b);
  return t.length ? t[t.length >> 1] : 16.7;
}
