/**
 * The globe journey as pure functions of scroll progress (0 to 1).
 * Nothing here remembers the past, so scrolling up replays the journey backwards.
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** What the map is looking at, and where on the screen that is. */
export interface View extends GeoPoint {
  /** Radius of the Earth in pixels. A larger one is closer. */
  radius: number;
  x: number;
  y: number;
}

/** The map's size in pixels. */
export interface Frame {
  width: number;
  height: number;
  /** The width in the middle that the section list leaves free. */
  clear: number;
}

export const NEW_YORK: GeoPoint = { lat: 40.7128, lng: -74.006 };
const EARTH_KM = 6371;

/** Below this the journey has not started, and the title is showing. */
export const JOURNEY_START = 0.004;
/** From here on the 3D letters are on the screen instead of the map. */
export const LETTERS_FROM = 0.955;
/** The 3D code starts loading here, where the globe stands still, because it takes a moment. */
export const LOAD_LETTERS_FROM = 0.42;
/** Where the map gives way to the letters. */
const MAP_FADE = [0.93, 0.965] as const;

/** How far through the journey each stop's caption takes over, in the order of site.json. */
const STOP_STARTS = [0.02, 0.105, 0.21, 0.46, 0.575, 0.69, 0.8];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** 0 before `from`, 1 after `to`, straight in between. */
export function linear(progress: number, from: number, to: number): number {
  return clamp01((progress - from) / (to - from));
}

/** 0 before `from`, 1 after `to`, eased between. */
export function ramp(progress: number, from: number, to: number): number {
  const t = linear(progress, from, to);
  return t * t * (3 - 2 * t);
}

/** Fades in over the first pair and out over the second. */
export const during = (p: number, a: number, b: number, c: number, d: number) =>
  ramp(p, a, b) * (1 - ramp(p, c, d));

/** The stop whose caption is showing, or -1 before the first one and once the letters are up. */
export function stopAt(progress: number): number {
  if (progress >= LETTERS_FROM) return -1;
  return STOP_STARTS.filter((start) => progress >= start).length - 1;
}

export const lettersShown = (progress: number) => ramp(progress, ...MAP_FADE);

/** Shows `km` across the shorter side of the frame. */
const across = (km: number, pixels: number) => (EARTH_KM * pixels) / km;

type Place = GeoPoint & { radius: number; y: number };

function stopViews(campus: GeoPoint, { width, height, clear }: Frame) {
  const short = Math.min(width, height);
  const globe = height > width ? Math.min(width * 0.62, height * 0.4) : height * 0.56;
  const start: Place = { ...NEW_YORK, radius: across(430, short), y: 0.3 };
  const america: Place = {
    lat: 38.5,
    lng: -96,
    radius: across(5300, Math.min(clear, height * 1.5)),
    y: 0.41,
  };
  const world: Place = { lat: 20, lng: 38, radius: globe, y: 0.45 };
  const india: Place = { lat: 22, lng: 82.5, radius: across(4000, short), y: 0.41 };
  const telangana: Place = { lat: 17.9, lng: 79.25, radius: across(640, short), y: 0.41 };
  const city: Place = { lat: 17.52, lng: 78.55, radius: across(84, short), y: 0.41 };
  const college: Place = { ...campus, radius: across(1.7, short), y: 0.47 };
  return { start, america, world, india, telangana, city, college };
}

export function viewAt(progress: number, campus: GeoPoint, frame: Frame): View {
  const views = stopViews(campus, frame);
  // Closer stops take longer to reach, because there is more to zoom through.
  const moves: Array<[from: number, to: number, place: Place]> = [
    [0.02, 0.165, views.america],
    [0.21, 0.42, views.world],
    [0.455, 0.54, views.india],
    [0.57, 0.655, views.telangana],
    [0.685, 0.775, views.city],
    [0.795, 0.9, views.college],
  ];

  let view = views.start;
  for (const [from, to, next] of moves) {
    const t = ramp(progress, from, to);
    if (t === 0) break;
    const radius = Math.exp(mix(Math.log(view.radius), Math.log(next.radius), t));
    // The next place slides to the middle at a steady speed on the screen. Moving at a steady
    // speed over the ground instead would make it shoot past while zooming in.
    const closer = next.radius > view.radius;
    const left = closer ? ((1 - t) * view.radius) / radius : 1 - (t * next.radius) / radius;
    view = {
      lat: mix(next.lat, view.lat, left),
      lng: mix(next.lng, view.lng, left),
      radius,
      y: mix(view.y, next.y, t),
    };
  }
  return { ...view, x: frame.width / 2, y: view.y * frame.height };
}

/** The one picture used in place of the journey when the visitor prefers reduced motion. */
export const STILL_PROGRESS = 0.44;
export function stillView({ width, height }: Pick<Frame, 'width' | 'height'>): View {
  return { lat: 22, lng: 3, radius: Math.min(width, height) * 0.46, x: width / 2, y: height / 2 };
}
