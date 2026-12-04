import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEV = process.argv.includes("--dev");
const EXE =
  process.env.EDGEPIN_ELECTRON ||
  path.join(ROOT, ".runtime", "electron", "electron.exe");
const extra = process.argv.slice(2).filter((arg) => arg !== "--dev" && arg !== "--");
const args = [ROOT, ...extra];
if (DEV) {
  args.push("--dev");
  if (!extra.some((arg) => arg.startsWith("--user-data-dir"))) {
    args.push(`--user-data-dir=${path.join(ROOT, ".data", "chromium")}`);
  }
}

if (!fs.existsSync(EXE)) {
  console.error("[start] Electron runtime not found.");
  console.error("[start] Run `npm run setup` first (or set EDGEPIN_ELECTRON).");
  process.exit(1);
}

const env = { ...process.env };
// Critical on this machine: DSH injects ELECTRON_RUN_AS_NODE=1. If inherited,
// electron.exe starts as plain Node and no window ever appears.
delete env.ELECTRON_RUN_AS_NODE;
if (DEV) {
  env.EDGEPIN_DATA_DIR = env.EDGEPIN_DATA_DIR || path.join(ROOT, ".data");
}

const child = spawn(EXE, args, {
  cwd: ROOT,
  env,
  stdio: "inherit",
  windowsHide: false
});
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
