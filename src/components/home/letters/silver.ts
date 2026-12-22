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
  [[-9, 5, -1], [0.2, 5, 3], 2.6],
  [[9, 5, -1], [0.2, 5, 3], 2.6],
  // Behind the camera, and beside it for the letters that are turned. The fronts of the letters
  // reflect these, so they set how bright the word is. The upper half is brighter, like a sky.
  [[0, 4, 12], [25, 8, 0.2], 1.15],
  [[0, -5, 12], [25, 10, 0.2], 0.76],
  [[-12.4, 4, 6], [0.2, 8, 12], 1.15],
  [[-12.4, -5, 6], [0.2, 10, 12], 0.76],
  [[12.4, 4, 6], [0.2, 8, 12], 1.15],
  [[12.4, -5, 6], [0.2, 10, 12], 0.76],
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
