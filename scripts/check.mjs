import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS_FILES = ["main.js", "preload.js", "store.js", "renderer/app.js"];
const required = [
  "main.js",
  "preload.js",
  "store.js",
  "renderer/index.html",
  "renderer/styles.css",
  "renderer/app.js",
  "tokens.json",
  "assets/icon.ico",
  "assets/icon.png",
  "assets/tray.png",
  "assets/noise.png"
];

let failed = false;
for (const file of required) {
  if (!fs.existsSync(path.join(ROOT, file))) {
    console.error(`MISSING ${file}`);
    failed = true;
  }
}
for (const file of JS_FILES) {
  const source = fs.readFileSync(path.join(ROOT, file), "utf8");
  try {
    new vm.Script(source, { filename: file });
    console.log(`OK       ${file}`);
  } catch (error) {
    console.error(`SYNTAX   ${file}: ${error.message}`);
    failed = true;
  }
}
try {
  JSON.parse(fs.readFileSync(path.join(ROOT, "tokens.json"), "utf8"));
  JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  console.log("OK       json manifests");
} catch (error) {
  console.error(`JSON     ${error.message}`);
  failed = true;
}
const html = fs.readFileSync(path.join(ROOT, "renderer", "index.html"), "utf8");
if (/<script(?![^>]*\bsrc=)/i.test(html)) {
  console.error("CSP      inline script found in index.html");
  failed = true;
}
if (/style\s*=/i.test(html)) {
  console.error("CSP      inline style attribute found in index.html");
  failed = true;
}
const css = fs.readFileSync(path.join(ROOT, "renderer", "styles.css"), "utf8");
let depth = 0;
for (const char of css) {
  if (char === "{") depth += 1;
  if (char === "}") depth -= 1;
  if (depth < 0) break;
}
if (depth !== 0) {
  console.error(`CSS      unbalanced braces (${depth})`);
  failed = true;
} else {
  console.log("OK       css braces");
}
if (failed) process.exit(1);
console.log("All checks passed.");
