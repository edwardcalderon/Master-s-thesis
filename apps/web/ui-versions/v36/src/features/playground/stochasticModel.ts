/**
 * Browser-side port of the thesis' stochastic role-action model.
 *
 * This is model 0.4.0, separate from the deterministic exploratory model 0.3.0.
 * Its integer-seed stream reproduces CPython's random.Random for the supported
 * nonnegative integer seeds so the same scenario can be replayed against abm.py.
 */

export const STOCHASTIC_MODEL_VERSION = "0.4.0";

const MT_SIZE = 624;
const MT_PERIOD = 397;
const MATRIX_A = 0x9908b0df;
const UPPER_MASK = 0x80000000;
const LOWER_MASK = 0x7fffffff;

export type StochasticConfig = {
  initial_reserve_x: number;
  initial_reserve_y: number;
  initial_cex_price: number;
  shock_tick: number;
  horizon_ticks: number;
  no_arbitrage_band_log: number;
  sustained_band_ticks: number;
  wallet_inventory_multiple_of_initial_reserves: number;
  arbitrage_inventory_multiple_of_initial_reserves: number;
  noise_trader: {
    activity_probability: number;
    order_fraction_of_initial_reserve: number;
  };
  trend_panic_trader: {
    trend_log_return_threshold: number;
    trend_order_fraction_of_initial_reserve: number;
    panic_dex_log_return_threshold: number;
    panic_sell_fraction_of_initial_reserve: number;
    panic_max_orders_per_run: number;
  };
  liquidity_provider: {
    adaptive_lp_trigger_log_error: number;
    remaining_reserve_fraction: number;
  };
};

// Browser sandbox baseline copied from experiments/cex_dex_mvp/abm_config.json.
// check-browser-stochastic-parity.mjs verifies this configuration against that file.
export const STOCHASTIC_DEFAULT_CONFIG: Readonly<StochasticConfig> = Object.freeze({
  initial_reserve_x: 10_000,
  initial_reserve_y: 10_000,
  initial_cex_price: 1,
  shock_tick: 1,
  horizon_ticks: 20,
  no_arbitrage_band_log: 0.003,
  sustained_band_ticks: 2,
  wallet_inventory_multiple_of_initial_reserves: 2,
  arbitrage_inventory_multiple_of_initial_reserves: 5,
  noise_trader: {
    activity_probability: 0.7,
    order_fraction_of_initial_reserve: 0.004,
  },
  trend_panic_trader: {
    trend_log_return_threshold: 0.001,
    trend_order_fraction_of_initial_reserve: 0.006,
    panic_dex_log_return_threshold: -0.015,
    panic_sell_fraction_of_initial_reserve: 0.02,
    panic_max_orders_per_run: 1,
  },
  liquidity_provider: {
    adaptive_lp_trigger_log_error: 0.02,
    remaining_reserve_fraction: 0.55,
  },
});

export type CapacityReference = "current_reserves" | "initial_reserves";
export type OrderSide = "sell-x" | "buy-x";

export type StochasticPoint = {
  tick: number;
  event: string;
  cexPrice: number;
  cexLogReturn: number;
  dexPrice: number;
  reserveX: number;
  reserveY: number;
  logError: number;
  excessError: number;
  normalizedNetBuyPressure: number;
  noiseSide: OrderSide | null;
  noiseRequested: number | null;
  noiseInput: number | null;
  trendSide: OrderSide | null;
  trendRequested: number | null;
  trendInput: number | null;
  panicFired: boolean;
  lpWithdrawn: boolean;
  arbitrageEvent: string;
  arbitrageCandidateSide: OrderSide | null;
  activeReserveXBeforeArbitrage: number | null;
  activeReserveYBeforeArbitrage: number | null;
  logErrorBeforeArbitrage: number | null;
  arbitrageEffectiveCapacityFraction: number | null;
  arbitrageAvailableInputCapacity: number | null;
  arbitrageOrderRequested: number | null;
  arbitrageOrderInputUsed: number | null;
  walletXTotal: number;
  walletYTotal: number;
  noiseWalletX: number;
  noiseWalletY: number;
  trendPanicWalletX: number;
  trendPanicWalletY: number;
  arbitrageWalletX: number;
  arbitrageWalletY: number;
  systemXTotal: number;
  systemYTotal: number;
  systemXConservationError: number;
  systemYConservationError: number;
};

