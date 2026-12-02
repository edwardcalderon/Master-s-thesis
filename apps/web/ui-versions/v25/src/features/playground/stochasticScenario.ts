import { STOCHASTIC_MODEL_VERSION, STOCHASTIC_DEFAULT_CONFIG, type CapacityReference } from "./stochasticModel";

export const STOCHASTIC_SCENARIO_SCHEMA = "master-s-thesis/playground-stochastic-scenario";
export const STOCHASTIC_SCENARIO_SCHEMA_VERSION = 1;
export const STOCHASTIC_SCENARIO_STORAGE_KEY = "master-thesis-lab:playground-stochastic-scenarios:v1";
export const STOCHASTIC_CONFIG_PATH = "experiments/cex_dex_mvp/abm_config.json";
export const STOCHASTIC_CONFIG_SHA256 = "9c221ada2b8a2150d238c11d320e34fd3697a6a67d193ab4951b48547b09623f";
export const STOCHASTIC_MODEL_SOURCE_PATH = "apps/web/src/features/playground/stochasticModel.ts";
export const STOCHASTIC_MODEL_SOURCE_SHA256 = "ae8407e2a55b29ecc5726f1e1b2b2f54c41b1078650b0147372a1d327aeb2766";
export const MAX_STOCHASTIC_SCENARIO_BYTES = 32 * 1024;
export const MAX_STOCHASTIC_SAVED_SCENARIOS = 8;
export const MAX_STOCHASTIC_SAVED_SCENARIO_NAME_LENGTH = 48;
export const MAX_STOCHASTIC_SAVED_SCENARIOS_BYTES = 64 * 1024;

export type StochasticScenarioInputs = {
  seed: number;
  currentTick: number;
  shockLogReturn: -0.1 | 0.1;
  capacityFraction: 0 | 0.005 | 0.03;
  adaptiveLiquidity: boolean;
  capacityReference: CapacityReference;
};

export type StochasticScenarioSnapshot = {
  schema: typeof STOCHASTIC_SCENARIO_SCHEMA;
  schemaVersion: typeof STOCHASTIC_SCENARIO_SCHEMA_VERSION;
  modelVersion: typeof STOCHASTIC_MODEL_VERSION;
  config: { path: typeof STOCHASTIC_CONFIG_PATH; sha256: typeof STOCHASTIC_CONFIG_SHA256 };
  modelSource: { path: typeof STOCHASTIC_MODEL_SOURCE_PATH; sha256: typeof STOCHASTIC_MODEL_SOURCE_SHA256 };
  fixedHorizonTicks: typeof STOCHASTIC_DEFAULT_CONFIG.horizon_ticks;
  inputs: StochasticScenarioInputs;
};

export type StochasticSavedScenario = {
  id: string;
  name: string;
  savedAt: string;
  snapshot: StochasticScenarioSnapshot;
};

type StochasticSavedScenarioStore = {
  schema: "master-s-thesis/playground-stochastic-saved-scenarios";
  schemaVersion: 1;
  scenarios: StochasticSavedScenario[];
};

export class StochasticScenarioError extends Error {
  constructor(readonly code: "invalid-json" | "unsupported-version" | "invalid-inputs" | "invalid-store" | "too-large") {
    super(code);
    this.name = "StochasticScenarioError";
  }
}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function parseJson(text: string, maxBytes = MAX_STOCHASTIC_SAVED_SCENARIOS_BYTES): unknown {
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new StochasticScenarioError("too-large");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new StochasticScenarioError("invalid-json");
  }
}

function parseInputs(value: unknown): StochasticScenarioInputs {
  const inputs = record(value);
  if (!inputs || !Number.isSafeInteger(inputs.seed) || (inputs.seed as number) < 0 || (inputs.seed as number) > 999_999_999
    || !Number.isSafeInteger(inputs.currentTick) || (inputs.currentTick as number) < 0 || (inputs.currentTick as number) > STOCHASTIC_DEFAULT_CONFIG.horizon_ticks
    || (inputs.shockLogReturn !== -0.1 && inputs.shockLogReturn !== 0.1)
    || (inputs.capacityFraction !== 0 && inputs.capacityFraction !== 0.005 && inputs.capacityFraction !== 0.03)
    || typeof inputs.adaptiveLiquidity !== "boolean"
    || (inputs.capacityReference !== "current_reserves" && inputs.capacityReference !== "initial_reserves")) {
    throw new StochasticScenarioError("invalid-inputs");
  }
  return {
    seed: inputs.seed as number,
    currentTick: inputs.currentTick as number,
    shockLogReturn: inputs.shockLogReturn,
    capacityFraction: inputs.capacityFraction,
    adaptiveLiquidity: inputs.adaptiveLiquidity,
    capacityReference: inputs.capacityReference,
  };
}

