import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const requiredFiles = [
  'apps-script/code.js',
  'apps-script/index.html',
  'apps-script/appsscript.json',
  'site/index.html'
];

test('release source is integrated before staging can be accepted', () => {
  const missing = requiredFiles.filter((file) => !existsSync(file));
  assert.deepEqual(
    missing,
    [],
    `Complete Share It source is not integrated. Missing: ${missing.join(', ')}`
  );

  assert.ok(
    statSync('site/index.html').size > 10_000,
    'site/index.html is still a placeholder; commit the complete browser UI.'
  );

  const ui = readFileSync('site/index.html', 'utf8');
  assert.ok(
    !/GANTI-DENGAN|GANTI_DENGAN|YOUR_(API|WORKER)_URL|example\.workers\.dev/i.test(ui),
    'Browser UI still contains a placeholder API endpoint.'
  );

  const manifest = JSON.parse(readFileSync('apps-script/appsscript.json', 'utf8'));
  assert.ok(manifest.timeZone, 'Apps Script manifest must declare timeZone.');
});
