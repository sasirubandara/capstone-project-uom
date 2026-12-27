// Inspect committed lockfile metadata without changing npm's warning behavior.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const lockfiles = ['package-lock.json', 'frontend/package-lock.json'];

// Angular 22.3.2 pins rolldown-plugin-dts 0.30.1 and Rolldown 1.3.1.
// Remove this tracked exception once Angular ships a compatible replacement.
const tracked = 'frontend/package-lock.json:node_modules/dts-resolver@3.0.0';

function checkDeprecations(readLockfile, report = console.log) {
  let ok = true;
  for (const file of lockfiles) {
    const lock = readLockfile(file);
    for (const [path, entry] of Object.entries(lock.packages)) {
      if (!entry.deprecated) continue;
      const id = `${file}:${path}@${entry.version}`;
      if (id === tracked) {
        report(`Tracked upstream deprecation: ${id} — ${entry.deprecated}`);
      } else {
        report(`Unexpected deprecated dependency: ${id} — ${entry.deprecated}`);
        ok = false;
      }
    }
  }
  return ok;
}

if (require.main === module) {
  const ok = checkDeprecations(file => JSON.parse(readFileSync(join(root, file), 'utf8')));
  if (ok) console.log('No untracked deprecations in committed lockfiles.');
  process.exitCode = ok ? 0 : 1;
}
module.exports = { checkDeprecations };
