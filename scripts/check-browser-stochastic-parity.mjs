import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const payloadPath = path.join(tmpdir(), `browser-stochastic-parity-${process.pid}.json`);
const config = JSON.parse(await readFile(path.join(root, "experiments/cex_dex_mvp/abm_config.json"), "utf8"));
const modelPath = path.join(root, "apps/web/src/features/playground/stochasticModel.ts");
const source = await readFile(modelPath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const model = {};
vm.runInNewContext(compiled, { exports: model, Math, Object, Number, RangeError, Error }, { filename: modelPath });

const cases = [];
const seeds = [0, 1, 2026, 5100, 84100, 2 ** 40 + 1234];
for (const seed of seeds) {
  for (const shock of [-0.1, 0.1]) {
    for (const capacity of [0, 0.005, 0.03]) {
      for (const adaptiveLp of [false, true]) {
        for (const capacityReference of ["current_reserves", "initial_reserves"]) {
          const id = `seed-${seed}-shock-${shock}-cap-${capacity}-lp-${Number(adaptiveLp)}-ref-${capacityReference}`;
          const result = model.runStochasticCondition(
            config,
            shock,
            seed,
            id,
            capacity,
            adaptiveLp,
            capacityReference,
          );
          const repeat = model.runStochasticCondition(
            config,
            shock,
            seed,
            id,
            capacity,
            adaptiveLp,
            capacityReference,
          );
          if (JSON.stringify(result) !== JSON.stringify(repeat)) {
            throw new Error(`${id}: stochastic browser replay is not deterministic.`);
          }
          const conservationTolerance = 1e-8 * Math.max(
            config.initial_reserve_x * (1 + 2 * config.wallet_inventory_multiple_of_initial_reserves + config.arbitrage_inventory_multiple_of_initial_reserves),
            config.initial_reserve_y * (1 + 2 * config.wallet_inventory_multiple_of_initial_reserves + config.arbitrage_inventory_multiple_of_initial_reserves),
          );
          for (const point of result.points) {
            if (Math.abs(point.systemXConservationError) > conservationTolerance ||
                Math.abs(point.systemYConservationError) > conservationTolerance) {
              throw new Error(`${id}.tick${point.tick}: system asset conservation failed.`);
            }
          }
          cases.push({ id, seed, shock, capacity, adaptiveLp, capacityReference, result });
        }
      }
    }
  }
}

await writeFile(payloadPath, JSON.stringify({ config, cases }));
try {
  execFileSync("python3", [path.join(root, "scripts/compare-browser-stochastic-parity.py"), payloadPath], {
    cwd: root,
    stdio: "inherit",
  });
} finally {
  await writeFile(payloadPath, "");
  await import("node:fs/promises").then(({ unlink }) => unlink(payloadPath));
}
