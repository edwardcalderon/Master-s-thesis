import { access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const statePath = path.join(root, "release-state.json");

try {
  await access(statePath);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  console.log("✓ no prepared release; skipping versioned archive and checkpoint checks");
  process.exit(0);
}

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
for (const script of ["thesis:archive:check", "ui:checkpoint:check"]) {
  console.log(`\n$ pnpm ${script}`);
  execFileSync(pnpm, [script], { cwd: root, stdio: "inherit" });
}

console.log("✓ prepared manuscript and editorial UI artifacts match their active sources");
