import type { Position } from 'geojson';
import type { GeoPoint, View } from './journey';

/**
 * Draws shapes on a globe seen from far away. It does only what this map needs, which makes it
 * several times quicker than a general map library: phones redraw the whole map on every frame.
 */

const RAD = Math.PI / 180;
/** Points closer together than this, in pixels, look like one. */
const NEAR = 0.7;
/** Along the edge of the globe, a straight line longer than this angle would look straight. */
const EDGE_STEP = 0.12;

/** A line or the outline of an area, as x, y, z on a globe with a radius of 1. */
export interface Shape {
  points: Float32Array;
  closed: boolean;
  /** Longitudes and latitudes, for telling whether a place is inside. */
  ring: Position[];
  /** A circle around the shape, as its middle and an angle. */
  middle: [number, number, number];
  reach: number;
}

export function toVector(lng: number, lat: number): [number, number, number] {
  const flat = Math.cos(lat * RAD);
  return [flat * Math.cos(lng * RAD), flat * Math.sin(lng * RAD), Math.sin(lat * RAD)];
}

export function toPoints(line: Position[]): Float32Array {
  const points = new Float32Array(line.length * 3);
  line.forEach(([lng, lat], index) => points.set(toVector(lng, lat), index * 3));
  return points;
}

export function toShape(line: Position[], closed: boolean): Shape {
  const points = toPoints(line);
  let [x, y, z] = [0, 0, 0];
  for (let i = 0; i < points.length; i += 3) {
    x += points[i];
    y += points[i + 1];
    z += points[i + 2];
  }
  const size = Math.hypot(x, y, z) || 1;
  [x, y, z] = [x / size, y / size, z / size];
  let least = 1;
  for (let i = 0; i < points.length; i += 3) {
    least = Math.min(least, points[i] * x + points[i + 1] * y + points[i + 2] * z);
  }
  return { points, closed, ring: line, middle: [x, y, z], reach: Math.acos(Math.max(-1, least)) };
}

