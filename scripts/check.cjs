const { join } = require('node:path');
const { run } = require('./npm.cjs');
const { spawnSync } = require('node:child_process');

const root = join(__dirname, '..');
const frontend = join(root, 'frontend');
const docs = spawnSync(process.execPath, [join(__dirname, 'check-docs.cjs')], { stdio: 'inherit' });
if (docs.error) throw docs.error;
if (docs.status !== 0) process.exit(docs.status ?? 1);
const deprecations = spawnSync(process.execPath, [join(__dirname, 'check-deprecations.cjs')], { stdio: 'inherit' });
if (deprecations.error) throw deprecations.error;
if (deprecations.status !== 0) process.exit(deprecations.status ?? 1);
for (const [cwd, commands] of [
  [root, ['ci', 'audit --audit-level=low', 'ls --all', 'run test:coverage']],
  [frontend, ['ci', 'audit --audit-level=low', 'ls --all', 'run lint', 'run test:coverage',
    'run build -- --configuration production', 'run e2e', 'run test:deployment']]
]) {
  for (const command of commands) {
    console.log(`\n[${cwd === root ? 'backend' : 'frontend'}] npm ${command}`);
    const status = run(command.split(' '), cwd);
    if (status) process.exit(status);
  }
}
