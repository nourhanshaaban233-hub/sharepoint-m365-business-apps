/* The dashboard of the governance report. All numbers come from window.REPORT, written by report/dashboard.py. */
const R = window.REPORT, TAG = R.tagging, $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = (rows, pick) => rows.reduce((a, r) => a + pick(r), 0), monthKey = (m) => (R.months.indexOf(m) + 100) % 100;
const MAIN = '#8AAED6', SAND = '#E2C27F', GREEN = '#92C4B3', RED = '#DFA499', AMBER = '#E6C187';
const RISK = { Critical: RED, High: AMBER, Medium: '#A3C0DF', Low: GREEN }, PHASE = { Plan: MAIN, Do: SAND, Check: '#5E9E91', Act: '#EDB5A0', 'Not tagged': '#CDD5D6' };

/* ---- Filters ---- */
const depts = [...new Set(R.sites.map((s) => s.dept))].sort();
depts.forEach((d) => $('deptSel').add(new Option(d, d)));
$('genTime').textContent = 'Generated: ' + R.generated;

function getFilters() {
  const from = $('dateFrom').value, to = $('dateTo').value;
  return { dept: $('deptSel').value, status: $('statusSel').value, period: $('periodSel').value, risk: $('riskSel').value, from, to };
}
function resetFilters() {
  ['deptSel', 'statusSel', 'periodSel', 'riskSel'].forEach((id) => { $(id).value = 'all'; }); $('dateFrom').value = $('dateTo').value = ''; applyAll();
}
const inDept = (f, d) => f.dept === 'all' || d === f.dept;
function filterSites(f) {
  return R.sites.filter((s) => {
    const day = s.lastActivity.slice(0, 10);
    return inDept(f, s.dept) && (f.status === 'all' || s.status === f.status) && (f.risk === 'all' || s.level === f.risk) && (!f.from || (day && day >= f.from)) && (!f.to || (day && day <= f.to));
  });
}
const filterComp = (f) => R.comp.filter((r) => inDept(f, r.dept) && (f.period === 'all' || r.period === f.period));
const filterFolders = (f) => R.folders.filter((r) => inDept(f, r.dept));
const filterUploads = (f) => R.uploads.filter((r) => inDept(f, r.dept)).sort((a, b) => a.dept.localeCompare(b.dept) || monthKey(a.month) - monthKey(b.month));

/* ---- Charts ---- */
const none = (id, text) => { $(id).innerHTML = `<p class="no-data">${text}</p>`; };
const byDept = (rows) => [...new Set(rows.map((r) => r.dept))].sort();
function lying(id, title, axis, rows, color, more = {}) {      // names on the left, longest bar on top
  if (!rows.length) return none(id, more.empty || 'No data.');
  Draw.react(id, [{ orientation: 'h', y: rows.map((r) => r[0]), x: rows.map((r) => r[1]), text: rows.map((r) => r[2] ?? r[1]), color: typeof color === 'function' ? rows.map(color) : color, tip: more.tip && ((i) => more.tip(rows[i])) }],
    { title, x: axis, height: Math.max(more.height || 300, rows.length * 19 + 90), max: more.max });
}
function standing(id, title, axis, names, series, more = {}) {
  if (!names.length) return none(id, 'No data.');
  Draw.react(id, series.map(([name, values, color, extra]) => Object.assign({ name, x: names, y: values, color }, extra)), Object.assign({ title, x: more.xName || 'Department', y: axis, height: 380 }, more));
}
function average(rows, pick, weight) { const w = sum(rows, weight); return w ? Math.round(sum(rows, (r) => pick(r) * weight(r)) / w * 10) / 10 : 0; }

