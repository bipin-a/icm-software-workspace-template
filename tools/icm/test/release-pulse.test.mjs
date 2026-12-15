import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const example = new URL('./fixtures/release-pulse.json', import.meta.url);
const cli = fileURLToPath(new URL('../release-pulse.mjs', import.meta.url));

function fixture(t) {
  const data = JSON.parse(readFileSync(example, 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), 'release-pulse-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const input = join(dir, 'release.json');
  const output = join(dir, 'release.html');
  function run() {
    writeFileSync(input, JSON.stringify(data));
    return spawnSync(process.execPath, [cli, input, output], { encoding: 'utf8' });
  }
  return { data, dir, output, run };
}

test('embed the example without letting a message close the JSON script', t => {
  const { data, output, run } = fixture(t);
  data.rows[0].trace.paths[0].steps[0][2] = '</script><script>alert(1)</script>';
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(output, 'utf8');
  assert.doesNotMatch(html, /<script>alert/);
  assert.deepEqual(JSON.parse(html.match(/id="pulse">(.+?)<\/script>/)[1]), data);
});

test('never replace an existing snapshot or leave temporary output', t => {
  const { dir, output, run } = fixture(t);
  writeFileSync(output, 'earlier release');
  assert.notEqual(run().status, 0);
  assert.equal(readFileSync(output, 'utf8'), 'earlier release');
  assert.deepEqual(readdirSync(dir).sort(), ['release.html', 'release.json']);
});

for (const [name, edit, field] of [
  ['misspelled decision', row => { row.queston = 'Missing?'; }, 'queston'],
  ['misspelled ladder field', row => { row.ladder.queston = 'What?'; }, 'ladder.queston'],
  ['missing decision scope', row => { delete row.ladder.scope; }, 'ladder.scope'],
  ['incomplete options', row => row.ways.pop(), 'ways'],
  ['unknown pick', row => { row.pick.option = 'Other'; }, 'pick.option'],
  ['untraced fix', row => { row.trace.fix = 'store'; }, 'trace.fix'],
  ['part absent today', row => { row.trace.paths[0].steps[0][1] = 'warning'; }, 'trace.paths[0].steps[0]'],
  ['disconnected branch', row => { row.trace.paths[0].steps[1][0] = 'api'; }, 'trace.paths[0].steps[1]'],
  ['cyclic dependency', row => { row.after = ['D']; }, 'after']
]) {
  test('reject ' + name + ' with the row and field before creating output', t => {
    const { data, dir, run } = fixture(t);
    edit(data.rows[1]);
    const result = run();
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.includes('rows[1] (B).' + field), result.stderr);
    assert.deepEqual(readdirSync(dir), ['release.json']);
  });
}
