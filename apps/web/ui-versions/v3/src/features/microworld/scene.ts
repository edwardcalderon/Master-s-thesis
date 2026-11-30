import { PRICE_BAND_LOG } from "./simulation";
import type { Camera, SceneTarget, WorldEvent, WorldSettings, WorldState } from "./types";

export type ScenePalette = {
  canvas: string;
  panel: string;
  ink: string;
  muted: string;
  line: string;
  lineStrong: string;
  accent: string;
  accentSoft: string;
  yAsset: string;
  warning: string;
};

export type SceneLabels = {
  noise: string;
  trend: string;
  liquidity: string;
  arbitrage: string;
};

type Projected = { x: number; y: number; depth: number; scale: number };
type Vertex = [number, number, number];
type Face = { points: Projected[]; depth: number; fill: string; stroke?: string; strokeWidth?: number };

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const vectorLength = (v: Vertex) => Math.hypot(v[0], v[1], v[2]) || 1;
const normalize = (v: Vertex): Vertex => {
  const length = vectorLength(v);
  return [v[0] / length, v[1] / length, v[2] / length];
};

function colorWithLight(hex: string, factor: number, alpha = 1) {
  const safeHex = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#455f4c";
  const value = Number.parseInt(safeHex.slice(1), 16);
  const channels = [value >> 16 & 255, value >> 8 & 255, value & 255]
    .map((channel) => clamp(Math.round(channel * factor), 0, 255));
  return alpha >= 1
    ? `rgb(${channels.join(",")})`
    : `rgba(${channels.join(",")},${clamp(alpha, 0, 1)})`;
}

function colorWithAlpha(hex: string, alpha: number) {
  const safeHex = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#455f4c";
  const value = Number.parseInt(safeHex.slice(1), 16);
  return `rgba(${value >> 16 & 255},${value >> 8 & 255},${value & 255},${clamp(alpha, 0, 1)})`;
}

function makeProjection(width: number, height: number, camera: Camera) {
  const cosYaw = Math.cos(camera.yaw);
  const sinYaw = Math.sin(camera.yaw);
  const cosPitch = Math.cos(camera.pitch);
  const sinPitch = Math.sin(camera.pitch);
  const focal = Math.min(width * (width < 560 ? 1.05 : 0.92), height * 1.5);
  const centerX = width / 2;
  const centerY = height * 0.6;
  return (x: number, y: number, z: number): Projected => {
    const rotatedX = x * cosYaw - z * sinYaw;
    const rotatedZ = x * sinYaw + z * cosYaw;
    const heightFromCamera = y - 1.5;
    const rotatedY = heightFromCamera * cosPitch + rotatedZ * sinPitch;
    const depth = rotatedZ * cosPitch - heightFromCamera * sinPitch + camera.distance;
    const scale = focal / Math.max(1, depth);
    return { x: centerX + rotatedX * scale, y: centerY - rotatedY * scale, depth, scale };
  };
}

function tracePolygon(ctx: CanvasRenderingContext2D, points: Projected[]) {
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
}

function ellipsePoints(project: ReturnType<typeof makeProjection>, x: number, y: number, z: number, radius: number, count = 48) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index / count * Math.PI * 2;
    return project(x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius);
  });
}

function addFace(
  faces: Face[],
  project: ReturnType<typeof makeProjection>,
  camera: Camera,
  points3d: Vertex[],
  normal: Vertex,
  fill: string,
  alpha = 1,
  cull = true,
  stroke?: string
) {
  const center: Vertex = [0, 1, 2].map((axis) => points3d.reduce((sum, point) => sum + point[axis], 0) / points3d.length) as Vertex;
  const cameraY = 1.5 + camera.distance * Math.sin(camera.pitch);
  const cameraX = -camera.distance * Math.cos(camera.pitch) * Math.sin(camera.yaw);
  const cameraZ = -camera.distance * Math.cos(camera.pitch) * Math.cos(camera.yaw);
  const towardCamera: Vertex = [cameraX - center[0], cameraY - center[1], cameraZ - center[2]];
  if (cull && normal[0] * towardCamera[0] + normal[1] * towardCamera[1] + normal[2] * towardCamera[2] <= 0) return;
  const points = points3d.map((point) => project(point[0], point[1], point[2]));
  const light = normalize([0.42, 0.82, -0.38]);
  const unitNormal = normalize(normal);
  const brightness = 0.52 + 0.57 * Math.max(0, unitNormal[0] * light[0] + unitNormal[1] * light[1] + unitNormal[2] * light[2]);
  const depths = points.map((point) => point.depth);
  faces.push({
    points,
    depth: depths.reduce((sum, value) => sum + value, 0) / depths.length,
    fill: colorWithLight(fill, brightness, alpha),
    stroke
  });
}

