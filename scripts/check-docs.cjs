// Guard maintained documentation, the integrated release version and the
// separation of external course references from the portfolio source tree.
const assert = require('node:assert/strict');
const { existsSync, readFileSync, statSync } = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const documents = [
  'README.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'NOTICE.md', 'docs/README.md',
  'docs/api.md', 'docs/architecture.md', 'docs/deployment.md', 'docs/engineering.md',
  'docs/release.md', 'frontend/README.md'
];
const read = file => readFileSync(path.join(root, file), 'utf8');

function markdown(file) {
  return read(file).replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
}

function slug(heading) {
  return heading.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}

for (const file of documents) {
  const content = markdown(file);
  for (const match of content.matchAll(/\]\(([^\s)]+)\)/g)) {
    const href = match[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
    const [relative, fragment] = href.split('#');
    const destination = relative ? path.resolve(root, path.dirname(file), decodeURIComponent(relative)) : path.join(root, file);
    assert.ok(destination === root || destination.startsWith(root + path.sep), file + ': link outside repository: ' + href);
    assert.ok(existsSync(destination), file + ': missing link: ' + href);
    if (fragment && statSync(destination).isFile() && destination.endsWith('.md')) {
      const headings = markdown(path.relative(root, destination)).matchAll(/^#{1,6}\s+(.+)$/gm);
      assert.ok([...headings].some(heading => slug(heading[1]) === decodeURIComponent(fragment)), file + ': missing heading: ' + href);
    }
  }
}

// The original copied coursework and archived grading files must not return.
for (const removed of ['docs/chapters', 'docs/tasks', '.github/classroom', 'backend/seeds/dummyData.js']) {
  assert.ok(!existsSync(path.join(root, removed)), 'Course material must be referenced externally: ' + removed);
}
const courseIndex = read('docs/README.md');
const upstream = 'https://github.com/OpenUOM/Capstone-Project-Tasks/blob/main/';
for (const reference of [
  'docs/README.md', 'docs/chapters/setting-up-the-environment.md',
  'docs/chapters/implementing-the-backend.md', 'docs/chapters/implementing-the-frontend.md',
  'docs/chapters/project-tasks.md', 'docs/tasks/backend-tasks.md', 'docs/tasks/frontend-tasks.md'
]) assert.ok(courseIndex.includes(upstream + reference), 'Missing official course reference: ' + reference);

for (const directory of ['', 'frontend']) {
  const manifest = JSON.parse(read(path.join(directory, 'package.json')));
  const lock = JSON.parse(read(path.join(directory, 'package-lock.json')));
  assert.equal(manifest.private, true, directory + ': private package required');
  assert.equal(lock.version, manifest.version);
  assert.equal(lock.packages[''].version, manifest.version);
  assert.equal(lock.packages[''].name, manifest.name);
}
const backend = JSON.parse(read('package.json'));
const frontend = JSON.parse(read('frontend/package.json'));
assert.equal(backend.version, frontend.version, 'Integrated release versions differ');
assert.ok(read('CHANGELOG.md').includes('v' + backend.version), 'Changelog is missing the current release version');
assert.ok(read('docs/release.md').includes('v' + backend.version), 'Release checklist is missing the current version');

for (const file of ['student-directory.png', 'student-editor.png', 'mobile-editor.png']) {
  const png = readFileSync(path.join(root, 'docs/screenshots', file));
  assert.ok(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), file + ': not a PNG');
  assert.ok(png.readUInt32BE(16) > 0 && png.readUInt32BE(20) > 0, file + ': invalid dimensions');
}

console.log('Release documentation, local links, screenshot files, package versions and external course references verified.');