function drawAllCharts(f) {
  const sites = filterSites(f), comp = filterComp(f), folders = filterFolders(f), uploads = filterUploads(f), top = (pick, n) => sites.filter((s) => pick(s) > 0).sort((a, b) => pick(b) - pick(a)).slice(0, n), names = byDept(sites), cNames = byDept(comp);
  const count = (d, test) => sites.filter((s) => s.dept === d && test(s)).length, total = (d, pick) => sum(sites.filter((s) => s.dept === d), pick);

  lying('chart1', 'Metadata Compliance % by Department', 'Compliance (%)', cNames.map((d) => { const v = average(comp.filter((r) => r.dept === d), (r) => r.avg_fill, (r) => r.files); return [d, v, v + '%']; }).sort((a, b) => b[1] - a[1]),
    (r) => r[1] >= 80 ? GREEN : r[1] >= 50 ? AMBER : RED, { max: 100 });
  const act = sites.filter((s) => s.status === 'Active').length;
  if (!sites.length) none('chart2', 'No sites.'); else Draw.react('chart2', [{ type: 'pie', labels: ['Active', 'Inactive'], values: [act, sites.length - act], colors: [GREEN, RED] }], { title: 'Active vs Inactive Sites', height: 320, unit: 'sites' });
  const empty = {}; folders.forEach((r) => { if (r.status === 'Empty') empty[r.dept] = (empty[r.dept] || 0) + r.count; });
  lying('chart3', 'Empty Folders per Department', 'Empty folders', Object.entries(empty).sort((a, b) => b[1] - a[1]), RED, { empty: 'No empty folders.' });
  const periods = ['Before Uploader', 'After Uploader (Automated)'].filter((p) => comp.some((r) => r.period === p)), perFiles = periods.map((p) => sum(comp.filter((r) => r.period === p), (r) => r.files));
  standing('chart4', 'Files: Before vs After Uploader', 'Files', periods, [['', perFiles, [MAIN, SAND], { text: perFiles }]], { xName: 'Period', height: 320 });

  lying('chart5', 'Top 15 Sites by Risk Score', 'Risk (0 to 100)', top((s) => s.risk || 0, 15).map((s) => [s.name, s.risk, `${s.risk} · ${s.level}`, s]), (r) => RISK[r[3].level], { max: 100, height: 400, tip: (r) => `Risk: ${r[1]} (${r[3].level})<br>${esc(r[3].dept)}` });
  lying('chart6', 'Top 10 Sites by File Count', 'Files', top((s) => s.files, 10).map((s) => [s.name, s.files]), MAIN, { height: 400 });
  const months = [...new Set(uploads.map((r) => r.month))].sort((a, b) => monthKey(a) - monthKey(b));
  standing('chart7', 'Uploader Submissions by Month', 'Submissions', months, [['', months.map((m) => sum(uploads.filter((r) => r.month === m), (r) => r.count)), SAND, { type: 'line', fill: 'rgba(103,150,204,.14)' }]], { xName: 'Month' });
  const fill = (d, p) => (comp.find((c) => c.dept === d && c.period === p) || {}).avg_fill || 0;
  standing('chart8', 'Compliance Impact by Department', 'Compliance (%)', cNames, [['Before Uploader', cNames.map((d) => fill(d, 'Before Uploader')), MAIN], ['After Uploader', cNames.map((d) => fill(d, 'After Uploader (Automated)')), SAND]], { max: 100, unit: '%' });
  standing('chart9', 'Active vs Inactive by Department', 'Sites', names, [['Active', names.map((d) => count(d, (s) => s.status === 'Active')), GREEN], ['Inactive', names.map((d) => count(d, (s) => s.status === 'Inactive')), RED]]);
  lying('chart10', 'Top 10 Sites: Most Empty Folders', 'Empty folders', top((s) => s.empty, 10).map((s) => [s.name, s.empty]), AMBER, { height: 380, empty: 'No empty folders.' });
  const scored = (d) => sites.filter((s) => s.dept === d && s.risk != null);
  standing('chart11', 'Risk Score per Department', 'Number of sites', names, Object.keys(RISK).map((l) => [l, names.map((d) => count(d, (s) => s.level === l)), RISK[l]]).concat([['Average risk score', names.map((d) => Math.round(average(scored(d), (s) => s.risk, () => 1))), '#46585B', { type: 'line', right: true, dash: '3 4', axis: 'Average risk score' }]]), { stack: true, height: 430 });
  standing('chart12', 'Members, Owners & Visitors by Department', 'People', names, [['Members', names.map((d) => total(d, (s) => s.members)), MAIN], ['Owners', names.map((d) => total(d, (s) => s.owners)), SAND], ['Visitors', names.map((d) => total(d, (s) => s.visitors)), '#E0B36A']]);
  lying('chart13', 'Top 10 Sites by Page Visits', 'Page visits', top((s) => s.visits, 10).map((s) => [s.name, s.visits]), MAIN, { height: 380 });
  standing('chart14', 'Quick Links & Dashboards by Department', 'Count', names, [['Quick links', names.map((d) => total(d, (s) => s.qlk)), MAIN], ['Dashboards', names.map((d) => total(d, (s) => s.dash)), SAND]]);
  const files = (d, k) => sum(comp.filter((r) => r.dept === d), (r) => r[k]);
  standing('chart15', 'Compliant vs Needs Work by Department', 'Files', cNames, [['Compliant', cNames.map((d) => files(d, 'compliant')), GREEN], ['Needs work', cNames.map((d) => files(d, 'needs')), RED]]);
}

