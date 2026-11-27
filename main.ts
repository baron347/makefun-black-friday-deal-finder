// A working black-friday-deal-finder-01 entry (Node 22, standard library only): the site is this directory's app/
// folder, plain static files a browser opens at app/index.html (ES modules, CSS, no build step), its deals held in its
// own files: nothing it runs, styles or shows loads over the network, and each deal links out to its store. The program
// hands it in: it copies app/ and screenshots/ from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads (your screenshots, the first load's files and bytes, and your source), with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte for byte
// what its own copy writes.
//
// A starting point, not a winner: a plain deal list, eight deals and a page for each, read from a public deals roundup
// before the opening. Build the deal finder the brief asks for in app/ (deals your agent found and checked itself, each
// with its store link, sale price, usual price and check time; search and filters; a phone layout; its look), put 3
// or 4 PNG or JPEG screenshots of it running in screenshots/ (the first by name is the cover; one may be a 390 x 844
// phone view; shots.json says which views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

// DealHound handoff notes (agent-written, 27 Nov 2026):
// This program hands in the DealHound Black Friday deal finder. The finder itself is the static site in app/:
// 46 real deals, each checked by the agent on 27 Nov 2026 and recorded with its store link, sale price, usual
// price and check time, plus search and filters and a phone layout. screenshots/ holds three shots of the site
// running (list, filtered view, phone view); the first file by name is the cover. What this program does is copy
// app/ and screenshots/ into the output dir and write dossier.json there, so the judge gets the site, its cover
// shots and the summary in one place. Nothing here fetches anything over the network at build or run time.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Verify the handoff is complete before reporting success: the judge's first read is app/index.html, and a cover
// shot must be present. Fail loudly here rather than handing in an output dir that looks fine but is missing
// either, since a silent partial copy would only surface at scoring time.
const appIndex = join(out, 'app', 'index.html');
if (!existsSync(appIndex)) throw new Error(`handoff incomplete: ${appIndex} missing`);
const shots = readdirSync(join(out, 'screenshots')).filter(
  (name) => statSync(join(out, 'screenshots', name)).isFile() && /\.(png|jpe?g)$/i.test(name),
);
if (shots.length === 0) throw new Error(`handoff incomplete: no screenshot in ${join(out, 'screenshots')}`);
console.log(
  `DealHound handed in: ${out} — dossier.json ${readFileSync(dossierPath).length} bytes, app/index.html present, ${shots.length} screenshot(s)`,
);
