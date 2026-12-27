const { defineConfig } = require('@playwright/test');

// Playwright forces color in workers. Use a single color setting for its child processes.
if (process.env.NO_COLOR) {
  delete process.env.NO_COLOR;
  process.env.FORCE_COLOR = "0";
}
module.exports = defineConfig({
  testDir: './test',
  forbidOnly: !!process.env.CI,
  workers: 1, // All scenarios share the in-memory test database.
  use: {
    baseURL: 'http://127.0.0.1:4401',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  },
  webServer: [
    {
      command: 'node ../backend/index.js',
      env: { NODE_ENV: 'test' },
      port: 3000
    },
    {
      command: 'npm start -- --configuration=test --host=127.0.0.1 --port=4401',
      url: 'http://127.0.0.1:4401',
      timeout: 180000
    }
  ]
});
