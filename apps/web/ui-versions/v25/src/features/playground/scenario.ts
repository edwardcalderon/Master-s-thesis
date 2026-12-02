import {
  INITIAL_CEX_PRICE,
  INITIAL_RESERVE_X,
  INITIAL_RESERVE_Y,
  MODEL_VERSION,
  SUSTAINED_BAND_TICKS,
  type TrackingParameters,
} from "./model";

export const SCENARIO_SCHEMA = "master-s-thesis/playground-scenario";
export const SCENARIO_SCHEMA_VERSION = 1;
export const SAVED_SCENARIOS_SCHEMA = "master-s-thesis/playground-saved-scenarios";
export const SAVED_SCENARIOS_SCHEMA_VERSION = 1;
export const SAVED_SCENARIOS_STORAGE_KEY = "master-thesis-lab:playground-saved-scenarios:v1";
export const MAX_SAVED_SCENARIOS = 8;
export const MAX_SAVED_SCENARIO_NAME_LENGTH = 48;
export const MAX_SAVED_SCENARIOS_BYTES = 64 * 1024;
export const MODEL_CONFIG_PATH = "experiments/cex_dex_mvp/config.json";
export const MODEL_CONFIG_SHA256 = "395f68690c6b8ef704cb357dad40cf3b41fb582c4b6fa880c235bf4fd1da9680";
export const MODEL_SOURCE_PATH = "apps/web/src/features/playground/model.ts";
export const MODEL_SOURCE_SHA256 = "74571555fd54d6df0476eac36d0e58add4d2090aff284c7750397201ee4125eb";

export type ScenarioMode = "tracking" | "depth";
export type ScenarioInputs =
  | { mode: "tracking"; parameters: TrackingParameters }
  | { mode: "depth"; parameters: { fixedSaleX: number; remainingReserveFraction: number } };

export type ScenarioResults =
  | { maxAbsoluteLogError: number; maxExcessError: number; sustainedReturnTick: number | null }
  | { fullDepthImpact: number; reducedDepthImpact: number };

export type ScenarioSnapshot = {
  schema: typeof SCENARIO_SCHEMA;
  schemaVersion: typeof SCENARIO_SCHEMA_VERSION;
  modelVersion: typeof MODEL_VERSION;
  config: { path: typeof MODEL_CONFIG_PATH; sha256: typeof MODEL_CONFIG_SHA256 };
  modelSource: { path: typeof MODEL_SOURCE_PATH; sha256: typeof MODEL_SOURCE_SHA256 };
  initialState: { reserveX: typeof INITIAL_RESERVE_X; reserveY: typeof INITIAL_RESERVE_Y; cexPrice: typeof INITIAL_CEX_PRICE };
  sustainedBandTicks: typeof SUSTAINED_BAND_TICKS;
  swapFee: 0;
  randomness: "none";
  inputs: ScenarioInputs;
  reportedResults: ScenarioResults;
};

export type SavedScenario = {
  id: string;
  name: string;
  savedAt: string;
  snapshot: ScenarioSnapshot;
};

export type SavedScenarioStore = {
  schema: typeof SAVED_SCENARIOS_SCHEMA;
  schemaVersion: typeof SAVED_SCENARIOS_SCHEMA_VERSION;
  scenarios: SavedScenario[];
};

export type SavedScenarioStoreErrorCode = "invalid-json" | "unsupported-version" | "invalid-store" | "too-large";

export type ScenarioImportError = "invalid-json" | "unsupported-version" | "invalid-inputs";

export class ScenarioFormatError extends Error {
  constructor(readonly code: ScenarioImportError) {
    super(code);
    this.name = "ScenarioFormatError";
  }
}

export class SavedScenarioStoreError extends Error {
  constructor(readonly code: SavedScenarioStoreErrorCode) {
    super(code);
    this.name = "SavedScenarioStoreError";
  }
}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function onGrid(value: number, min: number, max: number, step: number) {
  const steps = (value - min) / step;
  return value >= min && value <= max && Math.abs(steps - Math.round(steps)) < 1e-8;
}

export function createScenarioSnapshot(inputs: ScenarioInputs, reportedResults: ScenarioResults): ScenarioSnapshot {
  return {
    schema: SCENARIO_SCHEMA,
    schemaVersion: SCENARIO_SCHEMA_VERSION,
    modelVersion: MODEL_VERSION,
    config: { path: MODEL_CONFIG_PATH, sha256: MODEL_CONFIG_SHA256 },
    modelSource: { path: MODEL_SOURCE_PATH, sha256: MODEL_SOURCE_SHA256 },
    initialState: { reserveX: INITIAL_RESERVE_X, reserveY: INITIAL_RESERVE_Y, cexPrice: INITIAL_CEX_PRICE },
    sustainedBandTicks: SUSTAINED_BAND_TICKS,
    swapFee: 0,
    randomness: "none",
    inputs,
    reportedResults,
  };
}

export function createSavedScenarioStore(scenarios: SavedScenario[]): SavedScenarioStore {
  return {
    schema: SAVED_SCENARIOS_SCHEMA,
    schemaVersion: SAVED_SCENARIOS_SCHEMA_VERSION,
    scenarios,
  };
}