/* ---- Tables ---- */
const badge = (text, bg, fg) => `<span class="badge" style="background:${bg};color:${fg}">${esc(text)}</span>`, OK = ['#E3F0EA', '#2F6650'], WARN = ['#FAF0DC', '#7D5A1C'], BAD = ['#F8E6E1', '#96493C'], PALE = ['#DFEAE8', '#42625F'], CALM = ['#E4EDF6', '#3B608A'];
const compBadge = (v) => badge(v + '%', ...(v >= 80 ? OK : v >= 50 ? WARN : BAD));
const riskBadge = (s) => badge(s.risk == null ? s.level : `${s.risk} · ${s.level}`, ...({ Critical: BAD, High: WARN, Medium: CALM, Low: OK }[s.level] || PALE));
const folderBadge = (s) => badge(s, ...(s === 'Empty' ? BAD : s.startsWith('No Files') ? WARN : OK));
const phaseBadge = (p) => badge(p, ...({ Plan: CALM, Do: WARN, Check: OK, Act: BAD }[p] || ['#ECEFEF', '#58666A']));
function miniBar(v, max, color, unit = '') { return `<div class="mini-bar-wrap"><div class="mini-bar"><div class="mini-bar-fill" style="width:${max ? Math.min(100, Math.round(v / max * 100)) : 0}%;background:${color}"></div></div><span class="mini-bar-val">${v.toLocaleString('en-US')}${unit}</span></div>`; }
function table(box, id, heads, rows, cls = '') {
  $(box).innerHTML = rows.length ? `<table id="${id}" class="${cls}"><thead><tr>${heads.map((h, i) => `<th onclick="sortTbl('${id}',${i})">${h} ↕</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => typeof c === 'object' ? `<td style="${c.at}">${c.html}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="no-data">No data.</p>';
}
const mid = (html, color) => ({ at: 'text-align:center' + (color ? `;color:${color};font-weight:600` : ''), html });
const sorted = {};
function sortTbl(id, col) {
  const body = document.querySelector(`#${id} tbody`), up = sorted[id + col] = !sorted[id + col], val = (r) => r.cells[col].textContent, n = (t) => /^[\d.,]+/.test(t) && !/^\d{4}-/.test(t) ? parseFloat(t.replace(/,/g, '')) : NaN;
  [...body.rows].sort((a, b) => { const x = val(a), y = val(b), p = n(x), q = n(y), d = isNaN(p) || isNaN(q) ? x.localeCompare(y) : p - q; return up ? d : -d; }).forEach((r) => body.append(r));
}

