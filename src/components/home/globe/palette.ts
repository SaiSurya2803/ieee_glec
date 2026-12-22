import type { COBEOptions } from 'cobe';
import type { Theme } from '@/components/providers/ThemeProvider';

/** Dark theme: light land and white markers. Light theme: pale globe and IEEE blue markers. */
export const GLOBE_PALETTE: Record<
  Theme,
  Pick<
    COBEOptions,
    | 'dark'
    | 'shading'
    | 'diffuse'
    | 'baseColor'
    | 'mapColor'
    | 'mapBrightness'
    | 'mapFade'
    | 'markerColor'
    | 'glowColor'
  >
> = {
  dark: {
    dark: 1,
    shading: 0.5,
    diffuse: 1.2,
    baseColor: [0.2, 0.22, 0.25],
    mapColor: [0.8, 0.84, 0.88],
    mapBrightness: 5,
    mapFade: 0.35,
    markerColor: [1, 1, 1],
    glowColor: [0.2, 0.24, 0.28],
  },
  light: {
    dark: 0,
    shading: 0.5,
    diffuse: 1.2,
    baseColor: [0.93, 0.96, 0.99],
    mapColor: [0.4, 0.52, 0.63],
    mapBrightness: 3,
    mapFade: 0.35,
    markerColor: [0, 0.384, 0.608],
    glowColor: [0.88, 0.92, 0.96],
  },
};
