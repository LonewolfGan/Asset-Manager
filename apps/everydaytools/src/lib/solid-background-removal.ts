/**
 * Solid background detection and high-fidelity anti-aliased keying for logos,
 * text banners, icons, and graphics.
 *
 * Prevents neural network salient-object-detection (SOD) from erasing typography
 * and fine strokes on flat/uniform backgrounds.
 */

export interface SolidBgDetectionResult {
  isSolid: boolean;
  bgColor: [number, number, number];
  variance: number;
}

export interface SolidBgRemovalOptions {
  tolerance?: number;
  feather?: number;
}

export interface SolidBgDetectionOptions {
  maxVariance?: number;
}

/**
 * Computes Euclidean distance between two RGB triplets in [0..255].
 */
export function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Samples the 4 corners and the outer border of an image to detect if it has
 * a uniform/solid color background.
 */
export function detectSolidBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options?: SolidBgDetectionOptions
): SolidBgDetectionResult {
  const maxVariance = options?.maxVariance ?? 18;

  if (width <= 0 || height <= 0 || data.length < width * height * 4) {
    return { isSolid: false, bgColor: [255, 255, 255], variance: 999 };
  }

  const borderPixels: [number, number, number][] = [];

  // 1. Sample 4 corners (using a 3x3 patch clamped within bounds)
  const patchSize = Math.min(3, Math.floor(width / 2), Math.floor(height / 2));
  const cornerOrigins = [
    [0, 0],
    [width - patchSize, 0],
    [0, height - patchSize],
    [width - patchSize, height - patchSize],
  ];

  for (const [ox, oy] of cornerOrigins) {
    for (let dy = 0; dy < patchSize; dy++) {
      for (let dx = 0; dx < patchSize; dx++) {
        const idx = ((oy + dy) * width + (ox + dx)) * 4;
        borderPixels.push([data[idx], data[idx + 1], data[idx + 2]]);
      }
    }
  }

  // 2. Sample top, bottom, left, and right borders every step pixels
  const stepX = Math.max(1, Math.floor(width / 20));
  const stepY = Math.max(1, Math.floor(height / 20));

  for (let x = 0; x < width; x += stepX) {
    const topIdx = x * 4;
    const btmIdx = ((height - 1) * width + x) * 4;
    borderPixels.push([data[topIdx], data[topIdx + 1], data[topIdx + 2]]);
    borderPixels.push([data[btmIdx], data[btmIdx + 1], data[btmIdx + 2]]);
  }

  for (let y = 0; y < height; y += stepY) {
    const lftIdx = (y * width) * 4;
    const rgtIdx = (y * width + (width - 1)) * 4;
    borderPixels.push([data[lftIdx], data[lftIdx + 1], data[lftIdx + 2]]);
    borderPixels.push([data[rgtIdx], data[rgtIdx + 1], data[rgtIdx + 2]]);
  }

  if (borderPixels.length === 0) {
    return { isSolid: false, bgColor: [255, 255, 255], variance: 999 };
  }

  // 3. Compute mean RGB
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [r, g, b] of borderPixels) {
    sumR += r;
    sumG += g;
    sumB += b;
  }
  const meanR = Math.round(sumR / borderPixels.length);
  const meanG = Math.round(sumG / borderPixels.length);
  const meanB = Math.round(sumB / borderPixels.length);

  // 4. Compute standard deviation of distances from the mean
  let sumDistSq = 0;
  for (const [r, g, b] of borderPixels) {
    const d = colorDistance(r, g, b, meanR, meanG, meanB);
    sumDistSq += d * d;
  }
  const stdDev = Math.sqrt(sumDistSq / borderPixels.length);

  const isSolid = stdDev <= maxVariance;

  return {
    isSolid,
    bgColor: [meanR, meanG, meanB],
    variance: Math.round(stdDev * 100) / 100,
  };
}

/**
 * Removes solid background from RGBA buffer with smooth anti-aliased feathering
 * and color decontamination (defringing) on boundary edges.
 */
export function removeSolidBackgroundRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  bgColor: [number, number, number],
  options?: SolidBgRemovalOptions
): Uint8ClampedArray {
  const tolerance = options?.tolerance ?? 18;
  const feather = Math.max(1, options?.feather ?? 28);
  const totalPixels = width * height;
  const [bgR, bgG, bgB] = bgColor;

  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    const curA = data[idx + 3];
    if (curA === 0) continue;

    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    const dist = colorDistance(r, g, b, bgR, bgG, bgB);

    if (dist <= tolerance) {
      // 100% Background -> fully transparent
      data[idx + 3] = 0;
    } else if (dist < tolerance + feather) {
      // Linear transition zone -> calculate alpha & decontaminate background bleed
      const factor = (dist - tolerance) / feather; // 0..1
      const newAlpha = Math.round(curA * factor);

      if (newAlpha === 0) {
        data[idx + 3] = 0;
      } else {
        const normAlpha = newAlpha / 255.0;
        // Un-multiply background color bleed: C_clean = (C_obs - (1 - a) * C_bg) / a
        const cleanR = Math.min(255, Math.max(0, Math.round((r - (1 - normAlpha) * bgR) / normAlpha)));
        const cleanG = Math.min(255, Math.max(0, Math.round((g - (1 - normAlpha) * bgG) / normAlpha)));
        const cleanB = Math.min(255, Math.max(0, Math.round((b - (1 - normAlpha) * bgB) / normAlpha)));

        data[idx] = cleanR;
        data[idx + 1] = cleanG;
        data[idx + 2] = cleanB;
        data[idx + 3] = newAlpha;
      }
    }
    // else dist >= tolerance + feather: untouched opaque foreground
  }

  return data;
}

/**
 * Executes browser-side Canvas-based solid background removal.
 * Safe to call in browser environments with HTMLCanvasElement or OffscreenCanvas.
 */
export async function removeSolidBackgroundCanvas(
  fileOrBlob: Blob,
  options?: {
    force?: boolean;
    bgColor?: [number, number, number];
    tolerance?: number;
    feather?: number;
  }
): Promise<{ success: boolean; blob: Blob; isSolid: boolean; bgColor: [number, number, number] }> {
  if (
    typeof window === 'undefined' ||
    (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test')
  ) {
    return {
      success: false,
      blob: fileOrBlob,
      isSolid: false,
      bgColor: [255, 255, 255],
    };
  }

  const img = new Image();
  const url = URL.createObjectURL(fileOrBlob);

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Image load timeout')), 3000);
      img.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Failed to load image into Canvas'));
      };
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not acquire 2D Canvas context');
    }

    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const detection = detectSolidBackground(imgData.data, canvas.width, canvas.height);
    const shouldProcess = options?.force || detection.isSolid;
    const targetBgColor = options?.bgColor || detection.bgColor;

    if (!shouldProcess) {
      return {
        success: false,
        blob: fileOrBlob,
        isSolid: false,
        bgColor: targetBgColor,
      };
    }

    removeSolidBackgroundRgba(imgData.data, canvas.width, canvas.height, targetBgColor, {
      tolerance: options?.tolerance,
      feather: options?.feather,
    });

    ctx.putImageData(imgData, 0, 0);

    const resultBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Canvas toBlob returned null'));
      }, 'image/png');
    });

    return {
      success: true,
      blob: resultBlob,
      isSolid: true,
      bgColor: targetBgColor,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
