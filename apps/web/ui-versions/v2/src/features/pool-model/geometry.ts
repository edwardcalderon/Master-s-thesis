import type { Camera } from "./types";

export type Point3 = { x: number; y: number; z: number };

const box = {
  lbf: { x: -1, y: -0.92, z: 0.66 },
  rbf: { x: 1, y: -0.92, z: 0.66 },
  rtf: { x: 1, y: 0.92, z: 0.66 },
  ltf: { x: -1, y: 0.92, z: 0.66 },
  lbb: { x: -1, y: -0.92, z: -0.66 },
  rbb: { x: 1, y: -0.92, z: -0.66 },
  rtb: { x: 1, y: 0.92, z: -0.66 },
  ltb: { x: -1, y: 0.92, z: -0.66 }
} satisfies Record<string, Point3>;

export const containerFaces: Array<{ points: Point3[]; fill: string; opacity: number }> = [
  { points: [box.lbb, box.rbb, box.rtb, box.ltb], fill: "var(--panel)", opacity: 0.42 },
  { points: [box.lbb, box.lbf, box.ltf, box.ltb], fill: "var(--accent-soft)", opacity: 0.64 },
  { points: [box.rbb, box.rbf, box.rtf, box.rtb], fill: "var(--panel)", opacity: 0.44 },
  { points: [box.lbb, box.rbb, box.rbf, box.lbf], fill: "var(--line)", opacity: 0.48 },
  { points: [box.ltf, box.rtf, box.rtb, box.ltb], fill: "var(--accent-soft)", opacity: 0.2 }
];

export const liquidLevel = -0.16;
const liquidBottom = -0.82;
const liquidLeft = -0.82;
const liquidRight = 0.82;
const liquidFront = 0.5;
const liquidBack = -0.5;

export const liquidFaces: Array<{ points: Point3[]; fill: string; opacity: number }> = [
  { points: [{ x: liquidLeft, y: liquidBottom, z: liquidBack }, { x: liquidRight, y: liquidBottom, z: liquidBack }, { x: liquidRight, y: liquidLevel, z: liquidBack }, { x: liquidLeft, y: liquidLevel, z: liquidBack }], fill: "var(--accent)", opacity: 0.42 },
  { points: [{ x: liquidLeft, y: liquidBottom, z: liquidBack }, { x: liquidLeft, y: liquidBottom, z: liquidFront }, { x: liquidLeft, y: liquidLevel, z: liquidFront }, { x: liquidLeft, y: liquidLevel, z: liquidBack }], fill: "var(--accent)", opacity: 0.52 },
  { points: [{ x: liquidRight, y: liquidBottom, z: liquidBack }, { x: liquidRight, y: liquidBottom, z: liquidFront }, { x: liquidRight, y: liquidLevel, z: liquidFront }, { x: liquidRight, y: liquidLevel, z: liquidBack }], fill: "var(--accent)", opacity: 0.68 },
  { points: [{ x: liquidLeft, y: liquidBottom, z: liquidFront }, { x: liquidRight, y: liquidBottom, z: liquidFront }, { x: liquidRight, y: liquidLevel, z: liquidFront }, { x: liquidLeft, y: liquidLevel, z: liquidFront }], fill: "var(--accent)", opacity: 0.34 },
  { points: [{ x: liquidLeft, y: liquidLevel, z: liquidBack }, { x: liquidRight, y: liquidLevel, z: liquidBack }, { x: liquidRight, y: liquidLevel, z: liquidFront }, { x: liquidLeft, y: liquidLevel, z: liquidFront }], fill: "var(--accent)", opacity: 0.78 }
];

export const containerEdges: Array<[Point3, Point3]> = [
  [box.lbf, box.rbf], [box.rbf, box.rtf], [box.rtf, box.ltf], [box.ltf, box.lbf],
  [box.lbb, box.rbb], [box.rbb, box.rtb], [box.rtb, box.ltb], [box.ltb, box.lbb],
  [box.lbf, box.lbb], [box.rbf, box.rbb], [box.rtf, box.rtb], [box.ltf, box.ltb]
];

export function project(point: Point3, camera: Camera) {
  const cosYaw = Math.cos(camera.yaw);
  const sinYaw = Math.sin(camera.yaw);
  const cosPitch = Math.cos(camera.pitch);
  const sinPitch = Math.sin(camera.pitch);
  const x = point.x * cosYaw - point.z * sinYaw;
  const depthYaw = point.x * sinYaw + point.z * cosYaw;
  const y = point.y * cosPitch - depthYaw * sinPitch;
  const depth = point.y * sinPitch + depthYaw * cosPitch;
  const perspective = 4.2 / (4.2 - depth);
  const scale = 120 * perspective;
  return { x: 320 + x * scale, y: 213 - y * scale, depth };
}

export function pointsAttribute(points: Point3[], camera: Camera) {
  return points.map((point) => {
    const projected = project(point, camera);
    return `${projected.x.toFixed(1)},${projected.y.toFixed(1)}`;
  }).join(" ");
}

export function averageDepth(points: Point3[], camera: Camera) {
  return points.reduce((sum, point) => sum + project(point, camera).depth, 0) / points.length;
}
