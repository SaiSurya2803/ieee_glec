import type { Geometry, Position } from 'geojson';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { GeoPoint } from './journey';
import { toPoints, toShape, type Shape } from './sphere';

/** The files in public/maps. README.md says where they come from and how they were made. */
const FILES = {
  world: { url: '/maps/world.json', layers: ['land', 'borders', 'usa', 'india'] },
  india: { url: '/maps/india.json', layers: ['states', 'state', 'lines', 'district', 'city'] },
  campus: {
    url: '/maps/campus.json',
    layers: ['big', 'mid', 'small', 'water', 'buildings', 'grounds'],
  },
} as const;

export type MapFile = keyof typeof FILES;
export type LayerName = (typeof FILES)[MapFile]['layers'][number];

export interface Outline {
  points: Float32Array;
  flat: Array<[number, number]>;
  /** How far along the outline each point is, where 1 is the end. */
  along: Float32Array;
}

export interface Layer {
  /** For drawing it on the globe. Empty for the campus, which only shows on the flat map. */
  shapes: Shape[];
  /** The longest outline of an area, which is the one that gets traced. */
  outline: Outline;
  /** The same on a flat map in kilometres from the campus. */
  flat: Path2D;
}

export type MapLayers = Partial<Record<LayerName, Layer>>;

const KM_PER_DEGREE = (Math.PI / 180) * 6371;

export function toFlat(campus: GeoPoint, [lng, lat]: Position): [number, number] {
  const squeeze = Math.cos((campus.lat * Math.PI) / 180);
  return [(lng - campus.lng) * squeeze * KM_PER_DEGREE, (campus.lat - lat) * KM_PER_DEGREE];
}

/** Every line and outline of a shape, and whether they enclose an area. */
function linesOf(geometry: Geometry): { lines: Position[][]; closed: boolean } {
  switch (geometry.type) {
    case 'Polygon':
      return { lines: geometry.coordinates, closed: true };
    case 'MultiPolygon':
      return { lines: geometry.coordinates.flat(), closed: true };
    case 'LineString':
      return { lines: [geometry.coordinates], closed: false };
    case 'MultiLineString':
      return { lines: geometry.coordinates, closed: false };
    default:
      return { lines: [], closed: false };
  }
}

/** Starts the outline at the point nearest to `near`, so that tracing begins there. */
function startNear(ring: Position[], near: GeoPoint | undefined): Position[] {
  if (!near) return ring;
  let best = 0;
  let shortest = Infinity;
  ring.forEach(([lng, lat], index) => {
    const away = (lng - near.lng) ** 2 + (lat - near.lat) ** 2;
    if (away < shortest) {
      shortest = away;
      best = index;
    }
  });
  return [...ring.slice(best), ...ring.slice(1, best + 1)];
}

function toOutline(ring: Position[], campus: GeoPoint): Outline {
  const flat = ring.map((point) => toFlat(campus, point));
  const along = new Float32Array(ring.length);
  for (let i = 1; i < ring.length; i += 1) {
    along[i] = along[i - 1] + Math.hypot(flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1]);
  }
  const total = along[ring.length - 1] || 1;
  return { points: toPoints(ring), flat, along: along.map((length) => length / total) };
}

function toLayer(
  geometries: Geometry[],
  campus: GeoPoint,
  near: GeoPoint | undefined,
  onGlobe: boolean,
): Layer {
  const flat = new Path2D();
  const shapes: Shape[] = [];
  let longest: Position[] = [];
  for (const geometry of geometries) {
    const { lines, closed } = linesOf(geometry);
    for (const line of lines) {
      line.forEach((point, index) => {
        const [x, y] = toFlat(campus, point);
        if (index === 0) flat.moveTo(x, y);
        else flat.lineTo(x, y);
      });
      if (closed) {
        flat.closePath();
        if (line.length > longest.length) longest = line;
      }
      if (onGlobe) shapes.push(toShape(line, closed));
    }
  }
  return { shapes, outline: toOutline(startNear(longest, near), campus), flat };
}

export async function loadMap(
  file: MapFile,
  campus: GeoPoint,
  near: Partial<Record<LayerName, GeoPoint>>,
  signal: AbortSignal,
): Promise<MapLayers> {
  const { url, layers } = FILES[file];
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const topology = (await response.json()) as Topology;
  const result: MapLayers = {};
  for (const name of layers) {
    const shapes = feature(topology, topology.objects[name] as GeometryCollection);
    result[name] = toLayer(
      shapes.features.map((shape) => shape.geometry),
      campus,
      near[name],
      file !== 'campus',
    );
  }
  return result;
}