export function createStochasticScenarioSnapshot(inputs: StochasticScenarioInputs): StochasticScenarioSnapshot {
  return {
    schema: STOCHASTIC_SCENARIO_SCHEMA,
    schemaVersion: STOCHASTIC_SCENARIO_SCHEMA_VERSION,
    modelVersion: STOCHASTIC_MODEL_VERSION,
    config: { path: STOCHASTIC_CONFIG_PATH, sha256: STOCHASTIC_CONFIG_SHA256 },
    modelSource: { path: STOCHASTIC_MODEL_SOURCE_PATH, sha256: STOCHASTIC_MODEL_SOURCE_SHA256 },
    fixedHorizonTicks: STOCHASTIC_DEFAULT_CONFIG.horizon_ticks,
    inputs: parseInputs(inputs),
  };
}

export function parseStochasticScenarioSnapshot(text: string): StochasticScenarioInputs {
  const parsed = record(parseJson(text, MAX_STOCHASTIC_SCENARIO_BYTES));
  if (!parsed) throw new StochasticScenarioError("invalid-json");
  const config = record(parsed.config);
  const modelSource = record(parsed.modelSource);
  if (parsed.schema !== STOCHASTIC_SCENARIO_SCHEMA || parsed.schemaVersion !== STOCHASTIC_SCENARIO_SCHEMA_VERSION
    || parsed.modelVersion !== STOCHASTIC_MODEL_VERSION
    || config?.path !== STOCHASTIC_CONFIG_PATH || config.sha256 !== STOCHASTIC_CONFIG_SHA256
    || modelSource?.path !== STOCHASTIC_MODEL_SOURCE_PATH || modelSource.sha256 !== STOCHASTIC_MODEL_SOURCE_SHA256
    || parsed.fixedHorizonTicks !== STOCHASTIC_DEFAULT_CONFIG.horizon_ticks) {
    throw new StochasticScenarioError("unsupported-version");
  }
  return parseInputs(parsed.inputs);
}

export function createStochasticSavedScenarioStore(scenarios: StochasticSavedScenario[]): StochasticSavedScenarioStore {
  return { schema: "master-s-thesis/playground-stochastic-saved-scenarios", schemaVersion: 1, scenarios };
}

export function parseStochasticSavedScenarioStore(text: string): StochasticSavedScenario[] {
  if (new TextEncoder().encode(text).byteLength > MAX_STOCHASTIC_SAVED_SCENARIOS_BYTES) {
    throw new StochasticScenarioError("too-large");
  }
  const store = record(parseJson(text));
  if (!store) throw new StochasticScenarioError("invalid-json");
  if (store.schema !== "master-s-thesis/playground-stochastic-saved-scenarios" || store.schemaVersion !== 1) {
    throw new StochasticScenarioError("unsupported-version");
  }
  if (!Array.isArray(store.scenarios) || store.scenarios.length > MAX_STOCHASTIC_SAVED_SCENARIOS) {
    throw new StochasticScenarioError("invalid-store");
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  return store.scenarios.map((value) => {
    const saved = record(value);
    if (!saved || typeof saved.id !== "string" || !/^[\w-]{1,64}$/.test(saved.id)
      || typeof saved.name !== "string" || saved.name.length < 1
      || saved.name.trim() !== saved.name || saved.name.length > MAX_STOCHASTIC_SAVED_SCENARIO_NAME_LENGTH
      || typeof saved.savedAt !== "string" || !Number.isFinite(Date.parse(saved.savedAt))) {
      throw new StochasticScenarioError("invalid-store");
    }
    const normalizedName = saved.name.toLocaleLowerCase("en-US");
    if (ids.has(saved.id) || names.has(normalizedName)) throw new StochasticScenarioError("invalid-store");
    ids.add(saved.id);
    names.add(normalizedName);
    let inputs: StochasticScenarioInputs;
    try {
      inputs = parseStochasticScenarioSnapshot(JSON.stringify(saved.snapshot));
    } catch (error) {
      if (error instanceof StochasticScenarioError) throw error;
      throw new StochasticScenarioError("invalid-store");
    }
    return {
      id: saved.id,
      name: saved.name,
      savedAt: saved.savedAt,
      snapshot: createStochasticScenarioSnapshot(inputs),
    };
  });
}