function renderTables(f) {
  const sites = filterSites(f), comp = filterComp(f), folders = filterFolders(f), uploads = filterUploads(f), name = f.dept === 'all' ? 'All departments' : f.dept;
  const files = sum(comp, (r) => r.files), fill = average(comp, (r) => r.avg_fill, (r) => r.files), empty = sum(folders.filter((r) => r.status === 'Empty'), (r) => r.count), all = sum(folders, (r) => r.count), act = sites.filter((s) => s.status === 'Active').length, crit = sites.filter((s) => s.level === 'Critical').length;
  $('topbarSub').textContent = `${name}${f.from || f.to ? ` · last activity ${f.from || 'any day'} to ${f.to || 'today'}` : ''} · Metadata compliance, folder structure, uploads, site health, file tagging`;
  $('filterInfo').textContent = `${sites.length} sites · ${files.toLocaleString('en-US')} files · ${all.toLocaleString('en-US')} folders`;
  const kpi = (label, value, note, cls = '') => `<div class="kpi ${cls}"><div class="kpi-label">${label}</div><div class="kpi-val">${typeof value === 'number' ? value.toLocaleString('en-US') : value}</div><div class="kpi-sub">${note}</div></div>`;
  $('kpiGrid').innerHTML = kpi('Total Sites', sites.length, name) + kpi('Avg Compliance', fill + '%', files.toLocaleString('en-US') + ' files', fill >= 80 ? 'ok' : fill >= 50 ? 'warn' : 'danger') + kpi('Empty Folders', empty, `of ${all.toLocaleString('en-US')} total`, empty > 50 ? 'danger' : empty > 20 ? 'warn' : '')
    + kpi('Uploads', sum(uploads, (r) => r.count), 'Submissions') + kpi('Active Sites', act, `${sites.length ? Math.round(act / sites.length * 100) : 0}% of total`, 'ok') + kpi('Inactive Sites', sites.length - act, 'No tracked users', sites.length - act ? 'danger' : 'ok') + kpi('Critical Risk', crit, crit ? 'Urgent action needed' : 'None', crit ? 'danger' : 'ok');

  const lost = R.problems.filter((p) => { const s = R.sites.find((x) => p.startsWith(x.name + ': ')); return !s || inDept(f, s.dept); });      // sites and lists the report could not open
  $('problems').hidden = !lost.length; $('problems').textContent = 'Could not be read, so it is not counted: ' + lost.join('; ');

  $('compCount').textContent = comp.length + ' rows'; const mc = Math.max(1, ...comp.map((r) => r.files));
  table('compTable', 'tblComp', ['Department', 'Period', 'Files', 'Compliant', 'Needs Work', 'Avg Fill %'], comp.map((r) => [`<b>${esc(r.dept)}</b>`, badge(r.period, ...PALE), miniBar(r.files, mc, '#8FB8B4'), mid(r.compliant.toLocaleString('en-US'), '#2F6650'), mid(r.needs.toLocaleString('en-US'), r.needs ? '#96493C' : '#2F6650'), compBadge(r.avg_fill)]));
  $('folderCount').textContent = folders.length + ' rows'; const mf = Math.max(1, ...folders.map((r) => r.count)), e = (r) => r.status === 'Empty' ? 0 : 1;
  table('foldersTable', 'tblFolders', ['Department', 'Site Name', 'Status', 'Count'], [...folders].sort((a, b) => e(a) - e(b) || b.count - a.count).map((r) => [`<b>${esc(r.dept)}</b>`, esc(r.site), folderBadge(r.status), miniBar(r.count, mf, r.status === 'Empty' ? RED : r.status.startsWith('No Files') ? AMBER : GREEN)]), 'folder-tbl');
  $('uploadCount').textContent = uploads.length + ' rows'; const mu = Math.max(1, ...uploads.map((r) => r.count));
  table('uploadsTable', 'tblUploads', ['Department', 'Month', 'Submissions'], uploads.map((r) => [`<b>${esc(r.dept)}</b>`, badge(r.month, ...PALE), miniBar(r.count, mu, '#8FB8B4')]));
  $('siteCount').textContent = sites.length + ' sites';
  table('sitesTable', 'tblSites', ['Dept', 'Site Name', 'Risk', 'Status', 'Compliance', 'Files', 'Needs Work', 'Empty', 'Last Activity', 'Act. Type', 'Users', 'Visits', 'Uploads', 'Q.Links', 'Dash', 'Members', 'Owners', 'Visitors'], [...sites].sort((a, b) => (b.risk ?? -1) - (a.risk ?? -1)).map((s) => [
    { at: 'white-space:nowrap', html: esc(s.dept) }, { at: 'white-space:nowrap;font-weight:600', html: R.base ? `<a href="${esc(R.base + s.name)}" target="_blank" rel="noopener" style="color:#3B608A">${esc(s.name)}</a>` : esc(s.name) },
    `<button type="button" class="risk-btn" data-site="${esc(s.name)}">${riskBadge(s)}</button>`, badge(s.status, ...(s.status === 'Active' ? OK : BAD)), s.files ? compBadge(s.comp) : mid('·'), mid(s.files), mid(s.needsWork, s.needsWork ? '#96493C' : ''), mid(s.empty, s.empty ? '#96493C' : ''),
    { at: 'white-space:nowrap', html: s.lastActivity || '·' }, s.actType ? badge(s.actType, ...(s.actType === 'Modification' ? WARN : OK)) : mid('·'), mid(s.users), mid(s.visits), mid(s.uploads), mid(s.qlk), mid(s.dash), mid(s.members), mid(s.owners), mid(s.visitors)]));
}

