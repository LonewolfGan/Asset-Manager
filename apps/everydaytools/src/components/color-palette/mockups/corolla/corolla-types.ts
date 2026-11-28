import type { CSSProperties } from 'react';

export type RGB = [number, number, number];

export interface Palette {
  warm: RGB;
  cool: RGB;
  pink: RGB;
  deep: RGB;
  lite: RGB;
  teal: RGB;
  hot: RGB;
}

export type Swatch = 'W' | 'C' | 'P' | 'D' | 'L' | 'T' | 'H' | 'K';

export interface Advanced {
  bladeWidth: number;
  bladeLength: number;
  thickness: number;
  bevel: number;
  tailLength: number;
  pivotY: number;
  fanAngle: number;
  twistGain: number;
  pinkColor: string;
  deepColor: string;
  lightColor: string;
  tealColor: string;
  hotColor: string;
  filmShift: number;
  rimFilm: number;
  rimTop: number;
  teal: number;
  shadow: number;
  contact: number;
  specular: number;
  shininess: number;
  sheen: number;
  grain: number;
  vignette: number;
  cycleMs: number;
  staggerMs: number;
  wobble: number;
  sway: number;
  lightTravel: number;
}

export interface Placement {
  x: number;
  y: number;
  angle: number;
  tilt: number;
}

export interface CorollaGleamProps {
  background?: string;
  count?: number;
  innerRadius?: number;
  scale?: number;
  warm?: string;
  cool?: string;
  placement?: Partial<Placement>;
  hover?: number;
  breathe?: number;
  speed?: number;
  spin?: number;
  advanced?: Partial<Advanced>;
  style?: CSSProperties;
  className?: string;
}

export interface Live {
  background: string;
  count: number;
  innerRadius: number;
  spin: number;
  scale: number;
  warm: string;
  cool: string;
  hover: number;
  breathe: number;
  speed: number;
  pl: Placement;
  adv: Advanced;
}

export interface Spring {
  x: number;
  v: number;
}
