import type { Theme } from '@/components/providers/ThemeProvider';
import { NEW_YORK, during, linear, ramp, type GeoPoint, type View } from './journey';
import { toFlat, type Layer, type MapLayers } from './map-data';
import type { Country } from './places';
import { Sphere, gridShapes, toVector } from './sphere';

interface MapColors {
  /** The middle and the edge of the sea, and the light around the globe. */
  sea: string;
  seaEdge: string;
  glow: string;
  land: string;
  border: string;
  grid: string;
  trace: string;
  highlight: string;
  spark: string;
  marker: string;
  roadBig: string;
  roadMid: string;
  roadSmall: string;
  water: string;
  building: string;
}

/** The blues are IEEE's. The pins are the logo's pink, so the start and the end match. */
const COLORS: Record<Theme, MapColors> = {
  dark: {
    sea: '#0e1c28',
    seaEdge: '#0a121a',
    glow: 'rgba(78, 165, 219, 0.2)',
    land: '#24323e',
    border: 'rgba(236, 233, 227, 0.17)',
    grid: 'rgba(236, 233, 227, 0.05)',
    trace: '#5fb6ea',
    highlight: '#0072b5',
    spark: '#ffffff',
    marker: '#a9d8f5',
    roadBig: '#7e95a8',
    roadMid: '#566878',
    roadSmall: '#3b4a57',
    water: '#0f3a56',
    building: '#4d6172',
  },
  light: {
    sea: '#d5e4ee',
    seaEdge: '#bfd3e1',
    glow: 'rgba(0, 98, 155, 0.16)',
    land: '#fbfbf8',
    border: 'rgba(12, 40, 60, 0.2)',
    grid: 'rgba(12, 40, 60, 0.07)',
    trace: '#00629b',
    highlight: '#7fbde2',
    spark: '#00324f',
    marker: '#00629b',
    roadBig: '#8fa5b5',
    roadMid: '#b4c4cf',
    roadSmall: '#d0dae1',
    water: '#b5d6ea',
    building: '#c3d0d9',
  },
};

/** Closer than this the Earth is drawn flat, which looks the same and is much quicker. */
const FLAT_FROM = 50_000;
const EARTH_KM = 6371;
const LINE_STEPS = 40;
const GRID = gridShapes();

export interface Route {
  country: Country;
  /** Points along the way as x, y, z, where 1 is the surface of the Earth. */
  points: Float64Array;
}

/** A line from New York that rises over the Earth, higher for a longer trip. */
export function routeTo(country: Country): Route {
  const from = toVector(NEW_YORK.lng, NEW_YORK.lat);
  const to = toVector(country.lng, country.lat);
  const angle = Math.acos(Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2]));
  const height = 0.05 + 0.13 * (angle / Math.PI);
  const points = new Float64Array((LINE_STEPS + 1) * 3);
  for (let step = 0; step <= LINE_STEPS; step += 1) {
    const t = step / LINE_STEPS;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle);
    const b = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + height * Math.sin(Math.PI * t);
    for (let axis = 0; axis < 3; axis += 1) {
      points[step * 3 + axis] = (from[axis] * a + to[axis] * b) * lift;
    }
  }
  return { country, points };
}

/** How many points of the outline the pen has passed, and where between two of them it is. */
function penAt(along: Float32Array, share: number) {
  let [low, high] = [0, along.length - 1];
  while (low < high) {
    const half = (low + high) >> 1;
    if (along[half] < share) low = half + 1;
    else high = half;
  }
  const next = Math.max(1, low);
  const gap = along[next] - along[next - 1] || 1;
  return { next, part: Math.min(1, (share - along[next - 1]) / gap) };
}

/** When each route sets off and arrives, one after another. */
export function routeShare(progress: number, index: number, count: number): number {
  const from = 0.2 + (index / count) * 0.17;
  return ramp(progress, from, from + 0.07);
}

