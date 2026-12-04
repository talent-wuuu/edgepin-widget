import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = "45.6.0";
const FILE = `electron-v${VERSION}-win32-x64.zip`;
const EXPECTED_SHA256 = "db3d574a51ccedc5b113002b364a9f5d89def2764dc42f9c3bbcf4fb49759ce9";
const RUNTIME = path.join(ROOT, ".runtime");
const ZIP = path.join(RUNTIME, FILE);
const DEST = path.join(RUNTIME, "electron");
const MIRRORS = [
  `https://npmmirror.com/mirrors/electron/${VERSION}/${FILE}`,
  `https://registry.npmmirror.com/-/binary/electron/${VERSION}/${FILE}`,
  `https://cdn.npmmirror.com/binaries/electron/${VERSION}/${FILE}`
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

async function download() {
  ensureDir(RUNTIME);
  if (fs.existsSync(ZIP) && sha256(ZIP) === EXPECTED_SHA256) {
    console.log("[setup] cached electron zip verified");
    return;
  }
  let lastError = null;
  for (const url of MIRRORS) {
    try {
      console.log(`[setup] downloading ${url}`);
      const response = await fetch(url, { redirect: "follow" });
      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
      const total = Number(response.headers.get("content-length")) || 0;
      const temp = ZIP + ".part";
      let received = 0;
      let lastPrint = 0;
      const progress = new Transform({
        transform(chunk, _encoding, callback) {
          received += chunk.length;
          if (total && Date.now() - lastPrint > 1200) {
            lastPrint = Date.now();
            const pct = ((received / total) * 100).toFixed(1);
            process.stdout.write(`\r[setup] ${pct}%  ${(received / 1048576).toFixed(1)} MiB`);
          }
          callback(null, chunk);
        }
      });
      await pipeline(
        Readable.fromWeb(response.body),
        progress,
        fs.createWriteStream(temp)
      );
      process.stdout.write("\n");
      const digest = sha256(temp);
      if (digest !== EXPECTED_SHA256) {
        fs.rmSync(temp, { force: true });
        throw new Error(`checksum mismatch: ${digest}`);
      }
      fs.renameSync(temp, ZIP);
      console.log("[setup] download verified");
      return;
    } catch (error) {
      lastError = error;
      console.warn(`[setup] mirror failed: ${error.message}`);
    }
  }
  throw lastError || new Error("no mirror available");
}

function extract() {
  const exe = path.join(DEST, "electron.exe");
  if (fs.existsSync(exe)) {
    console.log("[setup] electron runtime already extracted");
    return;
  }
  fs.rmSync(DEST, { recursive: true, force: true });
  ensureDir(DEST);
  console.log("[setup] extracting...");
  const script = `Expand-Archive -LiteralPath '${ZIP.replace(/'/g, "''")}' -DestinationPath '${DEST.replace(
    /'/g,
    "''"
  )}' -Force`;
  const result = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script], {
    stdio: "inherit"
  });
  if (result.status !== 0) throw new Error(`extract failed with exit code ${result.status}`);
  if (!fs.existsSync(exe)) throw new Error("electron.exe was not found after extraction");
}

await download();
extract();
console.log(`[setup] ready: ${path.join(DEST, "electron.exe")}`);
