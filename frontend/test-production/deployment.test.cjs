const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync, existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { chromium } = require('@playwright/test');

const root = resolve(__dirname, '../..');
const env = (database, extra = {}) => ({
  ...process.env, NODE_ENV: 'production', APP_HOST: '127.0.0.1', APP_PORT: '0',
  APP_DB_PATH: database, APP_ALLOW_CONTAINER_BIND: '0', ...extra
});

function start(database) {
  const child = spawn(process.execPath, [join(root, 'backend/index.js')], {
    cwd: tmpdir(), env: env(database), stdio: ['ignore', 'pipe', 'pipe']
  });
  const exited = new Promise(resolve => child.once('exit', (code, signal) => resolve({ code, signal })));
  let output = '';
  const ready = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Production startup timed out')), 20000);
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/running on http:\/\/127\.0\.0\.1:(\d+)/);
      if (match) { clearTimeout(timeout); resolve('http://127.0.0.1:' + match[1]); }
    });
    child.stderr.on('data', chunk => { output += chunk; });
    child.once('error', error => { clearTimeout(timeout); reject(error); });
    child.once('exit', code => { clearTimeout(timeout); reject(new Error('Production startup failed: ' + code + '\n' + output)); });
  });
  return {
    ready,
    async stop() {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
      const timeout = setTimeout(() => child.kill('SIGKILL'), 15000);
      try { assert.deepEqual(await exited, { code: 0, signal: null }); }
      finally { clearTimeout(timeout); }
    }
  };
}

async function post(base, route, body) {
  return fetch(base + '/api/' + route, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
}

test('optimized single-origin deployment serves the real UI, enforces CSP, and persists records across restarts', { timeout: 60000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'capstone-production-'));
  const database = join(dir, 'data', 'school.sqlite');
  let server, browser;
  try {
    server = start(database);
    let base = await server.ready;
    assert.equal((await fetch(base + '/api/health')).status, 200);
    assert.deepEqual(await (await fetch(base + '/api/listStudents')).json(), []);
    const response = await post(base, 'addStudent', { id: 1234, name: 'Production Demo', age: 21, hometown: 'Galle' });
    assert.equal(response.status, 200);
    assert.equal((await fetch(base + '/api/dbinitialize')).status, 404);
    assert.equal((await fetch(base + '/test/dbinitialize')).status, 404);
    assert.equal((await fetch(base + '/missing.js')).status, 404);
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (/content security policy|violates.*directive/i.test(message.text())) errors.push(message.text()); });
    await page.goto(base + '/student');
    await page.getByText('Production Demo', { exact: true }).waitFor();
    const heading = page.getByRole('heading', { name: 'Students', exact: true });
    assert.ok(await heading.isVisible());
    // The optimized global stylesheet must actually be applied under CSP.
    assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(244, 247, 251)');
    await page.getByRole('button', { name: 'Edit Production Demo' }).click();
    await page.getByLabel('Hometown').fill('Colombo');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Student updated successfully.').waitFor();
    assert.deepEqual(errors, []);
    await browser.close(); browser = null;

    await server.stop(); server = null;
    assert.ok(existsSync(database));
    server = start(database);
    base = await server.ready;
    assert.deepEqual(await (await post(base, 'getStudentInfo', { id: 1234 })).json(),
      [{ id: 1234, name: 'Production Demo', age: 21, hometown: 'Colombo' }]);
  } finally {
    try { if (browser) await browser.close(); }
    finally {
      try { if (server) await server.stop(); }
      finally { rmSync(dir, { recursive: true, force: true }); }
    }
  }
});

test('explicit sample initialization refuses to overwrite existing database and migrations preserve data', { timeout: 30000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'capstone-demo-'));
  const database = join(dir, 'school.sqlite');
  const runtime = env(database, { NODE_ENV: 'development' });
  let server;
  try {
    execFileSync(process.execPath, [join(root, 'scripts/init-demo.cjs')], { cwd: tmpdir(), env: runtime, stdio: 'pipe' });
    server = start(database);
    let base = await server.ready;
    const rows = await (await fetch(base + '/api/listTeachers')).json();
    assert.equal(rows.length, 3);
    assert.equal((await post(base, 'editTeacher', { ...rows[0], name: 'Preserved Demo' })).status, 200);
    await server.stop(); server = null;
    assert.throws(() => execFileSync(process.execPath, [join(root, 'scripts/init-demo.cjs')],
      { cwd: tmpdir(), env: runtime, stdio: 'pipe' }), /existing data is never overwritten/i);
    execFileSync(process.execPath, [join(root, 'node_modules/knex/bin/cli.js'), 'migrate:latest', '--knexfile', join(root, 'knexfile.js')],
      { cwd: root, env: runtime, stdio: 'pipe' });
    server = start(database); base = await server.ready;
    const result = await (await post(base, 'getTeacherInfo', { id: rows[0].id })).json();
    assert.equal(result[0].name, 'Preserved Demo');
  } finally {
    try { if (server) await server.stop(); }
    finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test('unsafe startup configuration fails without creating a database', () => {
  const dir = mkdtempSync(join(tmpdir(), 'capstone-invalid-'));
  const database = join(dir, 'school.sqlite');
  try {
    assert.throws(() => execFileSync(process.execPath, [join(root, 'backend/index.js')], {
      cwd: tmpdir(), env: env(database, { APP_HOST: '0.0.0.0' }), stdio: 'pipe'
    }), /configuration or startup failed/i);
    assert.equal(existsSync(database), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
