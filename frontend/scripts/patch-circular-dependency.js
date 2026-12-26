// Angular 10 pins circular-dependency-plugin 5.2.0, which calls Node's
// deprecated util._extend. Remove this patch when upgrading the builder.
const fs = require('fs');
const path = require('path');

function patchCircularDependencyPlugin() {
  const builder = path.resolve(__dirname, '../node_modules/@angular-devkit/build-angular');
  if (!fs.existsSync(builder)) return; // Development dependencies were omitted.

  const entry = require.resolve('circular-dependency-plugin', { paths: [builder] });
  const { version } = require(path.join(path.dirname(entry), 'package.json'));
  if (version !== '5.2.0') return;

  const source = fs.readFileSync(entry, 'utf8');
  const original = "let extend = require('util')._extend";
  const replacement = 'let extend = Object.assign';
  if (source.includes(replacement)) return;
  if (!source.includes(original)) {
    throw new Error('Unexpected circular-dependency-plugin source. Review the compatibility patch.');
  }
  fs.writeFileSync(entry, source.replace(original, replacement));
}

patchCircularDependencyPlugin();
