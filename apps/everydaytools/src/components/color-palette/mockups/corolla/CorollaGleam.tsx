'use client';

import React, { useEffect, useRef } from 'react';
import type { CorollaGleamProps, Live } from './corolla-types';
import {
  REF_W,
  REF_H,
  DEFAULT_ADVANCED,
  DEFAULT_PLACEMENT,
  DEFAULTS,
} from './corolla-constants';
import { sameLive } from './corolla-gl';
import { attachCorollaGleam } from './corolla-controller';

export default function CorollaGleam({
  background = 'transparent',
  count = DEFAULTS.count,
  innerRadius = DEFAULTS.innerRadius,
  scale = DEFAULTS.scale,
  warm = DEFAULTS.warm,
  cool = DEFAULTS.cool,
  placement,
  hover = DEFAULTS.hover,
  breathe = DEFAULTS.breathe,
  speed = DEFAULTS.speed,
  spin = DEFAULTS.spin,
  advanced,
  style,
  className,
}: CorollaGleamProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<Live | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  const next: Live = {
    background,
    count,
    innerRadius,
    scale,
    warm,
    cool,
    hover,
    breathe,
    speed,
    spin,
    pl: { ...DEFAULT_PLACEMENT, ...(placement ?? {}) },
    adv: { ...DEFAULT_ADVANCED, ...(advanced ?? {}) },
  };

  if (!sameLive(liveRef.current, next)) {
    liveRef.current = next;
    wakeRef.current();
  }

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const controller = attachCorollaGleam(root, canvas, () => liveRef.current || next);
    wakeRef.current = controller.wake;

    return () => {
      controller.destroy();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        aspectRatio: `${REF_W} / ${REF_H}`,
        ...style,
        position: 'relative',
        overflow: 'hidden',
        background,
        touchAction: 'pan-y',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