function contains(ring: Position[], lng: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if (ay > lat !== by > lat && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export class Sphere {
  private readonly right: [number, number];
  private readonly up: [number, number, number];
  private readonly out: [number, number, number];
  /** The farthest angle from the middle of the view that is still on the screen. */
  private readonly reach: number;
  private readonly behind: { lng: number; lat: number };

  constructor(
    private readonly view: View,
    private readonly width: number,
    private readonly height: number,
  ) {
    const [sinLat, cosLat] = [Math.sin(view.lat * RAD), Math.cos(view.lat * RAD)];
    const [sinLng, cosLng] = [Math.sin(view.lng * RAD), Math.cos(view.lng * RAD)];
    this.right = [-sinLng, cosLng];
    this.up = [-cosLng * sinLat, -sinLng * sinLat, cosLat];
    this.out = [cosLng * cosLat, sinLng * cosLat, sinLat];
    const corner = Math.hypot(Math.max(view.x, width - view.x), Math.max(view.y, height - view.y));
    this.reach = view.radius < corner ? Math.PI / 2 : Math.asin(corner / view.radius);
    this.behind = { lng: ((((view.lng + 360) % 360) + 360) % 360) - 180, lat: -view.lat };
  }

  /** Where a point in space is on the screen. `front` is false when the globe hides it. */
  place(x: number, y: number, z: number) {
    const { right, up, out, view } = this;
    const across = x * right[0] + y * right[1];
    const above = x * up[0] + y * up[1] + z * up[2];
    const depth = x * out[0] + y * out[1] + z * out[2];
    return {
      x: view.x + across * view.radius,
      y: view.y - above * view.radius,
      depth,
      front: depth > 0 || across * across + above * above > 1,
    };
  }

  placeAt({ lng, lat }: GeoPoint) {
    return this.place(...toVector(lng, lat));
  }

  private inView({ middle, reach }: Shape): boolean {
    const { out } = this;
    const near = middle[0] * out[0] + middle[1] * out[1] + middle[2] * out[2];
    return Math.acos(Math.min(1, Math.max(-1, near))) < this.reach + reach;
  }

  /** Adds lines to the current path, leaving out what is behind the globe. */
  lines(path: CanvasPath, shapes: Shape[]) {
    for (const shape of shapes) {
      if (this.inView(shape)) this.line(path, shape.points, shape.points.length / 3);
    }
  }

  /** Adds the first `count` points of one line. */
  line(path: CanvasPath, points: Float32Array, count: number) {
    const { right, up, out, view, width, height } = this;
    let drawing = false;
    let [lastX, lastY, lastSide] = [0, 0, 0];
    let [heldX, heldY, heldSide] = [0, 0, -1];
    for (let i = 0; i < count * 3; i += 3) {
      const [px, py, pz] = [points[i], points[i + 1], points[i + 2]];
      if (px * out[0] + py * out[1] + pz * out[2] <= 0) {
        if (heldSide >= 0) path.lineTo(heldX, heldY);
        heldSide = -1;
        drawing = false;
        continue;
      }
      const x = view.x + (px * right[0] + py * right[1]) * view.radius;
      const y = view.y - (px * up[0] + py * up[1] + pz * up[2]) * view.radius;
      const side = (x < -20 ? 1 : x > width + 20 ? 2 : 0) | (y < -20 ? 4 : y > height + 20 ? 8 : 0);
      if (!drawing) {
        path.moveTo(x, y);
        drawing = true;
        [lastX, lastY, lastSide] = [x, y, side];
        continue;
      }
      // Holds one point back, and drops it when the line passes it by unseen.
      if (heldSide >= 0) {
        const unseen =
          (lastSide & heldSide & side) !== 0 ||
          Math.abs(heldX - lastX) + Math.abs(heldY - lastY) < NEAR;
        if (!unseen) {
          path.lineTo(heldX, heldY);
          [lastX, lastY, lastSide] = [heldX, heldY, heldSide];
        }
      }
      [heldX, heldY, heldSide] = [x, y, side];
    }
    if (heldSide >= 0) path.lineTo(heldX, heldY);
  }

  /** Fills areas. Outlines that go behind the globe follow its edge instead. */
  fill(context: CanvasRenderingContext2D, shapes: Shape[]) {
    context.beginPath();
    const around: Shape[] = [];
    for (const shape of shapes) {
      if (!this.inView(shape)) continue;
      // Following the edge fills the wrong side of an area that covers the point right behind the
      // globe. That takes a big one, so only those are checked.
      if (shape.reach > 0.5 && contains(shape.ring, this.behind.lng, this.behind.lat)) {
        around.push(shape);
      } else this.ring(context, shape.points);
    }
    context.fill('evenodd');
    for (const shape of around) {
      context.beginPath();
      if (!this.ring(context, shape.points)) continue;
      context.moveTo(this.view.x + this.view.radius, this.view.y);
      context.arc(this.view.x, this.view.y, this.view.radius, 0, Math.PI * 2);
      context.fill('evenodd');
    }
  }

  /** Returns false when all of it is behind the globe. */
  private ring(path: CanvasPath, points: Float32Array): boolean {
    const { right, up, out, view, width, height } = this;
    let anyInFront = false;
    for (let i = 0; i < points.length && !anyInFront; i += 3) {
      anyInFront = points[i] * out[0] + points[i + 1] * out[1] + points[i + 2] * out[2] > 0;
    }
    if (!anyInFront) return false;

    let first = true;
    let [lastX, lastY, lastSide] = [0, 0, 0];
    let [heldX, heldY, heldSide] = [0, 0, -1];
    const add = (x: number, y: number) => {
      const side = (x < -20 ? 1 : x > width + 20 ? 2 : 0) | (y < -20 ? 4 : y > height + 20 ? 8 : 0);
      if (first) {
        path.moveTo(x, y);
        first = false;
        [lastX, lastY, lastSide] = [x, y, side];
        return;
      }
      if (heldSide >= 0) {
        const unseen =
          (lastSide & heldSide & side) !== 0 ||
          Math.abs(heldX - lastX) + Math.abs(heldY - lastY) < NEAR;
        if (!unseen) {
          path.lineTo(heldX, heldY);
          [lastX, lastY, lastSide] = [heldX, heldY, heldSide];
        }
      }
      [heldX, heldY, heldSide] = [x, y, side];
    };

    let [edgeX, edgeY] = [0, 0];
    let onEdge = false;
    for (let i = 0; i < points.length; i += 3) {
      const [px, py, pz] = [points[i], points[i + 1], points[i + 2]];
      let across = px * right[0] + py * right[1];
      let above = px * up[0] + py * up[1] + pz * up[2];
      const front = px * out[0] + py * out[1] + pz * out[2] > 0;
      if (!front) {
        const size = Math.hypot(across, above) || 1;
        across /= size;
        above /= size;
        if (onEdge && across * edgeX + above * edgeY < Math.cos(EDGE_STEP)) {
          const from = Math.atan2(edgeY, edgeX);
          let turn = Math.atan2(above, across) - from;
          if (turn > Math.PI) turn -= 2 * Math.PI;
          if (turn < -Math.PI) turn += 2 * Math.PI;
          const steps = Math.ceil(Math.abs(turn) / EDGE_STEP);
          for (let step = 1; step < steps; step += 1) {
            const angle = from + (turn * step) / steps;
            add(view.x + Math.cos(angle) * view.radius, view.y - Math.sin(angle) * view.radius);
          }
        }
        [edgeX, edgeY] = [across, above];
      }
      onEdge = !front;
      add(view.x + across * view.radius, view.y - above * view.radius);
    }
    if (heldSide >= 0) path.lineTo(heldX, heldY);
    path.closePath();
    return true;
  }
}

/** The lines of longitude and latitude, every 15 degrees. */
export function gridShapes(): Shape[] {
  const shapes: Shape[] = [];
  for (let lng = -180; lng < 180; lng += 15) {
    shapes.push(toShape(Array.from({ length: 33 }, (_, i) => [lng, -80 + i * 5]), false));
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    shapes.push(toShape(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]), false));
  }
  return shapes;
}