export interface Scene {
  context: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  width: number;
  height: number;
  pixelRatio: number;
  theme: Theme;
  progress: number;
  view: View;
  /** The round edge of the map. */
  rim: { x: number; y: number; radius: number };
  layers: MapLayers;
  routes: Route[];
  countries: Country[];
  campus: GeoPoint;
  /** Seconds, for the lights that run along the routes. Null keeps them still. */
  time: number | null;
  /** Index in `countries` of the one the visitor points at, or -1. */
  picked: number;
}

export function drawMap(scene: Scene) {
  const { context, width, height, pixelRatio, progress, view, rim, layers } = scene;
  const colors = COLORS[scene.theme];
  const flat = view.radius > FLAT_FROM;
  const reset = () => context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  reset();
  context.globalAlpha = 1;
  context.clearRect(0, 0, width, height);
  context.lineJoin = 'round';
  context.lineCap = 'round';

  // The sea
  if (flat) {
    context.fillStyle = colors.land;
    context.fillRect(0, 0, width, height);
  } else {
    const sea = context.createRadialGradient(view.x, view.y, 0, view.x, view.y, view.radius);
    sea.addColorStop(0, colors.sea);
    sea.addColorStop(1, colors.seaEdge);
    context.fillStyle = sea;
    context.beginPath();
    context.arc(view.x, view.y, view.radius, 0, Math.PI * 2);
    context.fill();
  }

  const sphere = new Sphere(view, width, height);
  const middle: [number, number] = [view.lng, view.lat];

  const [flatX, flatY] = toFlat(scene.campus, middle);
  const flatScale = view.radius / EARTH_KM;
  const goFlat = () =>
    context.setTransform(
      pixelRatio * flatScale, 0, 0, pixelRatio * flatScale,
      pixelRatio * (view.x - flatX * flatScale),
      pixelRatio * (view.y - flatY * flatScale),
    );

  const paint = (
    layer: Layer | undefined,
    alpha: number,
    { fill, stroke, line = 1 }: { fill?: string; stroke?: string; line?: number },
  ) => {
    if (!layer || alpha <= 0.003) return;
    context.globalAlpha = alpha;
    if (fill) context.fillStyle = fill;
    if (stroke) context.strokeStyle = stroke;
    if (flat) {
      goFlat();
      context.lineWidth = line / flatScale;
      if (fill) context.fill(layer.flat, 'evenodd');
      if (stroke) context.stroke(layer.flat);
      reset();
      return;
    }
    context.lineWidth = line;
    if (fill) sphere.fill(context, layer.shapes);
    if (stroke) {
      context.beginPath();
      sphere.lines(context, layer.shapes);
      context.stroke();
    }
  };

  /** Draws an outline as if with a pen, with a point of light where the pen is. */
  const trace = (layer: Layer | undefined, share: number, alpha: number, line: number) => {
    if (!layer || share <= 0 || alpha <= 0.003) return;
    const { points, flat: flatPoints, along } = layer.outline;
    const { next, part } = penAt(along, share);
    const line2d = new Path2D();
    let tip: { x: number; y: number; front: boolean };
    if (flat) {
      const toScreen = ([x, y]: [number, number]) => ({
        x: view.x + (x - flatX) * flatScale,
        y: view.y + (y - flatY) * flatScale,
      });
      const [a, b] = [toScreen(flatPoints[next - 1]), toScreen(flatPoints[next])];
      for (let i = 0; i < next; i += 1) {
        const at = toScreen(flatPoints[i]);
        if (i === 0) line2d.moveTo(at.x, at.y);
        else line2d.lineTo(at.x, at.y);
      }
      tip = { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part, front: true };
    } else {
      sphere.line(line2d, points, next);
      const i = next * 3;
      tip = sphere.place(
        points[i - 3] + (points[i] - points[i - 3]) * part,
        points[i - 2] + (points[i + 1] - points[i - 2]) * part,
        points[i - 1] + (points[i + 2] - points[i - 1]) * part,
      );
    }
    if (tip.front) line2d.lineTo(tip.x, tip.y);
    context.strokeStyle = colors.trace;
    context.globalAlpha = alpha * 0.16;
    context.lineWidth = line * 4;
    context.stroke(line2d);
    context.globalAlpha = alpha;
    context.lineWidth = line;
    context.stroke(line2d);
    if (share >= 1 || !tip.front) return;
    dot(tip.x, tip.y, 9, colors.trace, alpha * 0.3);
    dot(tip.x, tip.y, 3.5, colors.spark, alpha);
  };

  const dot = (x: number, y: number, radius: number, color: string, alpha: number) => {
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };

  // The world
  if (!flat) {
    const grid = 1 - linear(view.radius, 1500, 4000);
    if (grid > 0) {
      context.globalAlpha = grid;
      context.strokeStyle = colors.grid;
      context.lineWidth = 1;
      context.beginPath();
      sphere.lines(context, GRID);
      context.stroke();
    }
    paint(layers.land, 1, { fill: colors.land });
    paint(layers.borders, 1, { stroke: colors.border, line: 0.8 });
  }

  // America
  paint(layers.usa, 0.62 * during(progress, 0.08, 0.17, 0.24, 0.33), { fill: colors.highlight });
  trace(layers.usa, ramp(progress, 0.03, 0.165), 1 - ramp(progress, 0.24, 0.33), 1.8);

  // India, Telangana, Hyderabad and the campus, each inside the one before
  paint(layers.india, 0.62 * during(progress, 0.49, 0.54, 0.6, 0.65), { fill: colors.highlight });
  paint(layers.states, during(progress, 0.5, 0.54, 0.65, 0.69), { stroke: colors.border });
  trace(layers.india, ramp(progress, 0.45, 0.54), 1 - ramp(progress, 0.61, 0.65), 1.8);

  paint(layers.state, 0.62 * during(progress, 0.61, 0.655, 0.72, 0.76), { fill: colors.highlight });
  paint(layers.lines, during(progress, 0.62, 0.66, 0.82, 0.85), { stroke: colors.border });
  trace(layers.state, ramp(progress, 0.565, 0.655), 1 - ramp(progress, 0.73, 0.77), 1.8);

  const kmAcross = (EARTH_KM * Math.min(width, height)) / view.radius;
  paint(layers.city, 0.62 * during(progress, 0.73, 0.775, 0.81, 0.85), { fill: colors.highlight });
  trace(layers.city, ramp(progress, 0.685, 0.775), 1 - ramp(progress, 0.82, 0.85), 1.8);

  if (flat) {
    paint(layers.water, 1 - linear(kmAcross, 12, 18), { fill: colors.water });
    paint(layers.grounds, 0.62 * ramp(progress, 0.87, 0.91), { fill: colors.highlight });
    paint(layers.small, 1 - linear(kmAcross, 1.9, 2.8), { stroke: colors.roadSmall, line: 3 });
    paint(layers.mid, 1 - linear(kmAcross, 5, 10), {
      stroke: colors.roadMid,
      line: 1.5 + 4 * (1 - linear(kmAcross, 1.6, 6)),
    });
    paint(layers.big, 1 - linear(kmAcross, 20, 34), {
      stroke: colors.roadBig,
      line: 1.2 + 6 * (1 - linear(kmAcross, 1.6, 9)),
    });
    paint(layers.buildings, 1 - linear(kmAcross, 1.9, 2.8), { fill: colors.building });
    trace(layers.grounds, ramp(progress, 0.855, 0.915), 1, 2);
  }

  context.globalAlpha = 1;
  if (view.radius > rim.radius || view.y > rim.y) {
    // Trims the map to its round edge in one go. A clip would slow down every layer above.
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = '#000';
    context.beginPath();
    context.rect(0, 0, width, height);
    context.arc(rim.x, rim.y, rim.radius, 0, Math.PI * 2);
    context.fill('evenodd');
  }
  context.globalCompositeOperation = 'destination-over';
  const halo = Math.min(110, rim.radius * 0.24);
  const glow = context.createRadialGradient(
    rim.x, rim.y, rim.radius - halo * 0.25,
    rim.x, rim.y, rim.radius + halo,
  );
  glow.addColorStop(0, colors.glow);
  // Fading to transparent black would turn the halo grey on the way.
  glow.addColorStop(1, colors.glow.replace(/[\d.]+\)$/, '0)'));
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = 'source-over';
  context.globalAlpha = 0.55;
  context.strokeStyle = colors.trace;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(rim.x, rim.y, rim.radius, 0, Math.PI * 2);
  context.stroke();

  // The lines around the world, which rise above its edge
  const lines = during(progress, 0.2, 0.22, 0.49, 0.54);
  if (lines <= 0.003 || flat) return;
  const edge = view.radius / rim.radius;
  // Zoomed in, the globe's edge is nearer than the horizon, so places can lie outside it.
  const inside = (x: number, y: number) => Math.hypot(x - rim.x, y - rim.y) <= rim.radius * 1.01;
  // A whole globe shows the lines rising above its edge, but not over the table. Zoomed in, they
  // end at the edge.
  context.save();
  context.beginPath();
  const outside = Math.max(0, 0.2 - 5 * (edge - 1));
  const room = rim.radius * (1 + outside);
  context.arc(rim.x, rim.y + rim.radius - room, room, 0, Math.PI * 2);
  context.clip();
  scene.routes.forEach(({ points }, index) => {
    const share = routeShare(progress, index, scene.routes.length);
    if (share <= 0) return;
    const last = share * LINE_STEPS;
    const at = (step: number) => {
      const low = Math.min(LINE_STEPS - 1, Math.floor(step)) * 3;
      const t = step - low / 3;
      return sphere.place(
        points[low] + (points[low + 3] - points[low]) * t,
        points[low + 1] + (points[low + 4] - points[low + 1]) * t,
        points[low + 2] + (points[low + 5] - points[low + 2]) * t,
      );
    };
    context.globalAlpha = lines * (index === scene.picked ? 1 : 0.62);
    context.strokeStyle = colors.trace;
    context.lineWidth = index === scene.picked ? 2.2 : 1.2;
    context.beginPath();
    let drawing = false;
    for (let step = 0; ; step = Math.min(last, step + 1)) {
      const point = at(step);
      if (point.front && drawing) context.lineTo(point.x, point.y);
      else if (point.front) context.moveTo(point.x, point.y);
      drawing = point.front;
      if (step >= last) break;
    }
    context.stroke();
    // While it is on its way the light is at its tip. After that one runs along it now and then.
    const cycle = scene.time === null ? 2 : (scene.time * 0.22 + index * 0.37) % 2.2;
    const light = share < 1 ? last : cycle * LINE_STEPS;
    if (light <= LINE_STEPS && (share < 1 || scene.time !== null)) {
      const point = at(light);
      if (point.front) dot(point.x, point.y, share < 1 ? 2.6 : 1.8, colors.spark, lines);
    }
  });

  scene.countries.forEach((country, index) => {
    const routed = index < scene.routes.length;
    const shown = routed
      ? linear(routeShare(progress, index, scene.routes.length), 0.85, 1)
      : ramp(progress, 0.3 + (index % 9) * 0.01, 0.34 + (index % 9) * 0.01);
    if (shown <= 0) return;
    const point = sphere.placeAt(country);
    if (point.depth <= 0 || !inside(point.x, point.y)) return;
    const alpha = lines * shown * Math.min(1, point.depth * 5);
    if (index === scene.picked) dot(point.x, point.y, 9, colors.marker, alpha * 0.35);
    dot(point.x, point.y, index === scene.picked ? 4 : 2.6, colors.marker, alpha);
  });
  context.restore();
}
