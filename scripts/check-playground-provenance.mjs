import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const contracts = [
  {
    label: "deterministic model source",
    metadataPath: "apps/web/src/features/playground/scenario.ts",
    pathConstant: "MODEL_SOURCE_PATH",
    hashConstant: "MODEL_SOURCE_SHA256",
  },
  {
    label: "deterministic model configuration",
    metadataPath: "apps/web/src/features/playground/scenario.ts",
    pathConstant: "MODEL_CONFIG_PATH",
    hashConstant: "MODEL_CONFIG_SHA256",
  },
  {
    label: "stochastic model source",
    metadataPath: "apps/web/src/features/playground/stochasticScenario.ts",
    pathConstant: "STOCHASTIC_MODEL_SOURCE_PATH",
    hashConstant: "STOCHASTIC_MODEL_SOURCE_SHA256",
  },
  {
    label: "stochastic model configuration",
    metadataPath: "apps/web/src/features/playground/stochasticScenario.ts",
    pathConstant: "STOCHASTIC_CONFIG_PATH",
    hashConstant: "STOCHASTIC_CONFIG_SHA256",
  },
];

function readStringConstant(source, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`\\bconst\\s+${escapedName}\\s*=\\s*"([^"]+)"`).exec(source);
  return match?.[1];
}

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(path.join(rootDir, filePath))).digest("hex");
}

let failures = 0;
for (const contract of contracts) {
  const metadata = readFileSync(path.join(rootDir, contract.metadataPath), "utf8");
  const declaredPath = readStringConstant(metadata, contract.pathConstant);
  const declaredHash = readStringConstant(metadata, contract.hashConstant);

  if (!declaredPath || !declaredHash) {
    console.error(`FAIL ${contract.label}: missing ${contract.pathConstant} or ${contract.hashConstant}`);
    failures += 1;
    continue;
  }

  const actualHash = sha256(declaredPath);
  if (declaredHash !== actualHash) {
    console.error(`FAIL ${contract.label}: metadata=${declaredHash}, file=${actualHash} (${declaredPath})`);
    failures += 1;
    continue;
  }

  console.log(`PASS ${contract.label}: ${actualHash}`);
}

if (failures > 0) {
  console.error(`Playground provenance check failed for ${failures} contract(s).`);
  process.exitCode = 1;
} else {
  console.log("All browser scenario source/configuration hashes match their files.");
}
