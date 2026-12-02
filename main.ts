// Boost X Daily 2 Dec 2026 — validates POSTS.json and copies it to /output.
// Node 22, standard library only. Output is deterministic.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const text = readFileSync(join(dir, "POSTS.json"), "utf8");
const doc = JSON.parse(text);
if (typeof doc !== "object" || doc === null || !Array.isArray(doc.posts)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = doc.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, got ${posts.length}`);
}
const re = /^https:\/\/(www\.|mobile\.)?x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const seen = new Set();
for (const item of posts) {
  if (typeof item !== "string" || !re.test(item)) {
    throw new Error(`not an X post URL: ${item}`);
  }
  if (seen.has(item)) throw new Error(`duplicate post URL: ${item}`);
  seen.add(item);
}
mkdirSync("/output", { recursive: true });
writeFileSync("/output/POSTS.json", text);
for (const item of posts) console.log(item);
console.log(`OK: ${posts.length} posts validated`);
