import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const outputPath = process.argv[2];
if (!outputPath) throw new Error("Provide an output JSON path for the browser model results.");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const modelPath = path.join(root, "apps/web/src/features/playground/model.ts");
const modelSource = await readFile(modelPath, "utf8");
const compiled = ts.transpileModule(modelSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const model = {};
vm.runInNewContext(compiled, { exports: model, Math, Object }, { filename: modelPath });

const trackingCases = [];
for (const shockLogReturn of [-0.05, 0.05]) {
  for (const capacityFraction of [0, 0.005, 0.03]) {
    for (const noArbitrageBandLog of [0.003, 0.01]) {
      for (const executionDelayTicks of [0, 1, 3]) {
        for (const shockTick of [1, 7]) {
          trackingCases.push({
            id: `track-${trackingCases.length + 1}`,
            shockLogReturn,
            shockTick,
            horizonTicks: 20,
            executionDelayTicks,
            noArbitrageBandLog,
            capacityFraction,
          });
        }
      }
    }
  }
}

const fixedSaleCases = [
  { id: "sale-full-depth", fixedSaleX: 500, remainingReserveFraction: 1 },
  { id: "sale-three-quarter-depth", fixedSaleX: 500, remainingReserveFraction: 0.75 },
  { id: "sale-half-depth", fixedSaleX: 500, remainingReserveFraction: 0.5 },
  { id: "sale-small-full-depth", fixedSaleX: 10, remainingReserveFraction: 1 },
  { id: "sale-small-half-depth", fixedSaleX: 10, remainingReserveFraction: 0.5 },
];

const tracking = trackingCases.map((scenario) => {
  const result = model.runTracking(scenario);
  const replay = model.runTracking(scenario);
  if (JSON.stringify(result) !== JSON.stringify(replay)) {
    throw new Error(`${scenario.id}: browser replay is not deterministic.`);
  }
  for (const point of result.points) {
    if (Math.abs(point.reserveX * point.reserveY - model.INITIAL_RESERVE_X * model.INITIAL_RESERVE_Y) > 1e-6) {
      throw new Error(`${scenario.id}.tick${point.tick}: browser CPMM invariant changed.`);
    }
  }
  return { ...scenario, result };
});

const fixedSale = fixedSaleCases.map((scenario) => ({
  ...scenario,
  result: model.runFixedSale(scenario.fixedSaleX, scenario.remainingReserveFraction),
}));

await writeFile(outputPath, JSON.stringify({
  initialReserveX: model.INITIAL_RESERVE_X,
  initialReserveY: model.INITIAL_RESERVE_Y,
  initialCexPrice: model.INITIAL_CEX_PRICE,
  tracking,
  fixedSale,
}, null, 2));
console.log(`Exported ${tracking.length} deterministic tracking paths and ${fixedSale.length} fixed-sale cases.`);
