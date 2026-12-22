import {
  BackSide,
  BoxGeometry,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from 'three';

/** Position, size and brightness of the soft lamps that the silver reflects. */
const LAMPS: Array<[position: [number, number, number], size: [number, number, number], light: number]> = [
  [[0, 9, 2], [14, 0.2, 5], 6],
  [[-9, 3, 4], [0.2, 7, 4], 3.4],
  [[9, 2, 2], [0.2, 6, 2], 2.4],
  // Behind the camera. The fronts of the letters reflect it, so it sets how bright they are.
  [[0, 2, 12], [24, 7, 0.2], 0.95],
  [[0, -5, 12], [24, 7, 0.2], 0.68],
  [[0, 6, -10], [16, 2, 0.2], 1.6],
];

/** A small made-up room of lamps. Metal looks black without something to reflect. */
export function makeReflections(renderer: WebGLRenderer): { texture: Texture; dispose: () => void } {
  const room = new Scene();
  const box = new BoxGeometry(1, 1, 1);
  const materials: MeshBasicMaterial[] = [];
  const add = (brightness: number, side?: typeof BackSide) => {
    const material = new MeshBasicMaterial({ side });
    material.color.setScalar(brightness);
    materials.push(material);
    const mesh = new Mesh(box, material);
    room.add(mesh);
    return mesh;
  };
  add(0.14, BackSide).scale.setScalar(26);
  for (const [position, size, light] of LAMPS) {
    const lamp = add(light);
    lamp.position.set(...position);
    lamp.scale.set(...size);
  }
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  box.dispose();
  for (const material of materials) material.dispose();
  return { texture: target.texture, dispose: () => target.dispose() };
}
