import { linkSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

function requireAt(valid, path, reason) {
  if (!valid) throw Error(`${path}: ${reason}`);
}

function text(value, path) {
  requireAt(typeof value === 'string' && value.trim(), path, 'expected non-empty text');
}

function list(value, path, min = 0) {
  requireAt(Array.isArray(value) && value.length >= min, path, `expected an array with at least ${min} entries`);
}

function fields(obj, path, strings, extra = []) {
  requireAt(obj && typeof obj === 'object' && !Array.isArray(obj), path, 'expected an object');
  for (const key of Object.keys(obj)) {
    requireAt(strings.includes(key) || extra.includes(key), path + '.' + key, 'unknown field');
  }
  for (const key of strings) text(obj[key], path + '.' + key);
}

function references(values, path, known) {
  list(values, path);
  for (const key of values) requireAt(known.has(key), path, `unknown or forward reference ${key}`);
  requireAt(new Set(values).size === values.length, path, 'duplicate reference');
}

function decision(row, path) {
  if (row.ways !== undefined || row.ladder !== undefined) {
    list(row.ways, path + '.ways', 3);
    requireAt(row.ways.length === 3, path + '.ways', 'expected three options');
    row.ways.forEach((way, i) => fields(way, path + '.ways[' + i + ']', ['option', 'cost']));
    fields(row.pick, path + '.pick', ['option', 'why']);
    const names = new Set(row.ways.map(way => way.option));
    requireAt(names.size === 3 && names.has(row.pick.option), path + '.pick.option', 'choose one of three distinct options');
  } else {
    requireAt(row.pick === undefined, path + '.pick', 'requires ways');
  }
  if (row.ladder !== undefined) {
    fields(row.ladder, path + '.ladder', ['question', 'stakes', 'waiting', 'undo', 'prior', 'people', 'scope']);
  }
}

function trace(flow, path, parts) {
  fields(flow, path, ['cause', 'fix', 'visible'], ['also', 'paths']);
  const roles = ['cause', 'fix', 'visible'];
  for (const role of roles) requireAt(parts.has(flow[role]), path + '.' + role, 'unknown part');
  references(flow.also, path + '.also', parts);
  const mapped = new Set([...roles.map(role => flow[role]), ...flow.also]);
  const seen = new Set();
  list(flow.paths, path + '.paths', 1);
  flow.paths.forEach((route, i) => {
    const at = path + '.paths[' + i + ']';
    fields(route, at, ['when', 'kind', 'label'], ['steps']);
    requireAt(['today', 'after'].includes(route.when), at + '.when', 'expected today or after');
    requireAt(['normal', 'failure', 'alternative'].includes(route.kind), at + '.kind', 'unknown path kind');
    list(route.steps, at + '.steps', 1);
    const reached = new Set();
    route.steps.forEach((step, j) => {
      const here = at + '.steps[' + j + ']';
      list(step, here, 3);
      requireAt(step.length === 3 && step[0] !== step[1], here, 'expected distinct sender, receiver and a message');
      text(step[2], here + '[2]');
      requireAt(!j || reached.has(step[0]), here, 'sender is disconnected from earlier steps');
      for (const key of step.slice(0, 2)) {
        requireAt(mapped.has(key), here, `unmapped part ${key}`);
        requireAt(parts.get(key)[route.when] !== null, here, `${key} absent in ${route.when}`);
        reached.add(key);
        seen.add(key);
      }
    });
  });
  for (const role of roles) requireAt(seen.has(flow[role]), path + '.' + role, 'part missing from sequences');
  for (const key of flow.also) requireAt(seen.has(key), path + '.also', `${key} missing from sequences`);
}

function validate(data) {
  fields(data, 'pulse', ['release', 'snapshot'], ['parts', 'rows']);
  list(data.parts, 'parts');
  const parts = new Map();
  data.parts.forEach((part, i) => {
    const at = 'parts[' + i + ']';
    fields(part, at, ['id', 'name', 'group', 'file'], ['today', 'after']);
    requireAt(!parts.has(part.id), at + '.id', 'duplicate part');
    for (const when of ['today', 'after']) if (part[when] !== null) text(part[when], at + '.' + when);
    requireAt(part.today || part.after, at, 'part absent in both views');
    parts.set(part.id, part);
  });
  list(data.rows, 'rows', 1);
  const ids = new Set();
  data.rows.forEach((row, i) => {
    const at = `rows[${i}] (${row?.id ?? '?'})`;
    fields(row, at, ['id', 'title', 'state', 'source', 'problem', 'cause', 'fix', 'check'],
      ['after', 'chain', 'unknowns', 'ways', 'pick', 'ladder', 'trace']);
    requireAt(!ids.has(row.id), at + '.id', 'duplicate row');
    references(row.after, at + '.after', ids);
    ids.add(row.id);
    for (const key of ['chain', 'unknowns']) {
      list(row[key], at + '.' + key, key === 'chain' ? 1 : 0);
      row[key].forEach((item, j) => text(item, at + '.' + key + '[' + j + ']'));
    }
    decision(row, at);
    if (row.trace !== undefined) trace(row.trace, at + '.trace', parts);
  });
}

function render(data) {
  validate(data);
  const asset = name => readFileSync(new URL(name, import.meta.url), 'utf8');
  // Escape the HTML parser's script delimiter before embedding untrusted JSON.
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Release pulse</title><style>${asset('release-pulse.css')}</style>
<main><noscript>Enable JavaScript to explore this local release.</noscript></main>
<script type="application/json" id="pulse">${json}</script>
<script>${asset('release-pulse-view.js')}</script></html>`;
}

try {
  const [input, output, ...extra] = process.argv.slice(2);
  if (!input || !output || extra.length) throw Error('Usage: node tools/icm/release-pulse.mjs input.json new-output.html');
  const html = render(JSON.parse(readFileSync(input, 'utf8')));
  // Publish only a complete file. Never replace a previous snapshot or the input.
  const temp = output + '.' + randomUUID();
  try {
    writeFileSync(temp, html, { flag: 'wx', mode: 0o600 });
    linkSync(temp, output);
  } finally {
    rmSync(temp, { force: true });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
