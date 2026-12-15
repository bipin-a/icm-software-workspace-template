import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const example = new URL('./fixtures/release-pulse.json', import.meta.url);
const cli = fileURLToPath(new URL('../release-pulse.mjs', import.meta.url));

function render(t, edit) {
  const data = JSON.parse(readFileSync(example, 'utf8'));
  edit(data);
  const dir = mkdtempSync(join(tmpdir(), 'release-pulse-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const input = join(dir, 'release.json');
  writeFileSync(input, JSON.stringify(data));
  return spawnSync(process.execPath, [cli, input], { encoding: 'utf8' });
}

test('render the release and keep message text inert', t => {
  const result = render(t, data => {
    data.rows[0].steps[0][2] = '<script>alert(1)</script>';
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Needs you only \(1\)/);
  assert.match(result.stdout, /server\/search.ts/);
  assert.match(result.stdout, /&lt;script&gt;/);
  assert.doesNotMatch(result.stdout, /<script>/);
});

test('reject a sequence with a missing participant before emitting a partial view', t => {
  const result = render(t, data => { data.rows[1].map.pop(); });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /distinct mapped parts/);
  assert.equal(result.stdout, '');
});

test('a dependency cannot silently point forward or form a cycle', t => {
  const result = render(t, data => { data.rows[0].after = ['02']; });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /invalid prerequisite/);
});
