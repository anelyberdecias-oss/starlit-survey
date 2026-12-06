// Starlit Survey — hand-in program for make.fun (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a desktop
// browser, no build step, no network). This program copies game/ and
// screenshots/ into the output directory and writes dossier.json there with
// the kit's buildDossier, so the sealed gate can re-build the same dossier
// from the submitted files and compare it byte for byte.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in for
// /output outside the grader's container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for this bounty: at most 4 screenshots of 256 KiB,
// at most 993 entries and 48 MiB under game/, and the dossier's source text
// is shaped to 160 KiB. Refusing here, locally, beats being refused there.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Starlit Survey handed in: game/, screenshots/ and dossier.json are in', out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Starlit Survey was refused by the dossier rules:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
