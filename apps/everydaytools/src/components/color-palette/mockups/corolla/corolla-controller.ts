import type { Live, Spring, Palette, RGB } from './corolla-types';
import {
  RING,
  FACE_C,
  WALL_C,
  DEFAULT_ADVANCED,
  DEFAULTS,
  QUALITY,
  MAX_PIXELS,
  TAB_W,
  TAB_ROWS,
  MAX_BLADES,
  CONTACT_W,
} from './corolla-constants';
import { SLAB_FS, FX_VS, FX_FS } from './corolla-shaders';
import {
  parseColor,
  mixRGB,
  bakeTables,
  link,
  makeSlabProgram,
  type SlabProgram,
  clamp,
  stepSpring,
} from './corolla-gl';
import { computeBladeGeometry } from './corolla-geometry';

export function attachCorollaGleam(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  getLive: () => Live
): { wake: () => void; destroy: () => void } {
  let gl: WebGL2RenderingContext | null = null;
  let colorP: SlabProgram | null = null;
  let fxProg: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let palTex: WebGLTexture | null = null;
  let lost = false;

  const tabBytes = new Uint8Array(TAB_W * TAB_ROWS * 4 * 4);
  let palKey = '';
  const sa = new Float32Array(MAX_BLADES * 4);
  const sb = new Float32Array(MAX_BLADES * 4);
  const scc = new Float32Array(MAX_BLADES * 4);
  const ta = new Float32Array(MAX_BLADES * 4);
  const tb4 = new Float32Array(MAX_BLADES * 4);
  const tc = new Float32Array(MAX_BLADES * 4);
  const order = new Uint8Array(MAX_BLADES);
  const front = new Float32Array(MAX_BLADES);

  const init = (): boolean => {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    });
    if (!gl) return false;
    colorP = makeSlabProgram(gl, SLAB_FS);
    fxProg = link(gl, FX_VS, FX_FS);
    if (!colorP) return false;
    vao = gl.createVertexArray();
    palTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, palTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TAB_W, TAB_ROWS * 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    palKey = '';
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };

  let cssW = Math.max(1, root.clientWidth);
  let cssH = Math.max(1, root.clientHeight);
  let wantW = 0;
  let wantH = 0;

  const requestSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let k = dpr * QUALITY[0];
    const px = cssW * cssH * k * k;
    if (px > MAX_PIXELS) k *= Math.sqrt(MAX_PIXELS / px);
    wantW = Math.max(1, Math.round(cssW * k));
    wantH = Math.max(1, Math.round(cssH * k));
    wake();
  };

  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      cssW = Math.max(1, e.contentRect.width);
      cssH = Math.max(1, e.contentRect.height);
    }
    requestSize();
  });
  ro.observe(root);

  let onScreen = true;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      onScreen = e.isIntersecting;
      if (onScreen) wake();
    }
  });
  io.observe(root);

  const ptr = { cx: 0, cy: 0, moved: false, over: false, down: false, u: 0.5, v: 0.5 };
  const onMove = (e: PointerEvent) => {
    ptr.cx = e.clientX;
    ptr.cy = e.clientY;
    ptr.moved = true;
    ptr.over = true;
    wake();
  };
  const onLeave = () => { ptr.over = false; ptr.down = false; wake(); };
  const onDown = (e: PointerEvent) => { ptr.down = true; onMove(e); };
  const onUp = (e: PointerEvent) => { ptr.down = false; if (e.pointerType === 'touch') ptr.over = false; wake(); };

  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerenter', onMove);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  let running = false;
  let lastDraw = -1;
  const clockState = { clock: 0, spinDeg: 0 };
  const spX: Spring = { x: 0, v: 0 };
  const spOver: Spring = { x: 0, v: 0 };
  const spDown: Spring = { x: 0, v: 0 };
  const spY: Spring = { x: 0, v: 0 };
  const spPu: Spring = { x: 0.5, v: 0 };
  const spPv: Spring = { x: 0.5, v: 0 };

  const wake = () => {
    if (running || lost) return;
    running = true;
    requestAnimationFrame(loop);
  };

  const loop = (now: number) => {
    if (!running || lost || !gl || document.hidden || !onScreen) {
      running = false;
      return;
    }
    requestAnimationFrame(loop);

    const dt = lastDraw < 0 ? 0 : Math.min((now - lastDraw) / 1000, 0.1);
    lastDraw = now;
    const live = getLive();
    const adv = live.adv;
    const hov = Math.max(0, live.hover) / 50;

    if (ptr.moved && ptr.over) {
      const r = root.getBoundingClientRect();
      ptr.u = (ptr.cx - r.left) / Math.max(r.width, 1);
      ptr.v = (ptr.cy - r.top) / Math.max(r.height, 1);
      ptr.moved = false;
    }

    const bw = Math.max(1, wantW || canvas.width);
    const bh = Math.max(1, wantH || canvas.height);

    if (ptr.over) {
      stepSpring(spPu, ptr.u, dt, 0.22);
      stepSpring(spPv, ptr.v, dt, 0.22);
    }
    stepSpring(spX, ptr.over ? clamp((ptr.u - 0.5) * 2, -1, 1) : 0, dt, 0.14);
    stepSpring(spY, ptr.over ? clamp((ptr.v - 0.5) * 2, -1, 1) : 0, dt, 0.14);
    stepSpring(spOver, ptr.over ? 1 : 0, dt, 0.12);
    stepSpring(spDown, ptr.down ? 1 : 0, dt, 0.12);

    const pAmt = spOver.x * hov;
    const geom = computeBladeGeometry(
      live, bw, bh, dt, clockState,
      { spX, spY, spPu, spPv, spDown },
      pAmt, sa, sb, scc, order, front, ta, tb4, tc
    );

    const key = [live.warm, live.cool, adv.pinkColor, adv.deepColor, adv.lightColor, adv.tealColor, adv.hotColor, adv.teal].join('|');
    const palette: Palette = {
      warm: parseColor(live.warm, DEFAULTS.warm),
      cool: parseColor(live.cool, DEFAULTS.cool),
      pink: parseColor(adv.pinkColor, DEFAULT_ADVANCED.pinkColor),
      deep: parseColor(adv.deepColor, DEFAULT_ADVANCED.deepColor),
      lite: parseColor(adv.lightColor, DEFAULT_ADVANCED.lightColor),
      teal: mixRGB(
        mixRGB(parseColor(live.cool, DEFAULTS.cool), parseColor(adv.deepColor, DEFAULT_ADVANCED.deepColor), 0.5),
        parseColor(adv.tealColor, DEFAULT_ADVANCED.tealColor),
        clamp(adv.teal / 60, 0, 1.6)
      ).map((v) => clamp(v, 0, 1)) as RGB,
      hot: parseColor(adv.hotColor, DEFAULT_ADVANCED.hotColor),
    };

    if (canvas.width !== wantW || canvas.height !== wantH) {
      canvas.width = wantW;
      canvas.height = wantH;
    }

    const g = gl;
    const cp = colorP;
    if (!g || !cp) return;

    g.viewport(0, 0, canvas.width, canvas.height);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.bindVertexArray(vao);

    g.useProgram(cp.prog);
    g.uniform4fv(cp.U['uSA[0]'], sa.subarray(0, geom.n * 4));
    g.uniform4fv(cp.U['uSB[0]'], sb.subarray(0, geom.n * 4));
    g.uniform4fv(cp.U['uSC[0]'], scc.subarray(0, geom.n * 4));
    cp.u4.uGeo.set(g, geom.R, geom.L, geom.T, geom.r0);
    g.uniform2f(cp.U.uPivot, 0, adv.pivotY);
    g.uniform4f(cp.U.uMap, geom.originX, geom.originY, geom.stageU, geom.ringU);
    cp.u4.uPl.set(g, geom.cenX, geom.cenY, geom.offX, geom.offY);
    cp.u4.uPl2.set(g, geom.ca, geom.sA, geom.cT, geom.sT);
    g.uniform4f(cp.U.uPl3, Math.cos(geom.yaw), Math.sin(geom.yaw), 0, 0);
    g.uniform3f(cp.U.uRes, canvas.width, canvas.height, geom.persp);
    g.uniform2f(cp.U.uShade, clamp(adv.contact, 0, 100) / 100, CONTACT_W);
    cp.u4.uGeo2.set(g, Math.max(0, adv.bevel), Math.max(0, adv.tailLength) / geom.L, geom.phase, geom.travel);

    g.enable(g.BLEND);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, palTex);
    if (key !== palKey) {
      bakeTables(palette, tabBytes);
      g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, TAB_W, TAB_ROWS * 4, g.RGBA, g.UNSIGNED_BYTE, tabBytes);
      palKey = key;
    }
    const U = cp.U;
    g.uniform1i(U.uTab, 0);
    cp.u4.uTabC.set(g, FACE_C[0], FACE_C[FACE_C.length - 1], WALL_C[0], WALL_C[WALL_C.length - 1]);
    cp.u4.uFilm.set(g, adv.filmShift / 30, ((adv.rimFilm - 50) / 100) * 0.25, adv.rimTop / 100, 0.03 * spX.x * pAmt);
    cp.u4.uRing.set(g, RING.S, RING.SIG, RING.AMOUNT * (adv.sheen / 25), RING.HUE0);
    cp.u4.uRing2.set(g, RING.HUE1, RING.LIFT, RING.C, 0);
    g.uniform3fv(U.uLite, palette.lite);
    g.uniform3fv(U.uHot, palette.hot);
    g.uniform3fv(U.uPink, palette.pink);
    g.uniform3fv(U.uWarm, palette.warm);
    g.uniform3f(U.uLight, geom.lx, geom.ly, geom.lz);
    cp.u4.uLook.set(g, adv.shadow / 100, adv.specular / 100, Math.max(1, adv.shininess), 0);
    g.drawArrays(g.TRIANGLES, 0, geom.n * 6);
  };

  if (!init()) {
    ro.disconnect();
    io.disconnect();
    return { wake: () => {}, destroy: () => {} };
  }
  requestSize();
  wake();

  return {
    wake,
    destroy: () => {
      lost = true;
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerenter', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    },
  };
}
