import React from 'react';
import type { PaletteColor } from '@/lib/color-palette-logic';
import CorollaGleam from './corolla/CorollaGleam';

interface BrandManualMockupProps {
  palette: PaletteColor[];
  isFr: boolean;
}

export function BrandManualMockup({ palette }: BrandManualMockupProps) {
  const n = Math.max(1, palette.length);
  const col = (idx: number, fallback: string) => palette[idx % n]?.hex || fallback;

  // Distribution de toutes les nuances de la palette active sur les stations optiques
  const warmColor = col(0, '#D9703E');
  const coolColor = col(1, '#5B61CF');
  const pinkColor = col(2, '#B51F66');
  const deepColor = col(3, '#3300CC');
  const lightColor = col(4, '#B0A8EC');
  const tealColor = col(5, '#008989');
  const hotColor = col(6, '#F6DDA8');

  return (
    <div className="w-[850px] h-[520px] max-w-full max-h-full flex items-center justify-center relative select-none">
      <CorollaGleam
        background="transparent"
        warm={warmColor}
        cool={coolColor}
        scale={185}
        innerRadius={22}
        advanced={{
          bladeWidth: 282,
          bladeLength: 600,
          thickness: 26,
          bevel: 3.5,
          tailLength: 120,
          pivotY: 400,
          fanAngle: 180,
          twistGain: 100,
          pinkColor,
          deepColor,
          lightColor,
          tealColor,
          hotColor,
          filmShift: 30,
          rimFilm: 50,
          rimTop: 0,
          teal: 60,
          shadow: 0,
          contact: 45,
          specular: 70,
          shininess: 60,
          sheen: 25,
          grain: 0,
          vignette: 0,
          cycleMs: 6000,
          staggerMs: 80,
          wobble: 3,
          sway: 4,
          lightTravel: 100,
        }}
        className="w-full h-full"
      />
    </div>
  );
}
