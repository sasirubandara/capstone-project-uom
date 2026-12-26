const { test } = require('node:test');
const assert = require('node:assert/strict');
const { npmEnvironment } = require('./npm.cjs');

test('preserves the supported proxy, bypass list and logging settings', () => {
  const supported = {
    npm_config_proxy: 'http://example.org:8080',
    HTTPS_PROXY: 'http://example.org:8081',
    NO_PROXY: 'localhost',
    npm_config_loglevel: 'notice'
  };
  const source = Object.freeze({
    ...supported,
    npm_config_http_proxy: 'http://unused.example',
    NPM_CONFIG_HTTP_PROXY: 'http://unused.example'
  });
  assert.deepEqual(npmEnvironment(source), supported);
});

test('translates an unsupported proxy alias when no npm proxy is set', () => {
  const proxy = 'http://example.org:8080';
  for (const key of ['npm_config_http_proxy', 'NPM_CONFIG_HTTP_PROXY']) {
    assert.deepEqual(npmEnvironment({ [key]: proxy }), { npm_config_proxy: proxy });
  }
});

test('does not add proxy settings to an unconfigured environment', () => {
  assert.deepEqual(npmEnvironment({}), {});
});
