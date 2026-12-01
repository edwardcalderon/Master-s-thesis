import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

const checks = [
  ["Release version ledger", "version:validate"],
  ["Versioned manuscript snapshots, archived PDFs, and UI checkpoint", "release:scope:check"],
  ["Bilingual sources and synchronized website content", "language:check"],
  ["Citation keys, metadata, language parity, and archived revision", "thesis:citations:check"],
  ["Secret and credential scan", "secrets:check"],
  ["Simulator invariants", "experiment:mvp:check"],
  ["Simulator unit tests", "experiment:mvp:test"],
  ["Workspace lint", "lint"],
  ["Workspace type checks", "typecheck"],
  ["Workspace tests", "test"],
  ["Production application build", "build"],
  ["Documentation build", "docs:build"],
  ["English and Spanish named/blind PDFs and layout checks", "thesis:pdf:blind"]
];

for (const [index, [description, script]] of checks.entries()) {
  console.log("\n[release verification " + (index + 1) + "/" + checks.length + "] " + description);
  console.log("$ pnpm " + script);

  const result = spawnSync(pnpm, [script], {
    cwd: rootDir,
    env: process.env,
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  if (result.error) {
    console.error("Could not start pnpm " + script + ": " + result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error("Release verification stopped at: " + description + ".");
    process.exit(result.status ?? 1);
  }
}

console.log("\nAll release verification checks passed.");