/* ---- How one score is made ---- */
function openSite(name) {
  const s = R.sites.find((x) => x.name === name), P = R.points, head = `<div class="sc-head"><div><h2 id="siteCardTitle">${esc(s.name)}</h2><p>${esc(s.dept)}</p></div><button type="button" data-close>Close</button></div>`;
  if (!s.parts) $('siteCardBody').innerHTML = `${head}<div class="sc-body"><p>${s.level === 'Not read' ? 'The report had no permission to read this site, so it has no score.' : 'This site has no files, so there is nothing to score. Ask the owner if it is still needed.'}</p></div>`;
  else {
    const ago = s.days === 0 ? 'today' : s.days === 1 ? 'yesterday' : `${s.days} days ago`;
    const parts = [['compliance', 'Compliance', `${s.files - s.needsWork} of ${s.files} files have every column filled (${s.comp}%)`, `fill in the missing columns of ${s.needsWork} files`], ['empty', 'Empty folders', `${s.empty} of ${s.folders} folders are empty`, `remove or use ${s.empty} empty folders`], ['activity', 'Last activity', `Last change ${ago}`, 'ask the owner if the site is still in use']];
    const worst = parts.reduce((a, b) => s.parts[b[0]] > s.parts[a[0]] ? b : a);
    $('siteCardBody').innerHTML = `${head}<div class="sc-body"><div class="sc-total"><b>${s.risk}</b> of 100 ${riskBadge(s)}</div>${parts.map(([k, t, why]) => `<div class="sc-part"><div><span>${t}</span><span>${s.parts[k]} of ${P[k]}</span></div><div class="sc-bar"><i style="width:${s.parts[k] / P[k] * 100}%;background:${s.parts[k] / P[k] > .6 ? RED : s.parts[k] / P[k] > .3 ? AMBER : GREEN}"></i></div><small>${why}</small></div>`).join('')}<p class="sc-next">${s.risk ? `<b>Do first:</b> ${worst[3]}.` : 'Nothing to do here.'}</p></div>`;
  }
  $('siteCard').showModal();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-site]'); if (b) openSite(b.dataset.site);
  if (e.target.closest('[data-close]') || e.target === $('siteCard')) $('siteCard').close();
});

/* ---- File tagging: the same rules as report/tagging.py ---- */
const Tagging = (() => {
  const W = TAG.words, stop = new Set(W.stop_words), ORDER = TAG.phases.slice(0, 4), quote = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), words = (t) => t.split(/\s+/).filter((w) => w && !stop.has(w));
  const ext = (n) => n.includes('.') ? n.split('.').pop().toLowerCase() : '', type = (n) => Object.keys(W.file_types).find((k) => W.file_types[k].includes(ext(n))) || 'Other';
  const clean = (n) => words(n.replace(/\.[A-Za-z0-9]{1,5}$/, '').toLowerCase().replace(/[^a-z\s]/g, ' ')).filter((w) => w.length > 1).join(' ');
  const rule = {}; ['exact', 'general'].forEach((g) => { rule[g] = ORDER.flatMap((p, i) => W[g][p].map((k) => ({ k, p, i, re: new RegExp(`(?<![a-z])${quote(words(k).join(' '))}(?:s|es)?(?![a-z])`) }))); });
  const best = (g, text) => rule[g].filter((r) => r.re.test(text)).sort((a, b) => b.k.length - a.k.length || a.i - b.i)[0];
  function similar(a, b) {
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { let last = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const keep = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] !== b[j - 1])); last = keep; } }
    return 1 - row[b.length] / Math.max(a.length, b.length, 1);
  }
  function phase(name) {
    const text = clean(name), exact = best('exact', text), general = best('general', text), out = { text, exact, general };
    if (exact) return Object.assign(out, { phase: exact.p, how: 'Exact phrase', word: exact.k });
    if (general) return Object.assign(out, { phase: general.p, how: 'General word', word: general.k });
    const c = W.close_match, near = text.split(' ').filter((w) => w.length >= c.shortest_word).flatMap((w) => rule.general.filter((r) => r.k.length >= c.shortest_keyword).map((r) => ({ s: +similar(w, r.k).toFixed(6), r, w }))).filter((x) => x.s >= c.similar).sort((a, b) => b.s - a.s || a.r.i - b.r.i)[0];
    return Object.assign(out, near ? { near, phase: near.r.p, how: 'Close spelling', word: `${near.w} ~ ${near.r.k}` } : { phase: 'Not tagged', how: 'No match', word: '' });
  }
  const skip = (n) => W.skip_types.includes(ext(n)) ? 'Picture, video, mail or web page' : W.skip_names.some((w) => n.toLowerCase().includes(w)) ? 'Template' : '';
  return { clean, phase, type, ext, skip };
})();

