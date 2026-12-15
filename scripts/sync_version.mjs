#!/usr/bin/env node
// Keeps macOS, Windows, Android, iOS, and Web/Docs versions in strict unison with package.json.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const version = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")).version;
const [maj = "1", min = "0", pat = "0"] = version.split(".");
const versionCode = Number(maj) * 10000 + Number(min) * 100 + Number(pat);

// 1. Android build.gradle
const gradlePath = resolve(root, "android/app/build.gradle");
let gradle = readFileSync(gradlePath, "utf8");
gradle = gradle
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\s+"[^"]+"/, `versionName "${version}"`);
writeFileSync(gradlePath, gradle, "utf8");

// 2. iOS project.pbxproj
const pbxPath = resolve(root, "ios/App/App.xcodeproj/project.pbxproj");
let pbx = readFileSync(pbxPath, "utf8");
pbx = pbx
  .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`)
  .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${versionCode};`);
writeFileSync(pbxPath, pbx, "utf8");

// 3. GitHub Pages docs/index.html
const docsPath = resolve(root, "docs/index.html");
let docs = readFileSync(docsPath, "utf8");
docs = docs.replace(/v\d+\.\d+\.\d+ — Plug &amp; Play/g, `v${version} — Plug &amp; Play`);
writeFileSync(docsPath, docs, "utf8");

console.log(`Synced all platforms (macOS, Windows, Android, iOS, Pages) to v${version} (code ${versionCode})`);