function addCylinder(
  faces: Face[],
  project: ReturnType<typeof makeProjection>,
  camera: Camera,
  x: number,
  z: number,
  bottom: number,
  height: number,
  radius: number,
  fill: string,
  options: { topRadius?: number; alpha?: number; segments?: number; cap?: boolean; cull?: boolean } = {}
) {
  const segments = options.segments ?? 30;
  const topRadius = options.topRadius ?? radius;
  const alpha = options.alpha ?? 1;
  for (let index = 0; index < segments; index += 1) {
    const a0 = index / segments * Math.PI * 2;
    const a1 = (index + 1) / segments * Math.PI * 2;
    const middle = (a0 + a1) / 2;
    const vertices: Vertex[] = [
      [x + Math.cos(a0) * radius, bottom, z + Math.sin(a0) * radius],
      [x + Math.cos(a1) * radius, bottom, z + Math.sin(a1) * radius],
      [x + Math.cos(a1) * topRadius, bottom + height, z + Math.sin(a1) * topRadius],
      [x + Math.cos(a0) * topRadius, bottom + height, z + Math.sin(a0) * topRadius]
    ];
    const slope = (radius - topRadius) / Math.max(height, 0.01);
    const normal = normalize([Math.cos(middle), slope, Math.sin(middle)]);
    addFace(faces, project, camera, vertices, normal, fill, alpha, options.cull ?? true);
  }
  if (options.cap !== false && topRadius > 0.001) {
    const top: Vertex[] = Array.from({ length: segments }, (_, index) => {
      const angle = index / segments * Math.PI * 2;
      return [x + Math.cos(angle) * topRadius, bottom + height, z + Math.sin(angle) * topRadius];
    });
    addFace(faces, project, camera, top, [0, 1, 0], fill, alpha, false);
  }
}

function addOctahedron(faces: Face[], project: ReturnType<typeof makeProjection>, camera: Camera, center: Vertex, size: number, fill: string) {
  const vertices: Vertex[] = [
    [center[0] + size, center[1], center[2]], [center[0] - size, center[1], center[2]],
    [center[0], center[1] + size * 1.2, center[2]], [center[0], center[1] - size * 1.2, center[2]],
    [center[0], center[1], center[2] + size], [center[0], center[1], center[2] - size]
  ];
  const triangles = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]];
  for (const indices of triangles) {
    const points = indices.map((index) => vertices[index]);
    const normal: Vertex = [
      points.reduce((sum, point) => sum + point[0] - center[0], 0) / 3,
      points.reduce((sum, point) => sum + point[1] - center[1], 0) / 3,
      points.reduce((sum, point) => sum + point[2] - center[2], 0) / 3
    ];
    addFace(faces, project, camera, points, normal, fill, 1, false);
  }
}

