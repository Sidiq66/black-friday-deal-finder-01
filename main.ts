// Deal Beacon's hand-in (Node 22, standard library only): the site lives in
// app/ beside this file — plain static files, its deals in its own data.js,
// nothing loaded over the network — and screenshots/ holds real renders of it.
// This program hands both in: it copies app/ and screenshots/ into the
// grader's output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads. vendor/
// makefun-frontend.ts stays exactly as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and the two must match byte for byte.
//
// Run outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The whole site goes over as it stands: every file under app/ (the pages,
// the styles, the scripts and the deal data), and every screenshot beside it.
// Nothing is generated or rewritten on the way — what the browser rendered in
// testing is what the grader receives.
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The dossier is built from the copied output, not from the source tree, so
// it describes exactly what was handed in. The caps mirror the scorer's own:
// at most 4 screenshots of 256 KiB each, app/ within 993 files and 16 MiB,
// and the dossier text within 160 KiB — an entry past any of them is refused,
// so the build refuses first, here, with the library's own words.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
