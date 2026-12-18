export type Capacity = 0 | 0.005 | 0.03 | 0.1;
export type DepthFactor = 0.5 | 1 | 2;
export type WorldEvent = "waiting" | "shock" | "noise" | "trend" | "panic" | "withdrawal" | "redeposit" | "arbitrage" | "return";
export type PropositionState = "idle" | "shock" | "guaranteed" | "no-guarantee" | "forced-exit";

export type WorldSettings = {
  capacity: Capacity;
  depth: DepthFactor;
  withdrawal: boolean;
  panic: boolean;
  fixedCap: boolean;
};

export type HistoryPoint = { tick: number; error: number; outsideBand: boolean };

export type WorldState = {
  initialReserveX: number;
  reserveX: number;
  reserveY: number;
  cexPrice: number;
  tick: number;
  error: number;
  previousPoolPrice: number;
  panicUsed: boolean;
  withdrawn: boolean;
  withdrawalTick: number;
  inBandRun: number;
  recovered: boolean;
  wasInBand: boolean;
  departures: number;
  ratio: number;
  delta: number;
  correctionLimit: number;
  propositionState: PropositionState;
  lastEvent: WorldEvent;
  lastShockLogReturn: number;
  shockTick: number;
  nextShockTick: number;
  forceShock: boolean;
  forcedShockLogReturn: number | null;
  randomState: number;
  history: HistoryPoint[];
  recentEvents: WorldEvent[];
};

export type Camera = { yaw: number; pitch: number; distance: number };

export type SceneTargetId = "reserve-x" | "reserve-y" | "invariant" | "cex" | "pool" | "noise" | "trend" | "liquidity" | "arbitrage";

export type SceneTarget = {
  id: SceneTargetId;
  x: number;
  y: number;
  radius: number;
};
