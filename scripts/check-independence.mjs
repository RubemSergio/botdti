// Fails when a tracked file names the original project, its owners or the services and keys they run.
// The attribution the Apache License requires (NOTICE, LICENSING.md, README.md) is the one place it may appear.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const FORBIDDEN = [
  /open-?maus/i, /mausbot/i, /supamaus/i, /\bmaus\b/i, /milind/i, /\bomkar\b/i,
  /phc_m2hP39w8y2gLPvHgDvSXAu6xcZ3agjf4ruL56rGcMZEe/, /boatapp_GNp1v9O9qZ8aYw9g9cyHyID2/,
  /0c92969a82eb9e173b013a7e7a02333d|bae08399bb6f96eb7266c65ac0057eee|bbb5305f06e28a6f2abaac299f3b09dc|4ded3da43e7b2c3a5f27b0fb33e5bd7a|8a7c34ed-5428-4ae2-8722-fef2fe9bf160|435bcde1-c017-416f-b041-7ffc508e9d88/,
  /\bomb-[a-z0-9-]+\.fly\.dev/i, /workers\.dev\/?.*composio|composio[^\s"']*workers\.dev/i,
];
export const ATTRIBUTION = new Set(["NOTICE", "LICENSING.md", "README.md"]);
const THIRD_PARTY_RECORDS = /^third_party\/.*\.(html|cdx\.json)$/;

export function findings(root) {
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, maxBuffer: 1 << 28 }).toString().split("\0").filter(Boolean);
  const found = [];
  for (const file of files) {
    if (ATTRIBUTION.has(file) || THIRD_PARTY_RECORDS.test(file) || file === "scripts/check-independence.mjs") continue;
    const pathHit = FORBIDDEN.find((re) => re.test(file));
    if (pathHit) found.push(`${file}: path matches ${pathHit}`);
    let text;
    try { text = readFileSync(join(root, file)); } catch { continue; }
    if (text.includes(0)) continue;
    const lines = text.toString("utf8").split("\n");
    lines.forEach((line, index) => {
      const hit = FORBIDDEN.find((re) => re.test(line));
      if (hit) found.push(`${file}:${index + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
  return found;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const found = findings(root);
  for (const line of found.slice(0, 200)) console.error(line);
  if (found.length) {
    console.error(`check-independence: ${found.length} reference(s) to the original project`);
    process.exit(1);
  }
  console.log("check-independence: ok");
}
