// Copies the *remote-latest* web build into www/ for embedding.
// IMPORTANT: run this against a fresh checkout of choitea/teakipedia main,
// never against an old local copy. Usage:
//   TEAKIPEDIA_WEB_SRC=/path/to/fresh/teakipedia-checkout npm run copy:web
import { cp, mkdir, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const src = process.env.TEAKIPEDIA_WEB_SRC;
if (!src || !existsSync(path.join(src, 'index.html'))) {
  console.error('Set TEAKIPEDIA_WEB_SRC to a fresh checkout of choitea/teakipedia (main) containing index.html');
  process.exit(1);
}
const dest = path.resolve('www');
await rm(dest, { recursive: true, force: true });
await mkdir(dest, { recursive: true });
// Exclude repo/build artefacts; ship only runtime web assets.
const skip = new Set(['.git', '.github', 'node_modules', 'supabase', 'preview', 'build_standalone.py', 'make_icons.py', 'README.md', 'codemagic.yaml', 'ios-app']);
for (const name of await readdir(src)) {
  if (skip.has(name)) continue;
  await cp(path.join(src, name), path.join(dest, name), { recursive: true });
}
console.log(`Web assets embedded from ${src} -> ${dest}`);
