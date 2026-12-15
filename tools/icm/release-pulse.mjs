import { readFileSync } from 'node:fs';

function text(value) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Expected non-empty text');
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function diagram({ map, change, steps }, parts) {
  if (map === undefined && change === undefined && steps === undefined) return '';
  if (!Array.isArray(map) || new Set(map).size !== map.length || !map.includes(change)
      || !Array.isArray(steps) || !steps.length) throw Error('Invalid map, change or steps');

  const nodes = map.map(key => {
    text(key);
    if (!Object.hasOwn(parts, key) || !Array.isArray(parts[key]) || parts[key].length !== 3)
      throw Error(`Missing or invalid part: ${key}`);
    return parts[key].map(text);
  });
  const contacts = map.map(() => new Set());
  const messages = steps.map((step, index) => {
    if (!Array.isArray(step) || step.length !== 3) throw Error('Invalid step');
    const [sender, receiver, label] = step;
    const a = map.indexOf(sender);
    const b = map.indexOf(receiver);
    if (a < 0 || b < 0 || a === b) throw Error(`Expected two distinct mapped parts at step ${index + 1}`);
    contacts[a].add(b);
    const left = Math.min(a, b) * 2 + 2;
    const right = Math.max(a, b) * 2 + 2;
    return `<div class="message ${a < b ? 'right' : 'left'}"
      style="grid-column:${left}/${right};grid-row:${index + 2}">
      <span class="sr">${nodes[a][0]} to ${nodes[b][0]}</span>
      ${index + 1} · ${text(label)}</div>`;
  });
  const cards = nodes.map(([name, role, path], i) => {
    const targets = [...contacts[i]].map(j => nodes[j][0]);
    const changed = map[i] === change;
    return `<div class="part ${changed ? 'changed' : ''}">
      <small>${changed ? 'Changes here' : 'Part ' + (i + 1)}</small>
      <b>${name}</b><code>${path}</code>${role}
      ${targets.length ? `<footer>→ ${targets.join(', ')}</footer>` : ''}
    </div>`;
  });
  return `<h2>How it works</h2><h3>Code map</h3>
    <div class="cards">${cards.join('')}</div>
    <h3>Step by step</h3>
    <div class="scroll" tabindex="0" role="region" aria-label="Sequence diagram">
      <div class="sequence" style="grid-template-columns:repeat(${map.length * 2}, minmax(92px, 1fr))">
        ${nodes.map(([name], i) => `<b style="grid-column:${2*i+1}/span 2;grid-row:1">${name}</b>
          <i style="grid-column:${2*i+2};grid-row:2/${steps.length+2}"></i>`).join('')}
        ${messages.join('')}
      </div>
    </div>`;
}

function render({ release, snapshot, parts, rows }) {
  if (!Array.isArray(rows) || !rows.length) throw Error('Expected release rows');
  const ids = new Set();
  const calls = rows.filter(row => row.question !== undefined);
  const items = rows.map((row, index) => {
    const { id, title, state, source, after, check, question } = row;
    if (ids.has(id) || !Array.isArray(after) || after.some(key => !ids.has(key)))
      throw Error(`Duplicate row or invalid prerequisite: ${id}`);
    ids.add(id);
    const call = question !== undefined;
    return `<details ${index === 0 ? 'open' : ''} class="${call ? 'call' : ''}">
      <summary><strong>${text(id)}</strong> ${text(title)}
        <span>${text(state)}${call ? ' · Needs you' : ''}</span></summary>
      <article>
        <small>${text(source)}${after.length ? ' · After ' + after.map(text).join(', ') : ''}</small>
        ${call ? `<aside>${text(question)}</aside>` : ''}
        <p><b>Check</b> · ${text(check)}</p>
        ${diagram(row, parts)}
      </article></details>`;
  });
  const css = readFileSync(new URL('./release-pulse.css', import.meta.url), 'utf8');
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Release pulse · ${text(release)}</title><style>${css}</style>
    <main><header>Release pulse</header><h1>${text(release)}</h1>
    <p>${text(snapshot)}</p>
    <nav>${rows.length} items
      <label><input type="checkbox" ${calls.length ? '' : 'disabled'}> Needs you only (${calls.length})</label>
    </nav>${items.join('')}</main></html>`;
}

console.log(render(JSON.parse(readFileSync(process.argv[2], 'utf8'))));
