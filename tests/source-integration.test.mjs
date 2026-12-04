import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const requiredFiles = [
  'apps-script/code.js',
  'apps-script/index.html',
  'apps-script/appsscript.json',
  'site/index.html'
];

test('complete Share It source is integrated before staging can be accepted', () => {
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
    !/GANTI-DENGAN|GANTI_DENGAN|YOUR_(API|WORKER)_URL|example\\.workers\\.dev/i.test(ui),
    'Browser UI still contains a placeholder API endpoint.'
  );
  assert.ok(
    !/google\\.script\\.run/.test(ui),
    'Static Pages UI still calls google.script.run; migrate it to the Worker adapter.'
  );
  assert.match(ui, /https:\\/\\//, 'Browser UI must use a configured HTTPS API endpoint.');

  const backend = readFileSync('apps-script/code.js', 'utf8');
  for (const method of ['doPost', 'getCurrentUser', 'createKajian', 'updateKajian', 'deleteKajian']) {
    assert.match(
      backend,
      new RegExp('function\\s+' + method + '\\\\s*\\\\('),
      `Apps Script backend is missing required API function: ${method}`
    );
  }

  const manifest = JSON.parse(readFileSync('apps-script/appsscript.json', 'utf8'));
  assert.ok(manifest.timeZone, 'Apps Script manifest must declare timeZone.');
  assert.notEqual(
    manifest.webapp?.access,
    'ANYONE_ANONYMOUS',
    'Anonymous Apps Script access is not accepted for the authenticated staging API.'
  );
});
