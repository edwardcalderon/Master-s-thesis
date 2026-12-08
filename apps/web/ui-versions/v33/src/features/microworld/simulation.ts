import type { Capacity, DepthFactor, HistoryPoint, PropositionState, WorldEvent, WorldSettings, WorldState } from "./types";

export const PRICE_BAND_LOG = 0.003;
export const DISPLAY_ONLY_MODEL_VERSION = "display-demo-1";

const INITIAL_RESERVE = 10_000;
const PANIC_THRESHOLD = -0.015;
const WITHDRAWAL_THRESHOLD = 0.02;
const MAX_HISTORY = 96;
const DEFAULT_RANDOM_STATE = 0x6d2b79f5;

export const DEFAULT_WORLD_SETTINGS: Readonly<WorldSettings> = Object.freeze({
  capacity: 0.03,
  depth: 0.5,
  withdrawal: true,
  panic: true,
  fixedCap: false
});

export function createWorld(depth: DepthFactor = DEFAULT_WORLD_SETTINGS.depth): WorldState {
  const initialReserveX = INITIAL_RESERVE * depth;
  return {
    initialReserveX,
    reserveX: initialReserveX,
    reserveY: initialReserveX,
    cexPrice: 1,
    tick: 0,
    error: 0,
    previousPoolPrice: 1,
    panicUsed: false,
    withdrawn: false,
    withdrawalTick: 0,
    inBandRun: 0,
    recovered: false,
    wasInBand: true,
    departures: 0,
    ratio: 0,
    delta: 0,
    correctionLimit: 0,
    propositionState: "idle",
    lastEvent: "waiting",
    lastShockLogReturn: 0,
    shockTick: -1,
    nextShockTick: 4,
    forceShock: false,
    forcedShockLogReturn: null,
    randomState: DEFAULT_RANDOM_STATE,
    history: [{ tick: 0, error: 0, outsideBand: false }],
    recentEvents: []
  };
}

function nextRandom(state: number): [number, number] {
  let value = state >>> 0;
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  const next = value >>> 0;
  return [next / 0x1_0000_0000, next];
}

function poolPrice(reserveX: number, reserveY: number) {
  return reserveY / reserveX;
}

function logError(reserveX: number, reserveY: number, referencePrice: number) {
  return Math.log(poolPrice(reserveX, reserveY) / referencePrice);
}

function sellX(reserveX: number, reserveY: number, amountX: number): [number, number] {
  const invariant = reserveX * reserveY;
  const nextX = reserveX + amountX;
  return [nextX, invariant / nextX];
}

function buyX(reserveX: number, reserveY: number, amountY: number): [number, number] {
  const invariant = reserveX * reserveY;
  const nextY = reserveY + amountY;
  return [invariant / nextY, nextY];
}

function eventForStatus(
  wasShocked: boolean,
  shockTick: number,
  ratio: number,
  correctionLimit: number
): PropositionState {
  if (wasShocked) return "shock";
  if (shockTick < 0) return "idle";
  if (ratio <= 1) return "guaranteed";
  if (ratio > 1 + (2 * PRICE_BAND_LOG) / Math.max(correctionLimit, 1e-12)) return "forced-exit";
  return "no-guarantee";
}

export function requestShock(state: WorldState, logReturn: number | null = null): WorldState {
  return { ...state, forceShock: true, forcedShockLogReturn: logReturn, nextShockTick: state.tick + 1 };
}

/**
 * Advances the display-only browser world by one ordered tick. It borrows the
 * thesis agent order but adds repeated shocks and re-deposit behavior so the
 * illustration remains active; those additions are not part of thesis results.
 */
