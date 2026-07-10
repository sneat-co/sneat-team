// Build the Sneat.team app and vendor its fresh dist into the sneat.team-website
// repo's `app-dist/` (the committed bundle its Cloudflare Worker root-mounts).
//
// The website repo (sneat-co/sneat.team-website) keeps the app as a COMMITTED
// `app-dist/` so its `pnpm build` is reproducible in CI without a cross-repo
// checkout (see that repo's scripts/assemble-app.mjs). This script is the
// SOURCE OF TRUTH for that bundle: it produces app-dist from THIS repo
// (sneat-co/sneat-team, project `team-app`) — no longer from sneat-apps.
//
// Usage (run from the `frontend/` dir, or anywhere with an explicit dest):
//   node scripts/vendor-app-dist.mjs [destAppDist]
//   pnpm vendor:app-dist                      # uses the default dest
//
//   destAppDist  target app-dist/ dir in a sibling sneat.team-website checkout.
//                Default: ../../../sneat.team-website/app-dist
//                (relative to this frontend/ dir: repo-root/../sneat.team-website)
//                Override with the arg or the SNEAT_WEBSITE_APP_DIST env var.
//
// The dest is refreshed CLEANLY (delete-then-copy) so stale hashed chunks and
// removed assets (e.g. the old assets/ and svg/ trees) never linger.
import { execFileSync } from 'node:child_process';
import { cp, rm, mkdir, access, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(scriptDir, '..'); // .../sneat-team/frontend
const buildOut = resolve(frontendDir, 'dist/apps/team-app/browser');

// Default dest: a sibling sneat.team-website checkout next to the sneat-team repo.
// frontendDir is <repo>/frontend, so the repo's parent is resolve(frontendDir, '../..').
const defaultDest = resolve(frontendDir, '../../sneat.team-website/app-dist');
const dest = resolve(
  process.argv[2] || process.env.SNEAT_WEBSITE_APP_DIST || defaultDest,
);

console.log('[vendor-app-dist] building team-app (production)…');
execFileSync('pnpm', ['nx', 'build', 'team-app', '--configuration=production'], {
  cwd: frontendDir,
  stdio: 'inherit',
});

// Sanity-check the build produced the SPA shell the worker root-mounts.
try {
  await access(`${buildOut}/index.html`);
} catch {
  console.error(
    `[vendor-app-dist] build did not produce ${buildOut}/index.html — aborting.`,
  );
  process.exit(1);
}

// The dest must live inside a real sneat.team-website checkout. Refuse to write
// somewhere unexpected (e.g. a typo'd path) by requiring its parent to exist.
const destParent = dirname(dest);
try {
  await access(destParent);
} catch {
  console.error(
    `[vendor-app-dist] destination parent ${destParent} does not exist.\n` +
      `Point this at a sneat.team-website checkout: ` +
      `node scripts/vendor-app-dist.mjs /path/to/sneat.team-website/app-dist`,
  );
  process.exit(1);
}

console.log(`[vendor-app-dist] refreshing ${dest} (delete-then-copy)…`);
await rm(dest, { recursive: true, force: true });
await mkdir(dest, { recursive: true });
await cp(buildOut, dest, { recursive: true });

const files = await readdir(dest);
console.log(
  `[vendor-app-dist] vendored ${files.length} entries into ${dest}.\n` +
    `Next: in the sneat.team-website checkout, review & commit app-dist/, ` +
    `then push (CI runs \`pnpm build\` -> assemble-app.mjs -> deploy).`,
);