TAG.folders.forEach(([folder, process]) => $('tryFolder').add(new Option(folder, process)));
$('tryFolder').add(new Option('A folder without a tag', 'Not tagged'));
$('tryFolder').value = 'Monitoring';
['Project closure action plan.docx', 'Sales Preformance 7.xlsx', 'Explanation.docx', 'Book1.xlsx', 'Event photo.jpg'].forEach((n) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { $('tryName').value = n; tryName(); }; $('trySamples').append(b); });
function tryName() {
  const n = $('tryName').value.trim(), r = Tagging.phase(n), out = Tagging.skip(n), step = (cls, label, value, note) => `<li class="${cls}"><span>${label}</span>${esc(value)}${note ? `<small>${esc(note)}</small>` : ''}</li>`;
  if (!n) { $('trySteps').innerHTML = step('miss', 'Waiting', 'Type a file name'); return; }
  if (out) { $('trySteps').innerHTML = step('out', '1 · Is it a report file?', 'No, left out', out); return; }
  $('trySteps').innerHTML = step('', '1 · Cleaned name', r.text || '(nothing left)', 'No numbers, signs or small words') + (r.exact ? step('hit', '2 · Exact phrase', r.exact.k, r.exact.p) : step('miss', '2 · Exact phrase', 'No')) + (r.exact ? '' : r.general ? step('hit', '3 · General word', r.general.k, r.general.p) : step('miss', '3 · General word', 'No'))
    + (r.exact || r.general ? '' : r.near ? step('hit', '4 · Close spelling', r.word, `${Math.round(r.near.s * 100)}% the same`) : step('miss', '4 · Close spelling', 'No')) + step(r.phase === 'Not tagged' ? 'out' : 'hit', 'Phase', r.phase, r.phase === 'Not tagged' ? 'A person looks at the name' : r.how) + step($('tryFolder').value === 'Not tagged' ? 'out' : 'hit', 'Process', $('tryFolder').value, 'From the folder') + step('', 'File type', Tagging.type(n), Tagging.ext(n) ? '.' + Tagging.ext(n) : 'No extension');
}
$('tryName').oninput = $('tryFolder').onchange = tryName;

