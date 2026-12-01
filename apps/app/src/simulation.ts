export type OrderMode = "fixed-size" | "reserve-scaled";
export type LiquidityMode = "standard" | "shallow";

export type ScenarioResult = {
  paths: number;
  ticksPerPath: number;
  seed: number;
  orderMode: OrderMode;
  liquidityMode: LiquidityMode;
  elapsedMs: number;
  recoveryRate: number;
  reexitRate: number | null;
  recoveredPaths: number;
  reexitedPaths: number;
  meanRecoveryTick: number | null;
  computeLocation: "device" | "server";
};

export type BaselineComparison = {
  holdoutCount: number;
  persistenceMaeBps: number;
  ar1MaeBps: number;
  ar1Coefficient: number;
};

const PATHS = 5_000;
const TICKS = 80;
const BAND = 0.003;
const BAND_NUMERIC_TOLERANCE = 1e-12;

function isInsideBand(error: number): boolean {
  return Math.abs(error) <= BAND + BAND_NUMERIC_TOLERANCE;
}
const CAPACITY_FRACTION = 0.03;

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random: () => number): number {
  const first = Math.max(random(), Number.EPSILON);
  const second = random();
  return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
}

export function runScenario(
  orderMode: OrderMode,
  liquidityMode: LiquidityMode,
  seed: number
): ScenarioResult {
  const startedAt = performance.now();
  const random = mulberry32(seed);
  const maxArbCorrection = 2 * Math.log(1 + CAPACITY_FRACTION);
  const orderScale = liquidityMode === "shallow" ? 2 : 1;
  let recoveredPaths = 0;
  let reexitedPaths = 0;
  let totalRecoveryTick = 0;

  for (let path = 0; path < PATHS; path += 1) {
    let error = (random() < 0.5 ? -1 : 1) * (0.025 + random() * 0.035);
    let consecutiveInBand = 0;
    let recoveryTick = -1;
    let reexited = false;

    for (let tick = 0; tick < TICKS; tick += 1) {
      const cexMove = gaussian(random) * 0.0012;
      const orderNoise = gaussian(random) * 0.0012 * (orderMode === "fixed-size" ? orderScale : 1);
      error += orderNoise - cexMove;

      if (error < -BAND && random() < 0.025) {
        error -= 0.004 * orderScale;
      }

      const excess = Math.max(0, Math.abs(error) - BAND);
      const correction = Math.min(excess, maxArbCorrection);
      error -= Math.sign(error) * correction;

      if (recoveryTick >= 0 && !isInsideBand(error)) reexited = true;
      if (isInsideBand(error)) {
        consecutiveInBand += 1;
        if (consecutiveInBand === 2 && recoveryTick < 0) recoveryTick = tick;
      } else {
        consecutiveInBand = 0;
      }
    }

    if (recoveryTick >= 0) {
      recoveredPaths += 1;
      totalRecoveryTick += recoveryTick;
      if (reexited) reexitedPaths += 1;
    }
  }

  return {
    paths: PATHS,
    ticksPerPath: TICKS,
    seed,
    orderMode,
    liquidityMode,
    elapsedMs: performance.now() - startedAt,
    recoveryRate: recoveredPaths / PATHS,
    reexitRate: recoveredPaths > 0 ? reexitedPaths / recoveredPaths : null,
    recoveredPaths,
    reexitedPaths,
    meanRecoveryTick: recoveredPaths > 0 ? totalRecoveryTick / recoveredPaths : null,
    computeLocation: "device"
  };
}

export function getCapacityRatio(
  dexPrice: number,
  cexPrice: number,
  poolLiquidityUsd: number,
  capacityFraction = CAPACITY_FRACTION,
  feeRate = 0.003
): number | null {
  if (dexPrice <= 0 || cexPrice <= 0 || poolLiquidityUsd <= 0) return null;
  const priceRatio = Math.max(dexPrice / cexPrice, cexPrice / dexPrice);
  if (Math.abs(Math.log(priceRatio)) < 1e-12) return Number.POSITIVE_INFINITY;

  const effectiveInputFraction = 1 - feeRate;
  const discriminant = (1 + effectiveInputFraction) ** 2
    + 4 * effectiveInputFraction * (priceRatio - 1);
  const requiredReserveFraction = (-(1 + effectiveInputFraction) + Math.sqrt(discriminant))
    / (2 * effectiveInputFraction);
  if (!Number.isFinite(requiredReserveFraction) || requiredReserveFraction <= 0) return null;
  return capacityFraction / requiredReserveFraction;
}

export function compareOneStepBaselines(errors: number[]): BaselineComparison | null {
  if (errors.length < 30) return null;

  const trainingEnd = Math.floor(errors.length * 0.8);
  const holdoutCount = errors.length - trainingEnd;
  if (trainingEnd < 10 || holdoutCount < 5) return null;

  const pairs = Array.from({ length: trainingEnd - 1 }, (_, index) => ({
    previous: errors[index],
    next: errors[index + 1]
  }));
  const meanPrevious = pairs.reduce((sum, pair) => sum + pair.previous, 0) / pairs.length;
  const meanNext = pairs.reduce((sum, pair) => sum + pair.next, 0) / pairs.length;
  const covariance = pairs.reduce((sum, pair) => sum + (pair.previous - meanPrevious) * (pair.next - meanNext), 0);
  const variance = pairs.reduce((sum, pair) => sum + (pair.previous - meanPrevious) ** 2, 0);
  const ar1Coefficient = variance > Number.EPSILON ? covariance / variance : 0;
  const intercept = meanNext - ar1Coefficient * meanPrevious;
  let persistenceAbsoluteError = 0;
  let ar1AbsoluteError = 0;

  for (let index = trainingEnd; index < errors.length; index += 1) {
    const previousError = errors[index - 1];
    persistenceAbsoluteError += Math.abs(errors[index] - previousError);
    ar1AbsoluteError += Math.abs(errors[index] - (intercept + ar1Coefficient * previousError));
  }

  return {
    holdoutCount,
    persistenceMaeBps: (persistenceAbsoluteError / holdoutCount) * 10_000,
    ar1MaeBps: (ar1AbsoluteError / holdoutCount) * 10_000,
    ar1Coefficient
  };
}

export const scenarioConstants = {
  band: BAND,
  capacityFraction: CAPACITY_FRACTION,
  paths: PATHS,
  ticks: TICKS
};
