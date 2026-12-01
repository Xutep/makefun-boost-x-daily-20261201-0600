// main.ts — entrypoint for the make.fun bounty
// "Boost make.fun's newest posts on X" (boost-x-daily-20261201-0600).
//
// What it does: reads POSTS.json from the bot directory, validates its
// shape, and writes a deterministically formatted copy to the output
// directory. That is the whole job — the house reads POSTS.json from
// the repository and the posts themselves from X; nothing written here
// is scored.
//
// Stdlib only. No network, no randomness, no clock reads, so two runs
// always produce the same bytes and always exit 0 on a valid input.
//
// Run it locally like this:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const botDir = resolve(process.env.MAKEFUN_BOT_DIR ?? ".");
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "out");

const sourcePath = join(botDir, "POSTS.json");
const raw = readFileSync(sourcePath, "utf8");

const data: unknown = JSON.parse(raw);
if (typeof data !== "object" || data === null || Array.isArray(data)) {
  throw new Error("POSTS.json must be a JSON object holding a posts array");
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every entry in the posts array must be a URL string");
  }
  // Each entry must be an X post address, so a typo in POSTS.json is
  // caught here instead of being refused by the house at submit time.
  if (!/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${post}`);
  }
}

// Fixed key order and fixed indentation: the same input always yields
// the same bytes, byte for byte, on every run.
const out = JSON.stringify({ posts }, null, 2) + "\n";

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), out, "utf8");
