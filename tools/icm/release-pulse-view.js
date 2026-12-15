// This script runs inside the generated file. Only numeric indexes enter attributes.
const { release, snapshot, parts, rows } = JSON.parse(document.querySelector('#pulse').textContent);
const byId = new Map(parts.map(part => [part.id, part]));
const calls = rows.filter(row => row.ladder);
const escapeText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const join = (items, render) => items.map(render).join('');
const group = (items, key) => [...Map.groupBy(items, key)];
const afterText = row => row.after.length ? 'After ' + row.after.map(escapeText).join(', ') : 'Independent';
const phases = { today: 'Today', after: 'After this release · proposed' };
let selected = rows[0];
let view = 'Table';
let when = selected.trace?.paths[0].when ?? 'today';
let onlyCalls = false;

function choose(row, label) {
  return `<button data-row="${rows.indexOf(row)}" aria-pressed="${row === selected}">${label}</button>`;
}

function card(row) {
  return choose(row, `<b>${escapeText(row.id)} · ${escapeText(row.title)}</b>
    <small>${afterText(row)}${row.ladder ? ' · Needs you' : ''}</small>`);
}

function graph(items) {
  const levels = new Map();
  for (const row of items) {
    levels.set(row.id, 1 + Math.max(0, ...row.after.map(id => levels.get(id) ?? 0)));
  }
  const columns = group(items, row => levels.get(row.id)).sort(([a], [b]) => a - b);
  return `<p>Follow prerequisites from left to right. Each card lists all prerequisites, including hidden rows.</p>
    <div class="scroll"><div class="network">${join(columns, ([, column]) =>
      `<div class="column">${join(column, card)}</div>`)}</div></div>`;
}

function plan(items) {
  if (view === 'Graph') return graph(items);
  if (view === 'Board') return `<div class="board">${join(group(items, row => row.state), ([state, column]) =>
    `<section><h3>${escapeText(state)} · ${column.length}</h3>${join(column, card)}</section>`)}</div>`;
  return `<div class="scroll"><table><thead><tr><th>Work</th><th>State</th><th>Depends on</th><th>Source</th></tr></thead>
    <tbody>${join(items, row => `<tr><td>${choose(row, escapeText(row.id + ' · ' + row.title))}
    ${row.ladder ? '<em>Needs you</em>' : ''}</td><td>${escapeText(row.state)}</td>
    <td>${row.after.map(escapeText).join(', ') || '—'}</td><td>${escapeText(row.source)}</td></tr>`)}</tbody></table></div>`;
}

function options(row) {
  if (!row.ways) return '';
  return `<h3>Three ways</h3><div class="ways">${join(row.ways, way =>
    `<section><b>${escapeText(way.option)}</b><p>${escapeText(way.cost)}</p></section>`)}</div>
    <p><b>Recommendation · ${escapeText(row.pick.option)}</b> — ${escapeText(row.pick.why)}</p>`;
}

function detail(row) {
  const l = row.ladder;
  const field = (label, value) => `<p><b>${label}</b> · ${escapeText(value)}</p>`;
  return `<article id="detail" tabindex="-1"><header>${escapeText(row.state)} · ${afterText(row)}</header>
    <h2>${escapeText(row.id + ' · ' + row.title)}</h2>
    ${field('Problem', row.problem)}${field('How it happens', row.chain.join(' → '))}
    ${field('Root cause', row.cause)}${field('Fix', row.fix)}
    ${field('Check', row.check)}${field('Unknowns', row.unknowns.join(' · ') || 'None reported')}
    ${field('Evidence', row.source)}
    ${l ? `<details id="ladder"><summary>Decision ladder · ${escapeText(l.question)}</summary>
      ${field('Why it matters', l.stakes)}${options(row)}
      ${field('Waiting on this', l.waiting)}${field('Reversibility', l.undo)}
      ${field('Earlier decisions', l.prior)}${field('Who decides', l.people)}
      ${row.trace ? '<a href="#sequences">See the paths below</a>' : ''}
      ${field('Scope', l.scope)}<b>${escapeText(l.question)}</b></details>` : options(row)}
    </article>`;
}

function routes(row) {
  return row.trace?.paths.filter(path => path.when === when) ?? [];
}

