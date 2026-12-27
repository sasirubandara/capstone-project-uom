// Reproduce portfolio images from the optimized UI and a disposable database.
// Run from frontend after a production build: npm run screenshots
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { mkdirSync, mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { chromium } = require('@playwright/test');

const root = resolve(__dirname, '../..');
const output = join(root, 'docs/screenshots');
const work = mkdtempSync(join(tmpdir(), 'capstone-screenshots-'));
const child = spawn(process.execPath, [join(root, 'backend/index.js')], {
  cwd: work,
  env: { ...process.env, NODE_ENV: 'production', APP_HOST: '127.0.0.1',
    APP_PORT: '0', APP_DB_PATH: join(work, 'demo.sqlite'), APP_ALLOW_CONTAINER_BIND: '0' },
  stdio: ['ignore', 'pipe', 'pipe']
});
const exited = new Promise(resolve => child.once('exit', resolve));
let browser;

async function capture() {
  const origin = await new Promise((resolve, reject) => {
    let stdout = '';
    const timer = setTimeout(() => reject(new Error('Demo startup timed out')), 20000);
    child.stdout.on('data', data => {
      stdout += data;
      const address = stdout.match(/running on http:\/\/127\.0\.0\.1:(\d+)/);
      if (address) { clearTimeout(timer); resolve('http://127.0.0.1:' + address[1]); }
    });
    child.stderr.on('data', data => process.stderr.write(data));
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', () => { clearTimeout(timer); reject(new Error('Demo exited before startup')); });
  });

  // Deliberately fictitious records: no course fixtures or real personal data.
  for (const [id, name, age, hometown] of [
    [20001, 'Demo Student A', 12, 'Colombo'], [20002, 'Demo Student B', 11, 'Kandy'],
    [20003, 'Demo Student C', 13, 'Galle'], [20004, 'Demo Student D', 12, 'Matara'],
    [20005, 'Demo Student E', 14, 'Kurunegala']
  ]) {
    const response = await fetch(origin + '/api/addStudent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Connection: 'close' },
      body: JSON.stringify({ id, name, age, hometown })
    });
    assert.equal(response.status, 200);
    await response.text();
  }

  mkdirSync(output, { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1280, height: 880 }, deviceScaleFactor: 1 });
  await page.goto(origin + '/student');
  await page.getByText('Demo Student E', { exact: true }).waitFor();
  await page.screenshot({ path: join(output, 'student-directory.png'), animations: 'disabled', fullPage: true });
  await page.getByRole('button', { name: 'Edit Demo Student A' }).click();
  await page.getByLabel('Hometown').waitFor();
  await page.getByLabel('Full name').inputValue().then(name => assert.equal(name, 'Demo Student A'));
  await page.screenshot({ path: join(output, 'student-editor.png'), animations: 'disabled', fullPage: true });

  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(origin + '/editStudent?id=20001');
  await page.getByLabel('Full name').waitFor();
  assert.equal(await page.getByLabel('Full name').inputValue(), 'Demo Student A');
  await page.screenshot({ path: join(output, 'mobile-editor.png'), animations: 'disabled', fullPage: true });
}

capture().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  try { if (browser) await browser.close(); }
  finally {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
    const timer = setTimeout(() => child.kill('SIGKILL'), 15000);
    try { await exited; } finally { clearTimeout(timer); rmSync(work, { recursive: true, force: true }); }
  }
});