export function parseSavedScenarioStore(text: string): SavedScenario[] {
  if (new TextEncoder().encode(text).byteLength > MAX_SAVED_SCENARIOS_BYTES) {
    throw new SavedScenarioStoreError("too-large");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new SavedScenarioStoreError("invalid-json");
  }

  const store = record(parsed);
  if (!store) throw new SavedScenarioStoreError("invalid-json");
  if (store.schema !== SAVED_SCENARIOS_SCHEMA || store.schemaVersion !== SAVED_SCENARIOS_SCHEMA_VERSION) {
    throw new SavedScenarioStoreError("unsupported-version");
  }
  if (!Array.isArray(store.scenarios) || store.scenarios.length > MAX_SAVED_SCENARIOS) {
    throw new SavedScenarioStoreError("invalid-store");
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  return store.scenarios.map((value) => {
    const item = record(value);
    if (!item || typeof item.id !== "string" || !/^[\w-]{1,64}$/.test(item.id)
      || typeof item.name !== "string" || item.name.trim() !== item.name
      || item.name.length < 1 || item.name.length > MAX_SAVED_SCENARIO_NAME_LENGTH
      || typeof item.savedAt !== "string" || !Number.isFinite(Date.parse(item.savedAt))
      || !record(item.snapshot)) {
      throw new SavedScenarioStoreError("invalid-store");
    }

    const normalizedName = item.name.toLocaleLowerCase("en-US");
    if (ids.has(item.id) || names.has(normalizedName)) throw new SavedScenarioStoreError("invalid-store");
    ids.add(item.id);
    names.add(normalizedName);

    try {
      // Validate model/config/input provenance; reported results are retained as metadata
      // only and are recalculated before the saved scenario is displayed.
      parseScenarioSnapshot(JSON.stringify(item.snapshot));
    } catch (error) {
      if (error instanceof ScenarioFormatError && error.code === "unsupported-version") {
        throw new SavedScenarioStoreError("unsupported-version");
      }
      throw new SavedScenarioStoreError("invalid-store");
    }

    return {
      id: item.id,
      name: item.name,
      savedAt: item.savedAt,
      snapshot: item.snapshot as unknown as ScenarioSnapshot,
    };
  });
}

export function parseScenarioSnapshot(text: string): ScenarioInputs {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ScenarioFormatError("invalid-json");
  }

  const snapshot = record(parsed);
  if (!snapshot) throw new ScenarioFormatError("invalid-json");
  const config = record(snapshot.config);
  const modelSource = record(snapshot.modelSource);
  const initialState = record(snapshot.initialState);
  const inputs = record(snapshot.inputs);
  const compatible = snapshot.schema === SCENARIO_SCHEMA
    && snapshot.schemaVersion === SCENARIO_SCHEMA_VERSION
    && snapshot.modelVersion === MODEL_VERSION
    && config?.path === MODEL_CONFIG_PATH
    && config.sha256 === MODEL_CONFIG_SHA256
    && modelSource?.path === MODEL_SOURCE_PATH
    && modelSource.sha256 === MODEL_SOURCE_SHA256
    && initialState?.reserveX === INITIAL_RESERVE_X
    && initialState.reserveY === INITIAL_RESERVE_Y
    && initialState.cexPrice === INITIAL_CEX_PRICE
    && snapshot.sustainedBandTicks === SUSTAINED_BAND_TICKS
    && snapshot.swapFee === 0
    && snapshot.randomness === "none";
  if (!compatible) throw new ScenarioFormatError("unsupported-version");
  if (!inputs) throw new ScenarioFormatError("invalid-inputs");

  const parameters = record(inputs.parameters);
  if (!parameters) throw new ScenarioFormatError("invalid-inputs");

  if (inputs.mode === "tracking") {
    const { shockLogReturn, shockTick, horizonTicks, executionDelayTicks, noArbitrageBandLog, capacityFraction } = parameters;
    if (!finite(shockLogReturn) || !onGrid(shockLogReturn, -0.2, 0.2, 0.01)
      || shockTick !== 1
      || !finite(horizonTicks) || !Number.isInteger(horizonTicks) || horizonTicks < 5 || horizonTicks > 40
      || !finite(executionDelayTicks) || !Number.isInteger(executionDelayTicks) || executionDelayTicks < 0 || executionDelayTicks > 5
      || !finite(noArbitrageBandLog) || !onGrid(noArbitrageBandLog, 0.001, 0.02, 0.001)
      || !finite(capacityFraction) || ![0, 0.005, 0.03].includes(capacityFraction)) {
      throw new ScenarioFormatError("invalid-inputs");
    }
    return {
      mode: "tracking",
      parameters: {
        shockLogReturn,
        shockTick,
        horizonTicks,
        executionDelayTicks,
        noArbitrageBandLog,
        capacityFraction,
      },
    };
  }

  if (inputs.mode === "depth") {
    const { fixedSaleX, remainingReserveFraction } = parameters;
    if (!finite(fixedSaleX) || !onGrid(fixedSaleX, 100, 2000, 50)
      || !finite(remainingReserveFraction) || !onGrid(remainingReserveFraction, 0.2, 1, 0.05)) {
      throw new ScenarioFormatError("invalid-inputs");
    }
    return { mode: "depth", parameters: { fixedSaleX, remainingReserveFraction } };
  }

  throw new ScenarioFormatError("invalid-inputs");
}
