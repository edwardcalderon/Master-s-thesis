import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { createServer } from "vite";

// Load the same JSON and ?raw CSV imports as the web bundle without starting a listener.
const server = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
});
after(() => server.close());
const { evidenceView, options } = await server.ssrLoadModule("/src/features/research/evidenceData.ts");
const { describe } = await server.ssrLoadModule("/src/features/research/evidenceCopy.ts");

function source(file) {
  return readFile(new URL("../../../" + file.url.split("/blob/main/")[1], import.meta.url));
}

test("every bilingual selection points to the published data and configuration for its run", async () => {
  for (const [mode, choices] of Object.entries(options)) {
    for (const [index, id] of choices.entries()) {
      const view = evidenceView(mode, index);
      assert.equal(view.id, id);
      for (const locale of ["en", "es"]) assert.ok(Object.values(describe(view, locale)).every(Boolean));
      const manifest = JSON.parse(await source(view.run.manifest));
      assert.equal(view.run.run_id, manifest.source_run_id ?? manifest.run_id);
      for (const file of [...view.sources, ...view.run.configuration]) {
        const configNames = { "confirm_config.json": "config.json", "abm_config.json": "model_config.json" };
        const expected = manifest.exported_sha256?.[file.filename]
          ?? manifest.source_artifact_sha256?.[configNames[file.filename]]
          ?? manifest.outputs?.[file.filename]?.sha256
          ?? Object.values(manifest.inputs ?? {}).find(input => input.path.endsWith("/" + file.filename))?.sha256;
        assert.equal(createHash("sha256").update(await source(file)).digest("hex"), expected, file.filename);
      }
      if (!view.cells) continue;
      assert.equal(new Set(view.cells.map(cell => [cell.depth, cell.shock].join())).size, 9);
      for (const cell of view.cells) {
        assert.ok(Number.isFinite(cell.value));
        assert.equal(cell.denominator, 300);
      }
    }
  }
});

test("paired intervals stay at seed level and H3 uses held-out policies", () => {
  assert.equal(options.paired.length, 5);
  for (const index of options.paired.keys()) {
    const view = evidenceView("paired", index);
    const { seed_count, ci95_low, mean_delta, ci95_high } = view.summary;
    assert.equal(seed_count, 300);
    assert.ok(ci95_low < mean_delta && mean_delta < ci95_high);
    if (index < 3) {
      assert.ok(view.cells.every(cell => Number.isFinite(cell.sd_delta) && !cell.conditional));
    } else {
      assert.equal(view.by_policy.filter(row => row.region === "primary").length, 4);
      assert.equal(view.comparison.second, index === 3 ? "mae_persistence" : "mae_scalar_ar");
    }
  }
  assert.equal(evidenceView("paired", 0).summary.mean_delta, -2.2628923562696373);
});

test("recovery counts paths and exploratory intervals use eligible pairs", () => {
  assert.equal(options.recovery.length, 5);
  for (const index of options.recovery.keys()) {
    const view = evidenceView("recovery", index);
    assert.equal(view.summary.runs, 2700);
    assert.ok(view.cells.every(cell => cell.value >= 0 && cell.value <= 1));
  }
  for (const index of options.exploratory.keys()) {
    const view = evidenceView("exploratory", index);
    assert.equal(view.summary.seed_count, 256);
    assert.equal(view.run.seed_count, 300);
    const first = view.cells.find(cell => cell.depth === 0.5 && cell.shock === -0.05);
    assert.equal(first.conditional.seed_count, 267);
    assert.ok(first.conditional.ci95_low < first.value && first.value < first.conditional.ci95_high);
  }
});
