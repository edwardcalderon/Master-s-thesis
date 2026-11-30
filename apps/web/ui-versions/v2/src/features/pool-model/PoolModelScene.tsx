import type { PointerEventHandler } from "react";
import type { Camera, PoolModelState } from "./types";
import { averageDepth, containerEdges, containerFaces, liquidFaces, liquidLevel, pointsAttribute, project } from "./geometry";

type Props = {
  camera: Camera;
  state: PoolModelState;
  description: string;
  onPointerDown: PointerEventHandler<SVGSVGElement>;
  onPointerMove: PointerEventHandler<SVGSVGElement>;
  onPointerUp: PointerEventHandler<SVGSVGElement>;
};

export default function PoolModelScene({ camera, state, description, onPointerDown, onPointerMove, onPointerUp }: Props) {
  const orderedFaces = [...containerFaces, ...liquidFaces].sort((a, b) => averageDepth(a.points, camera) - averageDepth(b.points, camera));
  const xToken = project({ x: -0.38, y: 0.12, z: 0.02 }, camera);
  const yToken = project({ x: 0.38, y: 0.12, z: 0.02 }, camera);
  const poolPrice = state.reserveY / state.reserveX;

  return <svg
    className="pool-model-svg"
    viewBox="0 0 640 430"
    role="img"
    aria-label={description}
    data-reserve-x={state.reserveX}
    data-reserve-y={state.reserveY}
    data-reference-price={state.referencePrice}
    data-pool-price={poolPrice}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={onPointerUp}
    onPointerCancel={onPointerUp}
  >
    <ellipse cx="320" cy="352" rx="167" ry="34" fill="var(--ink)" opacity=".055" />
    {orderedFaces.map((face, index) => <polygon
      key={index}
      points={pointsAttribute(face.points, camera)}
      fill={face.fill}
      fillOpacity={face.opacity}
      stroke="var(--line-strong)"
      strokeOpacity=".5"
      strokeWidth="1.1"
      vectorEffect="non-scaling-stroke"
    />)}
    <path d={`M${xToken.x} ${xToken.y}m-15 0a15 7 0 1 0 30 0a15 7 0 1 0-30 0`} fill="var(--panel)" stroke="var(--accent)" strokeWidth="2" />
    <circle cx={xToken.x} cy={xToken.y - 3} r="10" fill="var(--accent)" />
    <text x={xToken.x} y={xToken.y + 25} className="pool-token-label" textAnchor="middle">X</text>
    <path d={`M${yToken.x} ${yToken.y}m-15 0a15 7 0 1 0 30 0a15 7 0 1 0-30 0`} fill="var(--panel)" stroke="var(--line-strong)" strokeWidth="2" />
    <circle cx={yToken.x} cy={yToken.y - 3} r="10" fill="var(--panel)" stroke="var(--ink)" strokeOpacity=".46" />
    <text x={yToken.x} y={yToken.y + 25} className="pool-token-label" textAnchor="middle">Y</text>
    {containerEdges.map(([start, end], index) => {
      const a = project(start, camera);
      const b = project(end, camera);
      return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--ink)" strokeOpacity=".32" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />;
    })}
    <path
      d={`M${project({ x: -0.96, y: liquidLevel, z: 0.59 }, camera).x} ${project({ x: -0.96, y: liquidLevel, z: 0.59 }, camera).y} L${project({ x: 0.96, y: liquidLevel, z: 0.59 }, camera).x} ${project({ x: 0.96, y: liquidLevel, z: 0.59 }, camera).y}`}
      stroke="var(--accent)"
      strokeOpacity=".78"
      strokeWidth="1.5"
      strokeDasharray="3 5"
      vectorEffect="non-scaling-stroke"
    />
  </svg>;
}
