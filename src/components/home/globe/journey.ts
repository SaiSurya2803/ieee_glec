/**
 * The globe journey as pure functions of scroll progress (0 to 1).
 * Nothing here remembers the past, so scrolling up replays the journey backwards.
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** What the globe is looking at. Above a `scale` of 1.09 the glow is cut off at the edges. */
export interface GlobeView extends GeoPoint {
  scale: number;
}

export interface GlobeMarker extends GeoPoint {
  size: number;
}

export type PinId = 'newYork' | 'india' | 'campus';

export interface PinState {
  /** Pixels from the top left of the globe's square. */
  x: number;
  y: number;
  opacity: number;
}

export const NEW_YORK: GeoPoint = { lat: 40.7128, lng: -74.006 };
/** Roughly the middle of the country. */
const INDIA: GeoPoint = { lat: 22, lng: 79 };

/** The view before scrolling starts. The still images in public/images/globe use it too. */
export const START_VIEW: GlobeView = { lat: 18, lng: 4, scale: 0.9 };

/** How far through the pinned scroll each stop's caption takes over. */
const STOP_STARTS = [0.1, 0.29, 0.66, 0.84];
/** Where the button's automatic scroll ends: the last stop, just before the page moves on. */
export const JOURNEY_END = 0.97;
/** Below this the journey has not started and the globe turns slowly by itself. */
export const JOURNEY_START = 0.004;

const WORLD_FROM = 0.29;
const WORLD_TO = 0.56;

