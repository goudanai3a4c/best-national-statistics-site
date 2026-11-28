// main.ts — the hand-in program for this make.fun entry (Atlas Stats).
//
// What it does, in order:
//   1. works out where the repository root is (the folder this file sits in)
//      and where the output goes — $MAKEFUN_OUTPUT_DIR when set, else /output,
//      which is where the grader expects the finished entry;
//   2. copies the site itself (app/) and its screenshots (screenshots/)
//      into the output folder, untouched;
//   3. asks the vendored make.fun library to summarise that output into
//      dossier.json, the single file the scorer and the judge read.
//
// Node 22+, standard library only, no network. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The entry's own limits, mirroring the scorer's: at most 4 screenshots of
// 256 KiB each, at most 993 app files / 16 MiB of app content, and the
// dossier's text section capped at 160 KiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyIntoOutput(name: string): boolean {
  const from = join(repoRoot, name);
  if (!existsSync(from)) return false;
  cpSync(from, join(outputDir, name), { recursive: true });
  return true;
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });

  // Start from a clean slate for both copied trees, so a stale file left
  // by an earlier run can never leak into the hand-in.
  for (const name of ['app', 'screenshots']) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }

  if (!copyIntoOutput('app')) {
    throw new Error('app/ is missing: the site itself must sit beside main.ts');
  }
  const hasShots = copyIntoOutput('screenshots');

  // Fail fast with our own words when the screenshots cannot pass: the
  // first one is the cover the judge sees, so there must be at least one,
  // and the scorer allows at most four.
  const shotCount = hasShots
    ? readdirSync(join(outputDir, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f)).length
    : 0;
  if (shotCount === 0) {
    throw new Error('screenshots/ holds no PNG or JPEG image: an entry cannot go in without its cover');
  }
  if (shotCount > DOSSIER_LIMITS.screenshots.max) {
    throw new Error(`screenshots/ holds ${shotCount} images: at most ${DOSSIER_LIMITS.screenshots.max} are allowed`);
  }

  const dossier = buildDossier(outputDir, DOSSIER_LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  console.log(
    `atlas-stats: app/ copied, ${shotCount} screenshot(s) copied, dossier.json written (${dossier.length} bytes) -> ${outputDir}`,
  );
}

main();