function drawTagging(f) {
  const pick = (rows) => rows.filter((r) => inDept(f, r[0])), add = (rows, at) => { const m = {}; rows.forEach((r) => { m[r[at]] = (m[r[at]] || 0) + r.at(-1); }); return m; }, phase = pick(TAG.phase), n = add(phase, 1), all = sum(phase, (r) => r[2]), names = depts.filter((d) => phase.some((r) => r[0] === d));
  standing('chart16', 'Files by Phase and Department', 'Files', names, TAG.phases.map((p) => [p, names.map((d) => (phase.find((r) => r[0] === d && r[1] === p) || [0, 0, 0])[2]), PHASE[p]]), { stack: true, height: 420 });
  const shown = TAG.phases.filter((p) => n[p]);
  if (!all) none('chart17', 'No files.'); else Draw.react('chart17', [{ type: 'pie', labels: shown, values: shown.map((p) => n[p]), colors: shown.map((p) => PHASE[p]) }], { title: 'Share of Each Phase', height: 340, unit: 'files' });
  const bars = (id, title, rows, at) => lying(id, title, 'Files', Object.entries(add(pick(rows), at)).sort((a, b) => b[1] - a[1]), (r) => /^(Not tagged|No match)$/.test(r[0]) ? '#CDD5D6' : MAIN, { height: 300 });
  bars('chart18', 'Files by Process', TAG.process, 1); bars('chart19', 'How the Phase Was Found', TAG.found, 1); bars('chart20', 'Files by Type', TAG.type, 1);
}
function renderTagging(f) {
  const phase = TAG.phase.filter((r) => inDept(f, r[0])), all = sum(phase, (r) => r[2]), of = (p) => sum(phase.filter((r) => r[1] === p), (r) => r[2]), prog = TAG.progress.filter((r) => inDept(f, r.Department)), left = sum(Object.values(TAG.left), (n) => n);
  const card = (label, value, note, cls) => `<div class="kpi ${cls || ''}"><div class="kpi-label">${label}</div><div class="kpi-val">${value.toLocaleString('en-US')}</div><div class="kpi-sub">${note}</div></div>`, share = (p) => (all ? Math.round(of(p) / all * 100) : 0) + '% of files';
  $('tagKpi').innerHTML = card('Files Tagged', all - of('Not tagged'), `of ${all.toLocaleString('en-US')} files in ${R.year}`) + ['Plan', 'Do', 'Check', 'Act'].map((p) => card(p, of(p), share(p))).join('') + card('Not Tagged', of('Not tagged'), 'A person looks at these', 'warn') + (f.dept === 'all' ? card('Left Out', left, 'Pictures, templates, other years') : card('Folders Tagged', sum(prog, (r) => r.Tagged), `of ${sum(prog, (r) => r.Folders)} folders`));
  $('progressCount').textContent = `${prog.filter((r) => r.Status === 'Done').length} of ${prog.length} departments done`;
  table('progressTable', 'tblProgress', ['Department', 'Sites', 'Folders', 'Tagged', 'Left', 'Score', 'Status'], [...prog].sort((a, b) => a['Score %'] - b['Score %']).map((r) => [`<b>${esc(r.Department)}</b>`, mid(r.Sites), mid(r.Folders), mid(r.Tagged), mid(r.Left, r.Left ? '#96493C' : ''), miniBar(r['Score %'], 100, r.Status === 'Done' ? GREEN : AMBER, '%'), badge(r.Status, ...(r.Status === 'Done' ? OK : r.Status === 'Started' ? WARN : BAD))]));
  const q = $('fileSearch').value.trim().toLowerCase(), p = $('filePhase').value, rows = TAG.files.filter((r) => inDept(f, r[0]) && (p === 'all' || r[5] === p) && (!q || [r[1], r[3], r[7]].join(' ').toLowerCase().includes(q)));
  $('filesCount').textContent = `${Math.min(100, rows.length)} of ${rows.length.toLocaleString('en-US')} shown · all ${TAG.total.toLocaleString('en-US')} are in the workbook`;
  table('filesTable', 'tblFiles', ['Site', 'File Name', 'Cleaned Name', 'Phase', 'Found By', 'Process', 'Type'], rows.slice(0, 100).map((r) => [esc(r[1]), `<b>${esc(r[3])}</b>`, esc(r[4]), phaseBadge(r[5]), `${esc(r[6])}${r[7] ? `<br><small>${esc(r[7])}</small>` : ''}`, r[8] === 'Not tagged' ? '·' : esc(r[8]), esc(r[9])]));
}
TAG.phases.forEach((p) => $('filePhase').add(new Option(p, p)));
$('fileSearch').oninput = $('filePhase').onchange = () => renderTagging(getFilters());

/* ---- Page ---- */
const DRAW = { overview: drawAllCharts, charts: drawAllCharts, tagging: drawTagging };
function drawTab() { const f = getFilters(), id = document.querySelector('.panel.active').id.slice(6); if (DRAW[id]) DRAW[id](f); }
function applyAll() { const f = getFilters(); renderTables(f); renderTagging(f); drawTab(); }
function switchTab(name, el) {
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === el)); document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + name));
  const row = el.parentNode; if (row.scrollWidth > row.clientWidth) row.scrollLeft = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2;      // on a phone the tabs scroll sideways
  drawTab();
}
const bar = () => document.documentElement.style.setProperty('--bar', document.querySelector('.topbar').offsetHeight + 'px');
tryName(); applyAll(); bar();
let later; addEventListener('resize', () => { bar(); clearTimeout(later); later = setTimeout(drawTab, 200); });
