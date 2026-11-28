import type { Live, Advanced, Spring } from './corolla-types';
import {
  STAGE_H,
  MAX_BLADES,
  CONTENT_ASPECT,
  RING_FIT,
  FOLD_A,
} from './corolla-constants';
import { clamp } from './corolla-gl';

export interface BladeGeometryResult {
  n: number;
  R: number;
  L: number;
  T: number;
  r0: number;
  stageU: number;
  ringU: number;
  originX: number;
  originY: number;
  cenX: number;
  cenY: number;
  offX: number;
  offY: number;
  persp: number;
  phase: number;
  travel: number;
  lx: number;
  ly: number;
  lz: number;
  ca: number;
  sA: number;
  cT: number;
  sT: number;
  yaw: number;
}

export function computeBladeGeometry(
  live: Live,
  bw: number,
  bh: number,
  dt: number,
  clockState: { clock: number; spinDeg: number },
  springs: { spX: Spring; spY: Spring; spPu: Spring; spPv: Spring; spDown: Spring },
  pAmt: number,
  sa: Float32Array,
  sb: Float32Array,
  scc: Float32Array,
  order: Uint8Array,
  front: Float32Array,
  ta: Float32Array,
  tb4: Float32Array,
  tc: Float32Array
): BladeGeometryResult {
  const adv = live.adv;
  const hov = Math.max(0, live.hover) / 50;
  const pl = live.pl;
  const Sbuf = Math.min(bh, bw / CONTENT_ASPECT);
  const stageU = Sbuf / STAGE_H;
  const originX = bw / 2;
  const originY = (bh - Sbuf) / 2;
  const ang = (clamp(pl.angle, -180, 180) * Math.PI) / 180;
  const ca = Math.cos(ang);
  const sA = Math.sin(ang);
  const offX = (clamp(pl.x, -200, 200) / 100) * bw;
  const offY = (-clamp(pl.y, -200, 200) / 100) * bh;
  const persp = 3 * Sbuf;
  const cenX = originX;
  const cenY = originY + adv.pivotY * stageU;

  const tilt = ((clamp(pl.tilt, -60, 60) - 2.5 * springs.spY.x * hov) * Math.PI) / 180;
  const yaw = (3 * springs.spX.x * hov * Math.PI) / 180;
  const cT = Math.cos(tilt);
  const sT = Math.sin(tilt);

  const tempo = Math.max(0, live.speed) / 50;
  clockState.clock += dt * tempo;
  clockState.spinDeg = (clockState.spinDeg + clamp(live.spin, -10, 10) * 3 * dt * tempo) % 360;

  const cycle = Math.max(0.2, adv.cycleMs / 1000);
  const stag = adv.staggerMs / 1000;
  const phase = (((clockState.clock / cycle) % 1) + 1) % 1;
  const amp = (Math.max(0, live.breathe) / 50) * 0.04;

  let n = clamp(Math.round(live.count), 3, MAX_BLADES);
  if (n % 2 === 0) n -= 1;
  const gain = Math.max(0, adv.twistGain) / 100;
  const R = Math.max(2, adv.bladeWidth) / 2;
  const L = Math.max(2 * R + 2, adv.bladeLength);
  const T = Math.max(1, Math.min(adv.thickness, R));
  const B = T / 2;
  const DEG = Math.PI / 180;
  const kIn = clamp(live.innerRadius, 0, 85) / 100;
  const r0 = (kIn / (1 - kIn)) * L;
  const ringR = r0 + L;
  const ringU = stageU * (clamp(live.scale, 1, 400) / 100) * (RING_FIT / ringR);
  const F = clamp(adv.fanAngle, 1, 180);
  const wRing = clamp((F - 160) / 20, 0, 1);
  const wr = wRing * wRing * (3 - 2 * wRing);
  const rot = clockState.spinDeg + adv.sway * springs.spX.x * pAmt;

  const stepDeg = (n > 1 ? (2 * F) / (n - 1) : 30) * (1 - wr) + (360 / n) * wr;
  const sig = 1.6 * stepDeg;
  let pTh = 0;
  let bloom = 0;
  if (pAmt > 1e-4) {
    const rx = springs.spPu.x * bw - (cenX + offX);
    const ry = (1 - springs.spPv.x) * bh - (cenY + offY);
    const lx0 = ca * rx - sA * ry;
    const ly0 = (sA * rx + ca * ry) / Math.max(cT, 0.2);
    pTh = (Math.atan2(lx0, ly0) * 180) / Math.PI;
    const pr = Math.hypot(lx0, ly0) / Math.max(ringU, 1e-6);
    const inW = clamp(pr / Math.max(r0 + 0.25 * L, 1e-3), 0, 1);
    const outW = 1 - clamp((pr - (r0 + L)) / (0.8 * L), 0, 1);
    bloom = pAmt * inW * inW * (3 - 2 * inW) * outW * outW * (3 - 2 * outW);
  }

  for (let i = 0; i < n; i++) {
    const fanA = n > 1 ? -F + (i * 2 * F) / (n - 1) : 0;
    const ringA = -180 + ((i + 0.5) * 360) / n;
    let th = fanA + (ringA - fanA) * wr + rot;
    th = ((((th + 180) % 360) + 360) % 360) - 180;
    let f = 0;
    if (bloom > 1e-4) {
      let d = th - pTh;
      d = ((((d + 180) % 360) + 360) % 360) - 180;
      const z = d / sig;
      const gz = Math.exp(-z * z);
      f = bloom * gz;
      th += 1.2 * stepDeg * Math.min(bloom, 1.5) * z * gz;
      th = ((((th + 180) % 360) + 360) % 360) - 180;
    }
    const edge = clamp(Math.abs(Math.sin(th * DEG)) / 0.22, 0, 1);
    const openW = edge * edge * (3 - 2 * edge);
    const e = 0.5 - 0.5 * Math.cos((2 * Math.PI * (clockState.clock - i * stag)) / cycle);
    const x = Math.abs(th);
    let y = x <= 90 ? x : 180 - x;
    if (y > FOLD_A) y = FOLD_A + (y - FOLD_A) - ((y - FOLD_A) * (y - FOLD_A)) / (2 * (90 - FOLD_A));
    const twist = clamp(
      90 * (1 - Math.exp((-gain * y) / 90)) - adv.wobble * e + (30 * f + 12 * springs.spDown.x * hov) * openW,
      0,
      89
    );
    const thr = th * DEG;
    const tb = twist * DEG;
    const st = Math.sin(tb);
    const ct = Math.cos(tb);
    const sx = Math.sin(thr);
    const o = i * 4;
    order[i] = i;
    front[i] = Math.cos(thr);
    ta[o] = sx; ta[o + 1] = Math.cos(thr); ta[o + 2] = st; ta[o + 3] = ct;
    tb4[o] = sx >= 0 ? 1 : -1;
    tb4[o + 1] = R * st + B * ct;
    const fsd = clamp(sx / 0.05, -1, 1) * 0.5 + 0.5;
    tb4[o + 2] = fsd * fsd * (3 - 2 * fsd);
    tb4[o + 3] = Math.min(f, 1.5) + 0.25 * springs.spDown.x * hov;
    tc[o] = (amp * e + 0.06 * f + 0.035 * springs.spDown.x * hov) * L;
    tc[o + 1] = 0; tc[o + 2] = 0; tc[o + 3] = 0;
  }

  const ord = order.subarray(0, n);
  ord.sort((a, b) => front[a] - front[b]);
  for (let k = 0; k < n; k++) {
    const i = ord[k];
    for (let c = 0; c < 4; c++) {
      sa[k * 4 + c] = ta[i * 4 + c];
      sb[k * 4 + c] = tb4[i * 4 + c];
      scc[k * 4 + c] = tc[i * 4 + c];
    }
  }

  const travel = Math.max(0, adv.lightTravel) / 100;
  const phi = phase * Math.PI * 2;
  let lx = -0.45 * travel * Math.cos(phi) + springs.spX.x * 0.5 * pAmt;
  let ly = 0.75 + 0.1 * travel * Math.sin(phi) - springs.spY.x * 0.3 * pAmt;
  let lz = 0.6;
  const ll = Math.hypot(lx, ly, lz) || 1;
  lx /= ll;
  ly /= ll;
  lz /= ll;

  return {
    n, R, L, T, r0, stageU, ringU, originX, originY, cenX, cenY, offX, offY, persp, phase, travel, lx, ly, lz, ca, sA, cT, sT, yaw,
  };
}
