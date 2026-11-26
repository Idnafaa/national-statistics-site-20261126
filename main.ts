// Hand-in script for the Kavaria national statistics site (Node 22, stdlib only).
//
// The entry is the static site in app/ next to this file: plain HTML, CSS and
// JavaScript with no build step and no network use. This script stages it for
// the grader: it mirrors app/ and screenshots/ into the output directory and
// writes dossier.json there, the judge-facing summary produced by the vendored
// make.fun library. vendor/makefun-frontend.ts must stay exactly as shipped;
// the scorer checks that dossier.json is byte-identical to what its own copy
// of that library writes.
//
// Run it locally with an override for the output folder:
//   MAKEFUN_OUTPUT_DIR=/tmp/ns-out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function stageDirectory(source, target, { required = false } = {}) {
  if (!existsSync(source)) {
    if (required) throw new Error(`required folder missing: ${source}`);
    return false;
  }
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
  return true;
}

function handIn() {
  const repoRoot = fileURLToPath(new URL('.', import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(shotsDir) || readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length === 0) {
    throw new Error('screenshots/ must hold at least one PNG or JPEG render of the site');
  }

  mkdirSync(outDir, { recursive: true });
  stageDirectory(join(repoRoot, 'app'), join(outDir, 'app'), { required: true });
  stageDirectory(shotsDir, join(outDir, 'screenshots'));

  // Caps from the scorer's gate: the text budget shapes the dossier bytes; the
  // rest refuse entries the scorer would refuse anyway (over 4 screenshots or
  // one above 256 KiB; app/ over 993 entries or 16 MiB).
  const dossier = buildDossier(outDir, CAPS);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
}

handIn();