export type StochasticSummary = {
  shockLogReturn: number;
  scenario: string;
  lpPolicy: "one-shot-threshold-withdrawal" | "static";
  arbitrageCapacityFraction: number;
  arbitrageCapacityReference: CapacityReference;
  seed: number;
  maximumAbsoluteLogError: number;
  meanAbsoluteLogError: number;
  maximumExcessError: number;
  cumulativeExcessError: number;
  sustainedReturnTick: number | null;
  minimumGeometricDepth: number;
  endingGeometricDepth: number;
  lpWithdrawalApplied: boolean;
  lpWithdrawalTick: number | null;
  noiseOrders: number;
  trendOrders: number;
  panicOrders: number;
  arbitrageOrders: number;
  capitalLimitedOrders: number;
  systemXConservationError: number;
  systemYConservationError: number;
};

export type StochasticResult = { points: StochasticPoint[]; summary: StochasticSummary };

class PythonRandom {
  private readonly state = new Uint32Array(MT_SIZE);
  private index = MT_SIZE;

  constructor(seed: number) {
    if (!Number.isSafeInteger(seed) || seed < 0) {
      throw new RangeError("The stochastic model requires a nonnegative safe-integer seed.");
    }
    this.seed(seed);
  }

  private seed(seed: number): void {
    this.state[0] = 19650218;
    for (let i = 1; i < MT_SIZE; i += 1) {
      const previous = this.state[i - 1];
      this.state[i] = (Math.imul(previous ^ (previous >>> 30), 1812433253) + i) >>> 0;
    }

    const key: number[] = [];
    let remaining = seed;
    do {
      key.push(remaining % 0x100000000);
      remaining = Math.floor(remaining / 0x100000000);
    } while (remaining > 0);

    let i = 1;
    let j = 0;
    for (let k = Math.max(MT_SIZE, key.length); k > 0; k -= 1) {
      const previous = this.state[i - 1];
      const mixed = Math.imul(previous ^ (previous >>> 30), 1664525);
      this.state[i] = (this.state[i] ^ mixed) + key[j] + j >>> 0;
      i += 1;
      j += 1;
      if (i >= MT_SIZE) {
        this.state[0] = this.state[MT_SIZE - 1];
        i = 1;
      }
      if (j >= key.length) j = 0;
    }
    for (let k = MT_SIZE - 1; k > 0; k -= 1) {
      const previous = this.state[i - 1];
      const mixed = Math.imul(previous ^ (previous >>> 30), 1566083941);
      this.state[i] = (this.state[i] ^ mixed) - i >>> 0;
      i += 1;
      if (i >= MT_SIZE) {
        this.state[0] = this.state[MT_SIZE - 1];
        i = 1;
      }
    }
    this.state[0] = UPPER_MASK;
    this.index = MT_SIZE;
  }

