import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readIndex = process.argv.includes("--index");
const pins = [
  ["apps/web/src/features/playground/scenario.ts", "MODEL_CONFIG_PATH", "MODEL_CONFIG_SHA256"],
  ["apps/web/src/features/playground/scenario.ts", "MODEL_SOURCE_PATH", "MODEL_SOURCE_SHA256"],
  ["apps/web/src/features/playground/stochasticScenario.ts", "STOCHASTIC_CONFIG_PATH", "STOCHASTIC_CONFIG_SHA256"],
  ["apps/web/src/features/playground/stochasticScenario.ts", "STOCHASTIC_MODEL_SOURCE_PATH", "STOCHASTIC_MODEL_SOURCE_SHA256"],
];

function readTrackedFile(relativePath) {
  if (readIndex) return execFileSync("git", ["show", `:${relativePath}`], { cwd: rootDir });
  return readFile(path.join(rootDir, relativePath));
}

function readConstant(source, key, manifestPath) {
  const text = source.toString("utf8");
  const match = text.match(new RegExp(`export const ${key} = [\"']([^\"']+)[\"'];`));
  if (!match) throw new Error(`${manifestPath} is missing the ${key} string constant`);
  return match[1];
}

const failures = [];
for (const [manifestPath, pathKey, hashKey] of pins) {
  try {
    const manifest = await readTrackedFile(manifestPath);
    const sourcePath = readConstant(manifest, pathKey, manifestPath);
    const expected = readConstant(manifest, hashKey, manifestPath).toLowerCase();
    if (path.isAbsolute(sourcePath) || sourcePath.split(/[\\/]/).includes("..")) {
      throw new Error(`${pathKey} must be a repository-relative path`);
    }
    if (!/^[\da-f]{64}$/.test(expected)) throw new Error(`${hashKey} is not a SHA-256 digest`);
    const bytes = await readTrackedFile(sourcePath);
    const actual = createHash("sha256").update(bytes).digest("hex");
    if (actual !== expected) {
      failures.push(`${manifestPath}: ${hashKey}=${expected}, but ${sourcePath} hashes to ${actual}`);
    } else {
      console.log(`✓ ${sourcePath} matches ${hashKey}`);
    }
  } catch (error) {
    failures.push(`${manifestPath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failures.length) {
  console.error(`Playground provenance check failed${readIndex ? " for the staged index" : ""}:`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Playground provenance checks passed for ${pins.length} source/configuration pins${readIndex ? " in the staged index" : ""}.`);
