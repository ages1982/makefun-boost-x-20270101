// Boost-X entry for boost-x-daily-20261231-2000.
// The house reads POSTS.json from this repository; this program validates
// the list (1-4 X post addresses, one account) and copies it to output.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const parsed: unknown = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8"));
if (typeof parsed !== "object" || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  throw new Error("POSTS.json must hold an object with a posts list");
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) throw new Error("POSTS.json must name between 1 and 4 posts");
const accounts = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") throw new Error("post address must be text");
  const m = /^https:\/\/(x|twitter)\.com\/([^/]+)\/status\/\d+$/.exec(post);
  if (!m) throw new Error(`not an X post address: ${post}`);
  accounts.add(m[2].toLowerCase());
}
if (accounts.size !== 1) throw new Error("all posts must come from one X account");
if (new Set(posts).size !== posts.length) throw new Error("posts must not repeat");
mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outputDir, "POSTS.json"));
console.log(`copied POSTS.json naming ${posts.length} posts to ${outputDir}`);