function drawPath(ctx: CanvasRenderingContext2D, points: Projected[], stroke: string, width: number, dash: number[] = []) {
  if (points.length < 2) return;
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWorldLabel(ctx: CanvasRenderingContext2D, point: Projected, text: string, color: string, scale = 1) {
  ctx.save();
  ctx.font = `600 ${clamp(10 * scale, 8, 11)}px "IBM Plex Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,253,248,.88)";
  ctx.strokeText(text, point.x, point.y);
  ctx.fillStyle = color;
  ctx.fillText(text, point.x, point.y);
  ctx.restore();
}

function drawShadow(ctx: CanvasRenderingContext2D, project: ReturnType<typeof makeProjection>, x: number, z: number, radius: number) {
  const point = project(x, 0, z);
  ctx.save();
  ctx.translate(point.x, point.y + 2);
  ctx.scale(1, 0.28);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * point.scale);
  gradient.addColorStop(0, "rgba(32,35,31,.23)");
  gradient.addColorStop(1, "rgba(32,35,31,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius * point.scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOrb(ctx: CanvasRenderingContext2D, point: Projected, color: string, time: number, warning: boolean) {
  const radius = Math.max(5, 0.28 * point.scale);
  if (warning) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius * (1.5 + 0.1 * Math.sin(time / 140)), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(154,84,36,.13)";
    ctx.fill();
  }
  const gradient = ctx.createRadialGradient(point.x - radius * 0.4, point.y - radius * 0.45, radius * 0.08, point.x, point.y, radius);
  gradient.addColorStop(0, "#fffdf8");
  gradient.addColorStop(0.28, colorWithLight(color, 1.35));
  gradient.addColorStop(1, colorWithLight(color, 0.72));
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
}

export function drawMicroWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  world: WorldState,
  settings: WorldSettings,
  camera: Camera,
  palette: ScenePalette,
  labels: SceneLabels,
  time: number,
  reducedMotion: boolean
): SceneTarget[] {
  const project = makeProjection(width, height, camera);
  const faces: Face[] = [];
  const targets: SceneTarget[] = [];
  const worldPrice = world.reserveY / world.reserveX;
  const logReference = Math.log(world.cexPrice);
  const logPool = Math.log(worldPrice);
  const referenceHeight = clamp(2.7 + logReference * 3.3, 0.75, 4.8);
  const poolHeight = clamp(2.7 + (logPool - logReference) * 8.5, 0.65, 4.95);
  const tankXHeight = clamp(2.75 * world.reserveX / world.initialReserveX, 0.12, 2.75);
  const tankYHeight = clamp(2.75 * world.reserveY / world.initialReserveX, 0.12, 2.75);
  const isOutside = Math.abs(world.error) > PRICE_BAND_LOG;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, width, height);

  // Platform, liquid cylinders, vessel glass, agents, and reference rail.
  addCylinder(faces, project, camera, 0, 0, -0.22, 0.22, 3.8, palette.line, { segments: 56, cap: false });
  const floor = ellipsePoints(project, 0, 0, 0, 3.8, 72);
  tracePolygon(ctx, floor);
  ctx.fillStyle = palette.canvas;
  ctx.fill();
  ctx.strokeStyle = palette.lineStrong;
  ctx.lineWidth = 1;
  ctx.stroke();

  for (const radius of [1.3, 2.6]) {
    const ring = ellipsePoints(project, 0, 0.01, 0, radius, 56);
    drawPath(ctx, ring, palette.line, 1);
  }
  for (let index = 0; index < 16; index += 1) {
    const angle = index / 16 * Math.PI * 2;
    drawPath(ctx, [project(Math.cos(angle) * 1.3, 0.01, Math.sin(angle) * 1.3), project(Math.cos(angle) * 3.8, 0.01, Math.sin(angle) * 3.8)], palette.line, 0.75);
  }

  const invariantOrigin: [number, number, number] = [-1.25, 0.03, -1.55];
  const curvePoints: Projected[] = [];
  const currentX = world.reserveX / world.initialReserveX;
  const invariantRatio = world.reserveX * world.reserveY / (world.initialReserveX * world.initialReserveX);
  for (let x = 0.32; x <= 2.4; x += 0.035) {
    const y = invariantRatio / x;
    if (y < 0.3 || y > 2.4) continue;
    curvePoints.push(project(invariantOrigin[0] + x * 0.55, invariantOrigin[1], invariantOrigin[2] - y * 0.55));
  }
  drawPath(ctx, curvePoints, palette.accent, 2.4);
  const xAxis = project(invariantOrigin[0] + 2.4 * 0.55, invariantOrigin[1], invariantOrigin[2]);
  const yAxis = project(invariantOrigin[0], invariantOrigin[1], invariantOrigin[2] - 2.4 * 0.55);
  drawPath(ctx, [project(...invariantOrigin), xAxis], palette.lineStrong, 1);
  drawPath(ctx, [project(...invariantOrigin), yAxis], palette.lineStrong, 1);
  const curvePoint = project(invariantOrigin[0] + Math.min(currentX, 2.4) * 0.55, 0.04, invariantOrigin[2] - Math.min(world.reserveY / world.initialReserveX, 2.4) * 0.55);
  ctx.beginPath();
  ctx.arc(curvePoint.x, curvePoint.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = palette.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(curvePoint.x, curvePoint.y, 9 + 2 * Math.sin(time / 320), 0, Math.PI * 2);
  ctx.strokeStyle = colorWithAlpha(palette.ink, 0.32);
  ctx.lineWidth = 1;
  ctx.stroke();
  drawWorldLabel(ctx, xAxis, "x", palette.muted, width / 500);
  drawWorldLabel(ctx, yAxis, "y", palette.muted, width / 500);
  drawWorldLabel(ctx, project(xAxis.x < width / 2 ? -1.1 : 1.1, 0.06, -2.1), "x·y = k", palette.accent, width / 500);

  // Shadows keep the small agents grounded on the shared disk.
  [[-0.8, 0, 1], [0.8, 0, 1], [0, 2.4, 0.65], [-2.8, -1.6, 0.6], [2.8, -1.6, 0.6], [-2.7, 1.7, 0.6], [2.7, 1.7, 0.6]].forEach(([x, z, radius]) => drawShadow(ctx, project, x, z, radius));

  const spin = reducedMotion ? 0 : time * 0.001;
  const wobble = reducedMotion ? 0 : Math.sin(time / 360) * 0.035;
  const drawTank = (x: number, reserveHeight: number, fill: string) => {
    addCylinder(faces, project, camera, x, 0, 0, 0.14, 0.78, palette.lineStrong, { segments: 28 });
    addCylinder(faces, project, camera, x, 0, 0.14, reserveHeight, 0.55, fill, { segments: 28 });
    addCylinder(faces, project, camera, x, 0, 0.14, 2.75, 0.62, palette.accentSoft, { segments: 28, alpha: 0.19, cap: false, cull: false });
    drawPath(ctx, ellipsePoints(project, x, 2.89, 0, 0.62, 36), colorWithAlpha(palette.ink, 0.48), 1.2);
    drawPath(ctx, ellipsePoints(project, x, 0.14, 0, 0.62, 36), colorWithAlpha(palette.ink, 0.26), 1);
  };
  drawTank(-0.8, tankXHeight, palette.accent);
  drawTank(0.8, tankYHeight, palette.yAsset);
  addCylinder(faces, project, camera, 0, 2.4, 0, 0.12, 0.6, palette.lineStrong, { segments: 24 });
  addCylinder(faces, project, camera, 0, 2.4, 0.12, 5, 0.09, palette.accentSoft, { segments: 14, alpha: 0.38, cap: false, cull: false });

  const pedestal = (x: number, z: number) => addCylinder(faces, project, camera, x, z, 0, 0.32, 0.42, palette.lineStrong, { segments: 22 });
  pedestal(-2.8, -1.6);
  pedestal(2.8, -1.6);
  pedestal(-2.7, 1.7);
  pedestal(2.7, 1.7);
  addOctahedron(faces, project, camera, [-2.8, 0.92 + wobble, -1.6], 0.28, palette.muted);
  addCylinder(faces, project, camera, 2.8, -1.6, 0.32, 0.78, 0.3, world.recentEvents.includes("panic") ? palette.warning : palette.yAsset, { segments: 20, topRadius: 0 });
  const coinCount = world.withdrawn ? 5 : 2;
  for (let index = 0; index < coinCount; index += 1) {
    addCylinder(faces, project, camera, -2.7 + (index % 2 ? 0.03 : -0.02), 1.7, 0.32 + index * 0.1, 0.075, 0.27, "#a8854a", { segments: 20 });
  }
  addOctahedron(faces, project, camera, [2.7, 1.02 + wobble, 1.7], 0.3, palette.accent);

  const centerFaces = faces.splice(0);
  centerFaces.sort((left, right) => right.depth - left.depth);
  for (const face of centerFaces) {
    tracePolygon(ctx, face.points);
    ctx.fillStyle = face.fill;
    ctx.fill();
    if (face.stroke) {
      ctx.strokeStyle = face.stroke;
      ctx.lineWidth = face.strokeWidth ?? 1;
      ctx.stroke();
    }
  }

  // The product curve and reserve footprints sit on the visible floor.
  drawPath(ctx, ellipsePoints(project, 0, 0.02, 0, 3.8, 72), palette.lineStrong, 1);
  const cexRailBottom = project(0, 0.12, 2.4);
  const cexRailTop = project(0, 5.12, 2.4);
  drawPath(ctx, [cexRailBottom, cexRailTop], colorWithAlpha(palette.lineStrong, 0.82), 8);
  drawPath(ctx, [cexRailBottom, cexRailTop], colorWithAlpha(palette.ink, 0.2), 1.2);
  drawPath(ctx, ellipsePoints(project, 0, referenceHeight, 2.4, 0.62, 48), palette.ink, 5.5);
  drawPath(ctx, ellipsePoints(project, 0, referenceHeight, 2.4, 0.53, 48), colorWithAlpha(palette.accent, 0.35), 1);
  const referencePoint = project(0, referenceHeight, 2.4);
  const poolPoint = project(0, poolHeight, 2.4);
  if (isOutside) drawPath(ctx, [referencePoint, poolPoint], palette.warning, 1.4, [4, 4]);
  drawOrb(ctx, poolPoint, isOutside ? palette.warning : palette.accent, time, isOutside && !reducedMotion);

  // Moving order markers connect the four agents to the pool.
  const agentColors = {
    noise: palette.muted,
    trend: world.recentEvents.includes("panic") ? palette.warning : palette.yAsset,
    liquidity: "#a8854a",
    arbitrage: palette.accent
  };
  type AgentKey = "noise" | "trend" | "liquidity" | "arbitrage";
  const agentPositions: Record<AgentKey, Vertex> = {
    noise: [-2.8, 1.18, -1.6], trend: [2.8, 1.18, -1.6], liquidity: [-2.7, 1.24, 1.7], arbitrage: [2.7, 1.35, 1.7]
  };
  const eventPool: Vertex = [0, 1.25, 0];
  const eventKeys: Array<[AgentKey, WorldEvent]> = [["noise", "noise"], ["trend", "trend"], ["liquidity", "withdrawal"], ["arbitrage", "arbitrage"]];
  for (const [agent, event] of eventKeys) {
    if (!world.recentEvents.includes(event)) continue;
    const source = agentPositions[agent];
    const activePoint = project(...source);
    const poolTarget = project(...eventPool);
    drawPath(ctx, [activePoint, poolTarget], colorWithAlpha(agentColors[agent], 0.55), 1.4, [3, 5]);
    const pulse = reducedMotion ? 0 : 0.5 + 0.5 * Math.sin(time / 100);
    ctx.beginPath();
    ctx.arc((activePoint.x + poolTarget.x) / 2, (activePoint.y + poolTarget.y) / 2, 2.2 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = agentColors[agent];
    ctx.fill();
  }

  const reserveXPoint = project(-0.8, 3.15, 0);
  const reserveYPoint = project(0.8, 3.15, 0);
  drawWorldLabel(ctx, reserveXPoint, `X ${Math.round(world.reserveX).toLocaleString("en-US").replace(/,/g, " ")}`, palette.accent, width / 500);
  drawWorldLabel(ctx, reserveYPoint, `Y ${Math.round(world.reserveY).toLocaleString("en-US").replace(/,/g, " ")}`, palette.yAsset, width / 500);
  if (width >= 560) {
    drawWorldLabel(ctx, project(-2.8, 1.58, -1.6), labels.noise, palette.ink, width / 500);
    drawWorldLabel(ctx, project(2.8, 1.58, -1.6), labels.trend, palette.ink, width / 500);
    drawWorldLabel(ctx, project(-2.7, 1.58, 1.7), labels.liquidity, palette.ink, width / 500);
    drawWorldLabel(ctx, project(2.7, 1.68, 1.7), labels.arbitrage, palette.ink, width / 500);
  }

  const target = (id: SceneTarget["id"], point: Projected, radius: number) => targets.push({ id, x: point.x, y: point.y, radius });
  target("reserve-x", reserveXPoint, 40);
  target("reserve-y", reserveYPoint, 40);
  target("invariant", curvePoint, 26);
  target("cex", referencePoint, 34);
  target("pool", poolPoint, 30);
  target("noise", project(...agentPositions.noise), 34);
  target("trend", project(...agentPositions.trend), 34);
  target("liquidity", project(...agentPositions.liquidity), 34);
  target("arbitrage", project(...agentPositions.arbitrage), 34);

  // Quiet axes marker above the reserve curve, in the same typographic voice as the HUD.
  ctx.save();
  ctx.font = '500 9px "IBM Plex Mono", monospace';
  ctx.fillStyle = palette.muted;
  ctx.textAlign = "right";
  ctx.fillText(`c ${settings.capacity.toFixed(3)} · κ ${settings.depth.toFixed(1)}`, width - 12, height - 12);
  ctx.restore();
  return targets;
}