  private uint32(): number {
    if (this.index >= MT_SIZE) {
      let y = 0;
      let k = 0;
      for (; k < MT_SIZE - MT_PERIOD; k += 1) {
        y = (this.state[k] & UPPER_MASK) | (this.state[k + 1] & LOWER_MASK);
        this.state[k] = (this.state[k + MT_PERIOD] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      for (; k < MT_SIZE - 1; k += 1) {
        y = (this.state[k] & UPPER_MASK) | (this.state[k + 1] & LOWER_MASK);
        this.state[k] = (this.state[k + (MT_PERIOD - MT_SIZE)] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      y = (this.state[MT_SIZE - 1] & UPPER_MASK) | (this.state[0] & LOWER_MASK);
      this.state[MT_SIZE - 1] = (this.state[MT_PERIOD - 1] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      this.index = 0;
    }

    let value = this.state[this.index];
    this.index += 1;
    value ^= value >>> 11;
    value ^= (value << 7) & 0x9d2c5680;
    value ^= (value << 15) & 0xefc60000;
    value ^= value >>> 18;
    return value >>> 0;
  }

  random(): number {
    const high = this.uint32() >>> 5;
    const low = this.uint32() >>> 6;
    return (high * 67108864 + low) / 9007199254740992;
  }
}

type Wallet = { x: number; y: number };
type Order = { side: OrderSide; amount: number; event: string };

const price = (x: number, y: number) => y / x;
const logError = (x: number, y: number, reference: number) => Math.log(price(x, y) / reference);
const excessError = (error: number, band: number) => Math.sign(error) * Math.max(Math.abs(error) - band, 0);

function sellX(x: number, y: number, amount: number): [number, number] {
  const outputY = y * amount / (x + amount);
  return [x + amount, y - outputY];
}

function buyX(x: number, y: number, amount: number): [number, number] {
  const outputX = x * amount / (y + amount);
  return [x - outputX, y + amount];
}

function arbitrageOrder(x: number, y: number, reference: number, band: number, capacity: number): Order | null {
  const error = logError(x, y, reference);
  if (Math.abs(error) <= band + 1e-12 || capacity <= 0) return null;
  const invariant = x * y;
  if (error > band) {
    const target = reference * Math.exp(band);
    const amount = Math.min(Math.max(Math.sqrt(invariant / target) - x, 0), capacity * x);
    return amount > 0 ? { side: "sell-x", amount, event: "arbitrage-sell-x" } : null;
  }
  const target = reference * Math.exp(-band);
  const amount = Math.min(Math.max(Math.sqrt(invariant * target) - y, 0), capacity * y);
  return amount > 0 ? { side: "buy-x", amount, event: "arbitrage-buy-x" } : null;
}

function applyWalletOrder(
  x: number,
  y: number,
  wallet: Wallet,
  side: OrderSide,
  requested: number,
): { x: number; y: number; input: number; clipped: boolean } {
  const key = side === "buy-x" ? "y" : "x";
  const amount = Math.min(Math.max(requested, 0), wallet[key]);
  const clipped = amount + 1e-12 < requested;
  if (amount <= 0) return { x, y, input: 0, clipped };
  if (side === "sell-x") {
    const [nextX, nextY] = sellX(x, y, amount);
    wallet.x = Math.max(wallet.x - amount, 0);
    wallet.y += y - nextY;
    return { x: nextX, y: nextY, input: amount, clipped };
  }
  const [nextX, nextY] = buyX(x, y, amount);
  wallet.y = Math.max(wallet.y - amount, 0);
  wallet.x += x - nextX;
  return { x: nextX, y: nextY, input: amount, clipped };
}

function capacityFractionForInputLimit(
  capacity: number,
  capacityReference: CapacityReference,
  side: OrderSide | null,
  initialX: number,
  initialY: number,
  reserveX: number,
  reserveY: number,
): number {
  if (capacityReference === "current_reserves" || side === null) return capacity;
  const initialInput = side === "sell-x" ? initialX : initialY;
  const activeInput = side === "sell-x" ? reserveX : reserveY;
  if (activeInput <= 0) throw new RangeError("Active arbitrage input reserve must be positive.");
  return Math.min(1, capacity * initialInput / activeInput);
}

export function runStochasticCondition(
  config: StochasticConfig,
  shock: number,
  seed: number,
  scenario: string,
  capacity: number,
  adaptiveLp: boolean,
  capacityReference: CapacityReference = "current_reserves",
): StochasticResult {
  if (capacityReference !== "current_reserves" && capacityReference !== "initial_reserves") {
    throw new RangeError(`Unknown arbitrage capacity reference: ${capacityReference}`);
  }
  const initialX = config.initial_reserve_x;
  const initialY = config.initial_reserve_y;
  let reserveX = initialX;
  let reserveY = initialY;
  let reference = config.initial_cex_price;
  const traderMultiple = config.wallet_inventory_multiple_of_initial_reserves;
  const arbMultiple = config.arbitrage_inventory_multiple_of_initial_reserves;
  const wallets: Record<string, Wallet> = {
    noise: { x: initialX * traderMultiple, y: initialY * traderMultiple },
    trend_panic: { x: initialX * traderMultiple, y: initialY * traderMultiple },
    arbitrageur: { x: initialX * arbMultiple, y: initialY * arbMultiple },
    lp: { x: 0, y: 0 },
  };
  const initialSystemX = initialX + Object.values(wallets).reduce((sum, wallet) => sum + wallet.x, 0);
  const initialSystemY = initialY + Object.values(wallets).reduce((sum, wallet) => sum + wallet.y, 0);
  const tolerance = 1e-8 * Math.max(initialSystemX, initialSystemY);
  const points: StochasticPoint[] = [];
  const absoluteErrors: number[] = [];
  const excessValues: number[] = [];
  const counts = { noise: 0, trend: 0, panic: 0, arbitrage: 0, capitalLimited: 0 };
  let previousDexPrice = price(reserveX, reserveY);
  let inBandStreak = 0;
  let sustainedReturnTick: number | null = null;
  let panicOrders = 0;
  let lpWithdrawn = false;
  let lpWithdrawalTick: number | null = null;

  const record = (tick: number, values: Partial<StochasticPoint> = {}) => {
    const dexPrice = price(reserveX, reserveY);
    const error = logError(reserveX, reserveY, reference);
    const walletXTotal = Object.values(wallets).reduce((sum, wallet) => sum + wallet.x, 0);
    const walletYTotal = Object.values(wallets).reduce((sum, wallet) => sum + wallet.y, 0);
    const systemXTotal = reserveX + walletXTotal;
    const systemYTotal = reserveY + walletYTotal;
    const systemXConservationError = systemXTotal - initialSystemX;
    const systemYConservationError = systemYTotal - initialSystemY;
    if (![reserveX, reserveY, systemXTotal, systemYTotal].every(Number.isFinite) || Math.min(reserveX, reserveY) <= 0) {
      throw new RangeError(`Nonpositive or nonfinite state in ${scenario}, seed ${seed}, tick ${tick}.`);
    }
    if (Math.abs(systemXConservationError) > tolerance || Math.abs(systemYConservationError) > tolerance) {
      throw new Error(`Asset conservation failed in ${scenario}, seed ${seed}, tick ${tick}.`);
    }
    absoluteErrors.push(Math.abs(error));
    excessValues.push(Math.max(Math.abs(error) - config.no_arbitrage_band_log, 0));
    points.push({
      tick,
      event: "initial",
      cexPrice: reference,
      cexLogReturn: 0,
      dexPrice,
      reserveX,
      reserveY,
      logError: error,
      excessError: excessError(error, config.no_arbitrage_band_log),
      normalizedNetBuyPressure: 0,
      noiseSide: null,
      noiseRequested: null,
      noiseInput: null,
      trendSide: null,
      trendRequested: null,
      trendInput: null,
      panicFired: false,
      lpWithdrawn: false,
      arbitrageEvent: "arbitrage-none",
      arbitrageCandidateSide: null,
      activeReserveXBeforeArbitrage: null,
      activeReserveYBeforeArbitrage: null,
      logErrorBeforeArbitrage: null,
      arbitrageEffectiveCapacityFraction: null,
      arbitrageAvailableInputCapacity: null,
      arbitrageOrderRequested: null,
      arbitrageOrderInputUsed: null,
      walletXTotal,
      walletYTotal,
      noiseWalletX: wallets.noise.x,
      noiseWalletY: wallets.noise.y,
      trendPanicWalletX: wallets.trend_panic.x,
      trendPanicWalletY: wallets.trend_panic.y,
      arbitrageWalletX: wallets.arbitrageur.x,
      arbitrageWalletY: wallets.arbitrageur.y,
      systemXTotal,
      systemYTotal,
      systemXConservationError,
      systemYConservationError,
      ...values,
    });
  };

  const random = new PythonRandom(seed);
  const noiseSchedule = Array.from({ length: config.horizon_ticks }, (_, index) => {
    const activeDraw = random.random();
    const sideDraw = random.random();
    return { tick: index + 1, active: activeDraw < config.noise_trader.activity_probability, side: (sideDraw < 0.5 ? "buy-x" : "sell-x") as OrderSide };
  });

  record(0);
  for (let tick = 1; tick <= config.horizon_ticks; tick += 1) {
    const events: string[] = [];
    let cexLogReturn = 0;
    let signedBuyPressureY = 0;
    if (tick === config.shock_tick) {
      reference *= Math.exp(shock);
      cexLogReturn = shock;
      events.push("cex-shock");
    }

    const scheduledNoise = noiseSchedule[tick - 1];
    let noiseSide: OrderSide | null = null;
    let noiseRequested: number | null = null;
    let noiseInput: number | null = null;
    if (scheduledNoise.active) {
      noiseSide = scheduledNoise.side;
      const base = noiseSide === "buy-x" ? initialY : initialX;
      noiseRequested = base * config.noise_trader.order_fraction_of_initial_reserve;
      const noiseReferencePrice = price(reserveX, reserveY);
      const result = applyWalletOrder(reserveX, reserveY, wallets.noise, noiseSide, noiseRequested);
      reserveX = result.x;
      reserveY = result.y;
      noiseInput = result.input;
      if (noiseSide === "buy-x") signedBuyPressureY += noiseInput;
      else signedBuyPressureY -= noiseInput * noiseReferencePrice;
      counts.noise += Number(noiseInput > 0);
      counts.capitalLimited += Number(result.clipped);
      events.push(`noise-${noiseInput > 0 ? noiseSide : "order-unfunded"}`);
    }

    let trendSide: OrderSide | null = null;
    let trendRequested: number | null = null;
    let trendInput: number | null = null;
    let panicFired = false;
    const dexReturn = Math.log(price(reserveX, reserveY) / previousDexPrice);
    if (panicOrders < config.trend_panic_trader.panic_max_orders_per_run && dexReturn <= config.trend_panic_trader.panic_dex_log_return_threshold) {
      trendSide = "sell-x";
      trendRequested = initialX * config.trend_panic_trader.panic_sell_fraction_of_initial_reserve;
      panicFired = true;
      panicOrders += 1;
      counts.panic += 1;
      events.push("trend-panic-sell-x");
    } else if (Math.abs(dexReturn) >= config.trend_panic_trader.trend_log_return_threshold) {
      trendSide = dexReturn > 0 ? "buy-x" : "sell-x";
      const base = trendSide === "buy-x" ? initialY : initialX;
      trendRequested = base * config.trend_panic_trader.trend_order_fraction_of_initial_reserve;
      counts.trend += 1;
      events.push(`trend-follow-${trendSide}`);
    }
    if (trendSide !== null && trendRequested !== null) {
      const trendReferencePrice = price(reserveX, reserveY);
      const result = applyWalletOrder(reserveX, reserveY, wallets.trend_panic, trendSide, trendRequested);
      reserveX = result.x;
      reserveY = result.y;
      trendInput = result.input;
      if (trendSide === "buy-x") signedBuyPressureY += trendInput;
      else signedBuyPressureY -= trendInput * trendReferencePrice;
      counts.capitalLimited += Number(result.clipped);
      if (trendInput <= 0) events.push("trend-order-unfunded");
    }

    let withdrewThisTick = false;
    if (adaptiveLp && !lpWithdrawn && Math.abs(logError(reserveX, reserveY, reference)) > config.liquidity_provider.adaptive_lp_trigger_log_error) {
      const remaining = config.liquidity_provider.remaining_reserve_fraction;
      const withdrawnX = reserveX * (1 - remaining);
      const withdrawnY = reserveY * (1 - remaining);
      reserveX *= remaining;
      reserveY *= remaining;
      wallets.lp.x += withdrawnX;
      wallets.lp.y += withdrawnY;
      lpWithdrawn = true;
      withdrewThisTick = true;
      lpWithdrawalTick = tick;
      events.push("adaptive-lp-proportional-withdrawal");
    }

    const activeReserveXBeforeArbitrage = reserveX;
    const activeReserveYBeforeArbitrage = reserveY;
    const errorBeforeArbitrage = logError(reserveX, reserveY, reference);
    const inputSide: OrderSide | null = errorBeforeArbitrage > config.no_arbitrage_band_log
      ? "sell-x"
      : errorBeforeArbitrage < -config.no_arbitrage_band_log ? "buy-x" : null;
    const effectiveCapacity = capacityFractionForInputLimit(capacity, capacityReference, inputSide, initialX, initialY, reserveX, reserveY);
    const availableInputCapacity = inputSide === "sell-x"
      ? effectiveCapacity * reserveX
      : inputSide === "buy-x" ? effectiveCapacity * reserveY : 0;
    const order = arbitrageOrder(reserveX, reserveY, reference, config.no_arbitrage_band_log, effectiveCapacity);
    let arbitrageEvent = "arbitrage-none";
    let arbitrageOrderRequested: number | null = order?.amount ?? null;
    let arbitrageOrderInputUsed = 0;
    if (order) {
      const result = applyWalletOrder(reserveX, reserveY, wallets.arbitrageur, order.side, order.amount);
      reserveX = result.x;
      reserveY = result.y;
      arbitrageOrderInputUsed = result.input;
      if (result.input > 0) {
        arbitrageEvent = order.event;
        counts.arbitrage += 1;
        events.push(order.event);
      } else events.push("arbitrage-order-unfunded");
      counts.capitalLimited += Number(result.clipped);
    }

    if (events.length === 0) events.push("no-trade");
    record(tick, {
      event: events.join("+"),
      cexLogReturn,
      normalizedNetBuyPressure: signedBuyPressureY / initialY,
      noiseSide,
      noiseRequested,
      noiseInput,
      trendSide,
      trendRequested,
      trendInput,
      panicFired,
      lpWithdrawn: withdrewThisTick,
      arbitrageEvent,
      arbitrageCandidateSide: inputSide,
      activeReserveXBeforeArbitrage,
      activeReserveYBeforeArbitrage,
      logErrorBeforeArbitrage: errorBeforeArbitrage,
      arbitrageEffectiveCapacityFraction: effectiveCapacity,
      arbitrageAvailableInputCapacity: availableInputCapacity,
      arbitrageOrderRequested,
      arbitrageOrderInputUsed,
    });

    if (Math.abs(points[points.length - 1].logError) <= config.no_arbitrage_band_log + 1e-12) {
      inBandStreak += 1;
      if (sustainedReturnTick === null && inBandStreak >= config.sustained_band_ticks) {
        sustainedReturnTick = tick - config.sustained_band_ticks + 1;
      }
    } else inBandStreak = 0;
    previousDexPrice = price(reserveX, reserveY);
  }

  const finalPoint = points[points.length - 1];
  const systemXConservationError = finalPoint.systemXConservationError;
  const systemYConservationError = finalPoint.systemYConservationError;
  if (Math.abs(systemXConservationError) > tolerance || Math.abs(systemYConservationError) > tolerance) {
    throw new Error(`Final asset conservation failed in ${scenario}, seed ${seed}.`);
  }
  const meanAbsoluteLogError = absoluteErrors.slice(1).reduce((sum, value) => sum + value, 0) / config.horizon_ticks;
  const summary: StochasticSummary = {
    shockLogReturn: shock,
    scenario,
    lpPolicy: adaptiveLp ? "one-shot-threshold-withdrawal" : "static",
    arbitrageCapacityFraction: capacity,
    arbitrageCapacityReference: capacityReference,
    seed,
    maximumAbsoluteLogError: Math.max(...absoluteErrors),
    meanAbsoluteLogError,
    maximumExcessError: Math.max(...excessValues),
    cumulativeExcessError: excessValues.slice(1).reduce((sum, value) => sum + value, 0),
    sustainedReturnTick,
    minimumGeometricDepth: Math.min(...points.map((point) => Math.sqrt(point.reserveX * point.reserveY))),
    endingGeometricDepth: Math.sqrt(reserveX * reserveY),
    lpWithdrawalApplied: lpWithdrawn,
    lpWithdrawalTick,
    noiseOrders: counts.noise,
    trendOrders: counts.trend,
    panicOrders: counts.panic,
    arbitrageOrders: counts.arbitrage,
    capitalLimitedOrders: counts.capitalLimited,
    systemXConservationError,
    systemYConservationError,
  };
  return { points, summary };
}
