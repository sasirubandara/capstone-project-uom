// CI deployment smoke test. A unique Compose project ensures cleanup never
// removes the developer's normal container or persistent volume.
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { join } = require('node:path');

const project = 'capstone-ci-' + process.pid;
const cwd = join(__dirname, '..');
const env = { ...process.env, DEMO_PORT: '18080' };

function compose(args, capture = false) {
  return execFileSync('docker', ['compose', '-p', project, ...args], {
    cwd, env, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit'
  });
}

async function main() {
  const base = 'http://127.0.0.1:18080';
  const record = { id: 9876, name: 'Container Demo', age: 30 };
  // Each probe uses a fresh connection. The same published port belongs to
  // a different process after recreation; a pooled socket may be stale.
  async function probe(path, options = {}) {
    const response = await fetch(base + path, {
      ...options,
      headers: { Connection: 'close', ...options.headers },
      signal: AbortSignal.timeout(5000)
    });
    return { status: response.status, body: await response.text() };
  }
  try {
    compose(['config', '--quiet']);
    compose(['up', '-d', '--build', '--wait', '--wait-timeout', '90']);
    assert.equal(compose(['port', 'app', '8080'], true).trim(), '127.0.0.1:18080');
    assert.notEqual(compose(['exec', '-T', 'app', 'id', '-u'], true).trim(), '0');
    assert.deepEqual(JSON.parse((await probe('/api/health')).body), { status: 'ok' });
    assert.match((await probe('/')).body, /<app-root>/);
    assert.equal((await probe('/api/dbinitialize')).status, 404);
    assert.equal((await probe('/api/addTeacher', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record)
    })).status, 200);
    compose(['down']); // Preserve the named volume across container removal.
    compose(['up', '-d', '--wait', '--wait-timeout', '90']);
    assert.deepEqual(JSON.parse((await probe('/api/listTeachers')).body), [record]);
    console.log('Container smoke checks passed: healthy, loopback-published, non-root, persistent.');
  } catch (error) {
    try { compose(['logs', '--tail', '50']); } catch { /* preserve original failure */ }
    throw error;
  } finally {
    compose(['down', '--volumes', '--remove-orphans']);
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
