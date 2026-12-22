import type { GeoPoint } from './journey';

export interface Country extends GeoPoint {
  name: string;
}

/** One point in each of these countries, at the capital city. */
const OTHERS: Array<[name: string, lat: number, lng: number]> = [
  ['Canada', 45.42, -75.7],
  ['United Kingdom', 51.51, -0.13],
  ['Brazil', -15.79, -47.88],
  ['Germany', 52.52, 13.4],
  ['South Africa', -25.75, 28.19],
  ['Japan', 35.68, 139.69],
  ['Mexico', 19.43, -99.13],
  ['Egypt', 30.04, 31.24],
  ['Spain', 40.42, -3.7],
  ['Australia', -35.28, 149.13],
  ['Kenya', -1.29, 36.82],
  ['Argentina', -34.6, -58.38],
  ['Singapore', 1.35, 103.82],
  ['Sweden', 59.33, 18.07],
  ['Nigeria', 9.08, 7.4],
  ['United Arab Emirates', 24.45, 54.38],
  ['Peru', -12.05, -77.04],
  ['South Korea', 37.57, 126.98],
  ['Italy', 41.9, 12.5],
  ['Sri Lanka', 6.93, 79.86],
  ['Morocco', 34.02, -6.84],
  ['Indonesia', -6.21, 106.85],
  ['Colombia', 4.71, -74.07],
  ['Turkey', 39.93, 32.86],
  ['China', 39.9, 116.41],
  ['Iceland', 64.15, -21.94],
  ['Ethiopia', 9.03, 38.74],
  ['Bangladesh', 23.81, 90.41],
  ['France', 48.86, 2.35],
  ['Chile', -33.45, -70.67],
  ['Philippines', 14.6, 120.98],
  ['Poland', 52.23, 21.01],
  ['Saudi Arabia', 24.71, 46.68],
  ['Ghana', 5.6, -0.19],
  ['Costa Rica', 9.93, -84.08],
  ['Thailand', 13.76, 100.5],
  ['Greece', 37.98, 23.73],
  ['Ecuador', -0.18, -78.47],
  ['Malaysia', 3.14, 101.69],
  ['Portugal', 38.72, -9.14],
  ['Zambia', -15.39, 28.32],
  ['Nepal', 27.72, 85.32],
  ['Norway', 59.91, 10.75],
  ['Uruguay', -34.9, -56.16],
  ['Vietnam', 21.03, 105.85],
  ['Ireland', 53.35, -6.26],
  ['Oman', 23.59, 58.41],
  ['Tunisia', 36.81, 10.18],
  ['Finland', 60.17, 24.94],
  ['Uganda', 0.35, 32.58],
  ['Switzerland', 46.95, 7.45],
  ['New Zealand', -41.29, 174.78],
];

/** The first ones get a line from New York, so the list mixes the parts of the world. */
export const COUNTRIES: Country[] = OTHERS.map(([name, lat, lng]) => ({ name, lat, lng }));
export const LINES_DESKTOP = 28;
export const LINES_PHONE = 16;
