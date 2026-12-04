// Boost X entry for make.fun (Node 22, standard library only).
//
// The entry itself is the four quote posts on X, all from @yorstan_id, each
// quoting a different @makefunai post from the pool (floor post
// 2127815299768492175 and up), with the answered post liked from the same
// account. This program only hands their addresses in: it reads POSTS.json
// from the repository, checks it holds one to four post addresses, and
// copies it to the output directory, then exits 0. Nothing it writes is
// scored — the house reads POSTS.json from the repository and the posts'
// reposts, quotes and likes from X.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const postsPath = join(BOT_DIR, 'POSTS.json');
const raw = readFileSync(postsPath, 'utf8');
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must hold an object with a "posts" list.');
  process.exit(1);
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must list 1 to 4 posts, found ${posts.length}.`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(post)) {
    console.error(`Not a post address: ${String(post)}`);
    process.exit(1);
  }
}

// Clear only the entries inside the output directory, never the directory
// itself: in the grader's container it is a mount the program cannot remove,
// and deleting it would fail the run. The copy is byte for byte the file the
// repository holds, so the program's two runs write the same bytes.
mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