export function stepWorld(state: WorldState, settings: WorldSettings, options: { allowRedeposit?: boolean } = {}): WorldState {
  let reserveX = state.reserveX;
  let reserveY = state.reserveY;
  let cexPrice = state.cexPrice;
  let randomState = state.randomState;
  const events: WorldEvent[] = [];
  let lastEvent = state.lastEvent;
  let lastShockLogReturn = state.lastShockLogReturn;
  let panicUsed = state.panicUsed;
  let withdrawn = state.withdrawn;
  let withdrawalTick = state.withdrawalTick;
  let recovered = state.recovered;
  let inBandRun = state.inBandRun;
  let shockTick = state.shockTick;
  let nextShockTick = state.nextShockTick;
  const tick = state.tick + 1;

  const random = () => {
    const [value, next] = nextRandom(randomState);
    randomState = next;
    return value;
  };

  const recordEvent = (event: WorldEvent) => events.push(event);
  const executeSell = (amount: number) => {
    [reserveX, reserveY] = sellX(reserveX, reserveY, amount);
  };
  const executeBuy = (amount: number) => {
    [reserveX, reserveY] = buyX(reserveX, reserveY, amount);
  };

  // 1. The browser demo repeats exogenous shocks every 30 ticks.
  const wasShocked = state.forceShock || tick >= nextShockTick;
  if (wasShocked) {
    if (state.forceShock && state.forcedShockLogReturn !== null) {
      lastShockLogReturn = state.forcedShockLogReturn;
    } else {
      const magnitude = 0.05 + random() * 0.15;
      const sign = random() < 0.7 ? -1 : 1;
      lastShockLogReturn = sign * magnitude;
    }
    cexPrice *= Math.exp(lastShockLogReturn);
    panicUsed = false;
    recovered = false;
    inBandRun = 0;
    nextShockTick = tick + 30;
    shockTick = tick;
    lastEvent = "shock";
    recordEvent("shock");
  }

  // Re-deposit after 16 calm ticks is an illustration-only behavior.
  if (options.allowRedeposit !== false && withdrawn && tick - withdrawalTick > 16 && Math.abs(logError(reserveX, reserveY, cexPrice)) <= PRICE_BAND_LOG) {
    reserveX /= 0.55;
    reserveY /= 0.55;
    withdrawn = false;
    lastEvent = "redeposit";
    recordEvent("redeposit");
  }

  // 2. Noise trader: a 70% chance of a fixed 40-unit order.
  if (random() < 0.7) {
    if (random() < 0.5) executeSell(40);
    else executeBuy(40);
    recordEvent("noise");
  }

  // 3. Trend/panic agent observes the DEX return after the noise order.
  const returnSincePreviousTick = Math.log(poolPrice(reserveX, reserveY) / state.previousPoolPrice);
  if (settings.panic && !panicUsed && returnSincePreviousTick <= PANIC_THRESHOLD) {
    executeSell(200);
    panicUsed = true;
    lastEvent = "panic";
    recordEvent("panic");
  } else if (Math.abs(returnSincePreviousTick) >= 0.001) {
    if (returnSincePreviousTick > 0) executeBuy(60);
    else executeSell(60);
    if (lastEvent !== "shock" && lastEvent !== "withdrawal" && lastEvent !== "redeposit") lastEvent = "trend";
    recordEvent("trend");
  }

  // 4. The provider withdraws 45% once when the error exceeds 0.02 ln.
  if (settings.withdrawal && !withdrawn && Math.abs(logError(reserveX, reserveY, cexPrice)) > WITHDRAWAL_THRESHOLD) {
    reserveX *= 0.55;
    reserveY *= 0.55;
    withdrawn = true;
    withdrawalTick = tick;
    lastEvent = "withdrawal";
    recordEvent("withdrawal");
  }

  // 5. Bounded arbitrage acts last and targets the edge of the ±0.003 ln band.
  const errorBeforeArbitrage = logError(reserveX, reserveY, cexPrice);
  const delta = Math.abs(errorBeforeArbitrage - state.error);
  const invariant = reserveX * reserveY;
  let correctionLimit: number;
  if (errorBeforeArbitrage > PRICE_BAND_LOG) {
    const cap = settings.capacity * (settings.fixedCap ? state.initialReserveX : reserveX);
    correctionLimit = 2 * Math.log(1 + cap / reserveX);
    const targetPrice = cexPrice * Math.exp(PRICE_BAND_LOG);
    const needed = Math.max(Math.sqrt(invariant / targetPrice) - reserveX, 0);
    const amount = Math.min(needed, cap);
    if (amount > 0) {
      executeSell(amount);
      recordEvent("arbitrage");
    }
  } else if (errorBeforeArbitrage < -PRICE_BAND_LOG) {
    const cap = settings.capacity * (settings.fixedCap ? state.initialReserveX : reserveY);
    correctionLimit = 2 * Math.log(1 + cap / reserveY);
    const targetPrice = cexPrice * Math.exp(-PRICE_BAND_LOG);
    const needed = Math.max(Math.sqrt(invariant * targetPrice) - reserveY, 0);
    const amount = Math.min(needed, cap);
    if (amount > 0) {
      executeBuy(amount);
      recordEvent("arbitrage");
    }
  } else {
    const cap = settings.capacity * (settings.fixedCap ? state.initialReserveX : reserveX);
    correctionLimit = 2 * Math.log(1 + cap / reserveX);
  }

  const error = logError(reserveX, reserveY, cexPrice);
  const inBand = Math.abs(error) <= PRICE_BAND_LOG + 1e-9;
  const ratio = correctionLimit > 0 ? delta / correctionLimit : 0;
  const poolPriceAfterTick = poolPrice(reserveX, reserveY);

  if (inBand) {
    inBandRun += 1;
    if (inBandRun >= 2 && !recovered && shockTick > 0) {
      recovered = true;
      if (lastEvent !== "withdrawal") lastEvent = "return";
    }
  } else {
    inBandRun = 0;
  }

  let departures = state.departures;
  if (recovered && !inBand && state.wasInBand) departures += 1;

  const history: HistoryPoint[] = [...state.history, { tick, error, outsideBand: !inBand }].slice(-MAX_HISTORY);

  return {
    ...state,
    reserveX,
    reserveY,
    cexPrice,
    tick,
    error,
    previousPoolPrice: poolPriceAfterTick,
    panicUsed,
    withdrawn,
    withdrawalTick,
    inBandRun,
    recovered,
    wasInBand: inBand,
    departures,
    ratio,
    delta,
    correctionLimit,
    propositionState: eventForStatus(wasShocked, shockTick, ratio, correctionLimit),
    lastEvent,
    lastShockLogReturn,
    shockTick,
    nextShockTick,
    forceShock: false,
    forcedShockLogReturn: null,
    randomState,
    history,
    recentEvents: events
  };
}

export function isCapacity(value: number): value is Capacity {
  return value === 0.005 || value === 0.03 || value === 0.1;
}

export function isDepthFactor(value: number): value is DepthFactor {
  return value === 0.5 || value === 1 || value === 2;
}
