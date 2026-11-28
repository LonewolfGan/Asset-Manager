export interface FilterSettings {
  brightness: number; // 100 = default, range 0 - 200 (%)
  contrast: number;   // 100 = default, range 0 - 200 (%)
  saturation: number; // 100 = default, range 0 - 200 (%)
  sepia: number;      // 0 = default, range 0 - 100 (%)
  grayscale: number;  // 0 = default, range 0 - 100 (%)
  invert: number;     // 0 = default, range 0 - 100 (%)
  hueRotate: number;  // 0 = default, range 0 - 360 (deg)
  blur: number;       // 0 = default, range 0 - 20 (px)
}

export const DEFAULT_FILTER_SETTINGS: FilterSettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  sepia: 0,
  grayscale: 0,
  invert: 0,
  hueRotate: 0,
  blur: 0,
};