/** One point in each of these countries, by capital city. */
const COUNTRIES: Array<[lat: number, lng: number]> = [
  [19.43, -99.13], // Mexico
  [9.93, -84.08], // Costa Rica
  [-0.18, -78.47], // Ecuador
  [-12.05, -77.04], // Peru
  [45.42, -75.7], // Canada
  [4.71, -74.07], // Colombia
  [-33.45, -70.67], // Chile
  [-34.6, -58.38], // Argentina
  [-34.9, -56.16], // Uruguay
  [-15.79, -47.88], // Brazil
  [64.15, -21.94], // Iceland
  [38.72, -9.14], // Portugal
  [34.02, -6.84], // Morocco
  [53.35, -6.26], // Ireland
  [40.42, -3.7], // Spain
  [5.6, -0.19], // Ghana
  [51.51, -0.13], // United Kingdom
  [48.86, 2.35], // France
  [9.08, 7.4], // Nigeria
  [46.95, 7.45], // Switzerland
  [36.81, 10.18], // Tunisia
  [59.91, 10.75], // Norway
  [41.9, 12.5], // Italy
  [52.52, 13.4], // Germany
  [59.33, 18.07], // Sweden
  [52.23, 21.01], // Poland
  [37.98, 23.73], // Greece
  [60.17, 24.94], // Finland
  [-25.75, 28.19], // South Africa
  [-15.39, 28.32], // Zambia
  [30.04, 31.24], // Egypt
  [0.35, 32.58], // Uganda
  [39.93, 32.86], // Turkey
  [-1.29, 36.82], // Kenya
  [9.03, 38.74], // Ethiopia
  [24.71, 46.68], // Saudi Arabia
  [24.45, 54.38], // United Arab Emirates
  [23.59, 58.41], // Oman
  [33.68, 73.05], // Pakistan
  [6.93, 79.86], // Sri Lanka
  [27.72, 85.32], // Nepal
  [23.81, 90.41], // Bangladesh
  [13.76, 100.5], // Thailand
  [3.14, 101.69], // Malaysia
  [1.35, 103.82], // Singapore
  [21.03, 105.85], // Vietnam
  [-6.21, 106.85], // Indonesia
  [39.9, 116.41], // China
  [14.6, 120.98], // Philippines
  [37.57, 126.98], // South Korea
  [35.68, 139.69], // Japan
  [-35.28, 149.13], // Australia
  [-41.29, 174.78], // New Zealand
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** 0 before `from`, 1 after `to`, eased between. */
function ramp(progress: number, from: number, to: number): number {
  const t = clamp01((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** The same meridian, written so that it is at most half a turn away from `near`. */
export function nearestLng(lng: number, near: number): number {
  return near + ((((lng - near + 180) % 360) + 360) % 360) - 180;
}

/** `startLng` is wherever the idle spin had got to when scrolling began. */
export function viewAt(progress: number, campus: GeoPoint, startLng: number): GlobeView {
  const frames: Array<[from: number, to: number, view: GlobeView]> = [
    [0.01, 0.15, { ...NEW_YORK, scale: 1 }],
    [0.27, 0.56, { lat: 14, lng: 42, scale: 0.9 }],
    [0.62, 0.74, { ...INDIA, scale: 1 }],
    [0.79, 0.9, { ...campus, scale: 1.09 }],
  ];
  let view: GlobeView = { ...START_VIEW, lng: nearestLng(startLng, NEW_YORK.lng) };
  for (const [from, to, next] of frames) {
    const t = ramp(progress, from, to);
    if (t === 0) break;
    view = {
      lat: mix(view.lat, next.lat, t),
      lng: mix(view.lng, next.lng, t),
      scale: mix(view.scale, next.scale, t),
    };
  }
  return view;
}

/** Every marker that is showing. `fewer` keeps every second country, for small screens. */
export function markersAt(progress: number, campus: GeoPoint, fewer: boolean): GlobeMarker[] {
  const markers: GlobeMarker[] = [];

  const newYork = ramp(progress, 0.09, 0.14);
  if (newYork > 0) markers.push({ ...NEW_YORK, size: 0.1 * newYork });

  // West to east, which is the way the globe turns, so new markers appear in view.
  const countries = fewer ? COUNTRIES.filter((_, index) => index % 2 === 0) : COUNTRIES;
  const recede = 1 - 0.45 * ramp(progress, 0.64, 0.74);
  const step = (WORLD_TO - WORLD_FROM) / countries.length;
  countries.forEach(([lat, lng], index) => {
    const from = WORLD_FROM + index * step;
    const shown = ramp(progress, from, from + 0.025);
    if (shown > 0) markers.push({ lat, lng, size: 0.07 * shown * recede });
  });

  // India's own marker gives way to the campus, which sits almost on top of it.
  const india = ramp(progress, 0.68, 0.73) * (1 - ramp(progress, 0.79, 0.82));
  if (india > 0) markers.push({ ...INDIA, size: 0.1 * india });

  const campusShown = ramp(progress, 0.83, 0.89);
  if (campusShown > 0) markers.push({ ...campus, size: 0.12 * campusShown });

  return markers;
}

/** The stop whose caption is showing, or -1 before the first one. */
export function stopAt(progress: number): number {
  return STOP_STARTS.filter((start) => progress >= start).length - 1;
}

/** Where a place lands on the globe's square, using the same projection as cobe. */
function project(point: GeoPoint, view: GlobeView, size: number) {
  const rad = Math.PI / 180;
  const lat = point.lat * rad;
  const turn = (point.lng - view.lng) * rad;
  const tilt = view.lat * rad;
  const x = Math.cos(lat) * Math.sin(turn);
  const y = Math.sin(lat) * Math.cos(tilt) - Math.cos(lat) * Math.cos(turn) * Math.sin(tilt);
  const depth = Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(turn) * Math.cos(tilt);
  const radius = 0.4 * size * view.scale;
  return { x: size / 2 + x * radius, y: size / 2 - y * radius, depth };
}

export function pinsAt(
  progress: number,
  campus: GeoPoint,
  view: GlobeView,
  size: number,
): Record<PinId, PinState> {
  const pin = (point: GeoPoint, opacity: number): PinState => {
    const { x, y, depth } = project(point, view, size);
    // Fade before the place reaches the edge, so a label never hangs off the globe.
    return { x, y, opacity: opacity * clamp01((depth - 0.15) / 0.25) };
  };
  return {
    newYork: pin(NEW_YORK, ramp(progress, 0.1, 0.14) * (1 - ramp(progress, 0.27, 0.32))),
    india: pin(INDIA, ramp(progress, 0.68, 0.73) * (1 - ramp(progress, 0.79, 0.82))),
    campus: pin(campus, ramp(progress, 0.85, 0.89)),
  };
}

/** Where New York and the campus sit on the still image, as percentages of its square. */
export function stillPins(campus: GeoPoint) {
  return {
    newYork: project(NEW_YORK, START_VIEW, 100),
    campus: project(campus, START_VIEW, 100),
  };
}

/** cobe's rotation for a view: `phi` turns the globe and `theta` tilts it. */
export function toAngles(view: GlobeView): { phi: number; theta: number } {
  const rad = Math.PI / 180;
  return { phi: -Math.PI / 2 - view.lng * rad, theta: view.lat * rad };
}
