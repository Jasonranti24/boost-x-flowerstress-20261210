// Boost-X, round of 10 December 2026, entered by flowerstress.
//
// The entry itself is four posts on X. POSTS.json holds their
// addresses. This program is the part the house runs: it reads
// the list, makes sure every address is a single public post
// and that all of them come from the same account, then drops
// a copy of the list into the output folder.
//
// Try it by hand:
//   mkdir -p out
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const here = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const listFile = 'POSTS.json';

// One post address, exactly as X's Share button gives it:
// https://x.com/<handle>/status/<numeric id>, nothing after.
const addressPattern = /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function fail(message) {
  console.error(`boost-x 20261210 entry: ${message}`);
  process.exit(1);
}

function readList() {
  const path = join(here, listFile);
  if (!existsSync(path)) fail(`${listFile} is not in ${here}`);
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    fail(`${listFile} does not parse as JSON (${err.message})`);
  }
  if (parsed === null || typeof parsed !== 'object' || !Array.isArray(parsed.posts)) {
    fail(`${listFile} must be an object with a "posts" array`);
  }
  return parsed.posts;
}

function inspect(addresses) {
  if (addresses.length < 1 || addresses.length > 4) {
    fail(`the round takes 1 to 4 posts, the list holds ${addresses.length}`);
  }
  const seenIds = new Set();
  let account = null;
  for (const address of addresses) {
    if (typeof address !== 'string') fail('every post entry must be a text address');
    const match = addressPattern.exec(address);
    if (match === null) {
      fail(`${address} is not a bare post address like https://x.com/<handle>/status/<id>`);
    }
    const [, handle, id] = match;
    if (account === null) account = handle;
    if (handle !== account) fail(`posts come from both @${account} and @${handle}`);
    if (seenIds.has(id)) fail(`post ${id} appears twice in the list`);
    seenIds.add(id);
  }
  return { account, ids: [...seenIds] };
}

const addresses = readList();
const { account, ids } = inspect(addresses);

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, listFile), join(outDir, listFile));
console.log(
  `boost-x 20261210 entry: ${addresses.length} posts by @${account} ` +
    `(${ids.sort().join(', ')}), ${listFile} copied to ${outDir}.`,
);