function uses(row, key) {
  return routes(row).some(path => path.steps.some(([a,b]) => a === key || b === key));
}

function partCard(part) {
  const users = rows.filter(row => uses(row, part.id));
  const status = !part.today ? 'Proposed' : !part.after ? 'Removed' : part.today === part.after ? 'Unchanged' : 'Changed';
  const roles = { cause: 'Root cause', fix: 'Fix', also: 'Also touched', visible: 'Where you see it' };
  const badges = users.includes(selected) ? join(Object.entries(roles), ([key, name]) =>
    (key === 'also' ? selected.trace.also.includes(part.id) : selected.trace[key] === part.id)
      ? `<span class="${key}">${name}</span>` : '') : '';
  return `<section data-part="${parts.indexOf(part)}" class="part ${status} ${users.includes(selected) ? 'active' : ''}">
    <small>${status === 'Removed' ? 'Removed after release' : status}</small><b>${escapeText(part.name)}</b><code>${escapeText(part.file)}</code>
    <p>${escapeText(part[when])}</p><div>${badges}</div>
    <footer>Rows ${join(users, row => choose(row, escapeText(row.id))) || '—'}</footer></section>`;
}

function codeMap() {
  const groups = group(parts.filter(part => part[when]), part => part.group);
  if (!groups.length) return '<p>No parts recorded for this view.</p>';
  return `<p>Lines connect parts that exchange messages. Dashed lines trace the selected row.
    Choose a row ID on a part to trace other work that uses it.</p>
    <div class="scroll" tabindex="0" role="region" aria-label="Code map"><div class="network map">
    ${join(groups, ([name, column]) => `<div class="column"><h3>${escapeText(name)}</h3>${join(column, partCard)}</div>`)}
    </div></div>`;
}

function sequence(path) {
  const actors = [...new Set(path.steps.flatMap(([a,b]) => [a,b]))];
  const name = id => escapeText(byId.get(id).name);
  return `<h3>${path.kind} · ${escapeText(path.label)}</h3>
    <div class="scroll" tabindex="0" role="region" aria-label="Sequence diagram">
    <div class="sequence" style="grid-template-columns:repeat(${actors.length * 2},minmax(92px,1fr))">
      ${join(actors, (id,i) => `<b style="grid-column:${2*i+1}/span 2;grid-row:1">${name(id)}</b>
        <i style="grid-column:${2*i+2};grid-row:2/${path.steps.length+2}"></i>`)}
      ${join(path.steps, ([sender,receiver,label],i) => {
        const a = actors.indexOf(sender), b = actors.indexOf(receiver);
        return `<div class="message ${a < b ? 'right' : 'left'}"
          style="grid-column:${2*Math.min(a,b)+2}/${2*Math.max(a,b)+2};grid-row:${i+2}">
          <span class="sr">${name(sender)} to ${name(receiver)}</span>${escapeText(label)}</div>`;
      })}
    </div></div>`;
}

function diagrams() {
  const paths = routes(selected);
  return `<article id="diagrams"><header>How it works</header><h2>${escapeText(selected.id + ' · ' + selected.title)}</h2>
    <p>${escapeText(selected.cause)} → ${escapeText(selected.fix)} <a href="#detail">Review row</a></p>
    <h3>Parts of the system</h3>
    <nav>${join(Object.entries(phases), ([key,label]) =>
      `<button data-phase="${key}" aria-pressed="${key === when}">${label}</button>`)}</nav>
    ${codeMap()}<h2 id="sequences">Step by step · ${phases[when]}</h2>
    ${join(paths, sequence) || '<p>No sequence recorded for this row in this view.</p>'}</article>`;
}

