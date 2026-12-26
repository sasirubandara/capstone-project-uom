const { join } = require('node:path');
const { run } = require('./npm.cjs');

const root = join(__dirname, '..');
const frontend = join(root, 'frontend');
for (const [cwd, commands] of [
  [root, ['ci', 'audit', 'ls --depth=0', 'test']],
  [frontend, ['ci', 'audit', 'ls --depth=0', 'run lint', 'test',
    'run build -- --configuration production', 'run e2e']]
]) {
  for (const command of commands) {
    console.log(`\n[${cwd === root ? 'backend' : 'frontend'}] npm ${command}`);
    const status = run(command.split(' '), cwd);
    if (status) process.exit(status);
  }
}
