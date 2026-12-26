// Normalize the child environment before npm reads its configuration.
const { spawnSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const { dirname, join } = require('node:path');

function npmEnvironment(source) {
  const env = { ...source };
  const aliases = Object.keys(env).filter(key => /^npm_config_http_proxy$/i.test(key));
  const proxy = env.npm_config_http_proxy || env.NPM_CONFIG_HTTP_PROXY || env[aliases[0]];
  if (proxy && !Object.keys(env).some(key => /^npm_config_proxy$/i.test(key))) {
    env.npm_config_proxy = proxy;
  }
  for (const key of aliases) delete env[key];
  return env;
}

function run(args, cwd = process.cwd()) {
  const env = npmEnvironment(process.env);
  const windows = process.platform === 'win32';
  const cli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (windows && !existsSync(cli)) throw new Error('Expected npm alongside node.exe');
  const result = spawnSync(windows ? process.execPath : 'npm', windows ? [cli, ...args] : args,
    { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

if (require.main === module) process.exitCode = run(process.argv.slice(2));
module.exports = { npmEnvironment, run };