// Measure actual card sizes so wrapped labels and browser zoom do not move endpoints.
function connect(container) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  container.prepend(svg);
  const origin = container.getBoundingClientRect();
  function line(first, last, active) {
    if (!first || !last) return;
    let a = first.getBoundingClientRect(), b = last.getBoundingClientRect();
    if (a.left > b.left) [a,b] = [b,a];
    const x = a.right - origin.left, y = a.top + a.height/2 - origin.top;
    const end = (a.left === b.left ? b.right : b.left) - origin.left;
    const bottom = b.top + b.height/2 - origin.top;
    const mid = x === end ? x + 22 : (x + end)/2;
    const path = document.createElementNS(svg.namespaceURI, 'path');
    // Route long edges above intermediate columns instead of behind their cards.
    const d = end - x > a.width
      ? `M${x} ${y} H${x+12} V6 H${end-12} V${bottom} H${end}`
      : `M${x} ${y} C${mid} ${y} ${mid} ${bottom} ${end} ${bottom}`;
    path.setAttribute('d', d);
    if (active) path.setAttribute('class', 'highlight');
    svg.append(path);
  }
  if (container.classList.contains('map')) {
    const node = key => container.querySelector(`[data-part="${parts.indexOf(byId.get(key))}"]`);
    const edges = new Map();
    for (const row of rows) for (const path of routes(row)) for (const [a,b] of path.steps) {
      const key = JSON.stringify([a,b].sort());
      if (!edges.has(key) || row === selected) edges.set(key, {a,b,row});
    }
    for (const {a,b,row} of edges.values()) line(node(a), node(b), row === selected);
  } else {
    const node = row => container.querySelector(`[data-row="${rows.indexOf(row)}"]`);
    for (const row of rows) for (const id of row.after) {
      const parent = rows.find(item => item.id === id);
      line(node(parent), node(row), row === selected || parent === selected);
    }
  }
}

const main = document.querySelector('main');
document.title = 'Release pulse · ' + release;
function draw() {
  const items = onlyCalls ? calls : rows;
  main.innerHTML = `<header>Release pulse</header><h1>${escapeText(release)}</h1><p>${escapeText(snapshot)}</p>
    ${calls.length ? `<aside><b>Needs you · ${calls.length}</b>${join(calls, row =>
      `<button data-call="${rows.indexOf(row)}">${escapeText(row.id + ' · ' + row.ladder.question)} ↗</button>`)}</aside>` : ''}
    <nav>${join(['Table','Graph','Board'], tab => `<button data-view="${tab}" aria-pressed="${tab === view}">${tab}</button>`)}
      <label><input type="checkbox" ${onlyCalls ? 'checked' : ''} ${calls.length ? '' : 'disabled'}> Needs you only (${calls.length})</label></nav>
    ${plan(items)}${detail(selected)}${diagrams()}`;
  main.querySelectorAll('.network').forEach(connect);
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { row, call, view: tab, phase } = button.dataset;
  const fromMap = button.closest('.map');
  const part = button.closest('[data-part]')?.dataset.part;
  const mapScroll = fromMap?.parentElement.scrollLeft;
  const open = main.querySelector('details')?.open;
  if (row !== undefined || call !== undefined) {
    selected = rows[row ?? call];
    if (!selected.ladder) onlyCalls = false;
    if (!routes(selected).length && selected.trace) when = selected.trace.paths[0].when;
  }
  if (tab) view = tab;
  if (phase) when = phase;
  draw();
  const ladder = main.querySelector('details');
  if (ladder) ladder.open = call !== undefined || row !== undefined || open;
  if (fromMap) {
    const map = main.querySelector('.map');
    map.parentElement.scrollLeft = mapScroll;
    map.querySelector(`[data-part="${part}"] [data-row="${row}"]`).focus({preventScroll:true});
    main.querySelector('#diagrams').scrollIntoView();
  } else if (call !== undefined || row !== undefined) {
    main.querySelector('#detail').focus();
    main.querySelector('#detail').scrollIntoView();
  } else {
    const control = phase ? '[data-phase]' : '[data-view]';
    main.querySelector(control + '[aria-pressed="true"]').focus({preventScroll:true});
  }
});
main.addEventListener('change', event => {
  onlyCalls = event.target.checked;
  if (onlyCalls && !selected.ladder) {
    selected = calls[0];
    if (!routes(selected).length && selected.trace) when = selected.trace.paths[0].when;
  }
  draw();
  main.querySelector('input').focus({preventScroll:true});
});
window.addEventListener('resize', () => {
  main.querySelectorAll('.network').forEach(network => {
    network.querySelector('svg').remove();
    connect(network);
  });
});
draw();
