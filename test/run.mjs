// Checks `tsconfig.json` with the TypeScript that is installed. CI installs each
// supported TypeScript in turn and runs this same file.
import { spawnSync } from "node:child_process";

/**
 * @param {string} project
 */
const tsc = (project) =>
  spawnSync("yarn", ["tsc", "--project", project], { encoding: "utf8" });

const version = spawnSync("yarn", ["tsc", "--version"], {
  encoding: "utf8",
}).stdout.trim();
console.log(`TypeScript: ${version}`);

const valid = tsc("test/tsconfig.json");
if (valid.status !== 0) {
  console.error("The shared config cannot type-check the fixture:");
  console.error(valid.stdout + valid.stderr);
  process.exit(1);
}

const invalid = tsc("test/tsconfig.invalid.json");
if (invalid.status === 0 || !invalid.stdout.includes("TS2322")) {
  console.error("The strict options are not in effect: expected TS2322, got:");
  console.error(invalid.stdout + invalid.stderr);
  process.exit(1);
}

console.log("ok");
