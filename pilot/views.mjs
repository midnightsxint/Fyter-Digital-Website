import { categories, serviceConfig as spec } from './workflows.mjs';
import { names, types } from './store.mjs';
export const e = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const list = (a, f) => a.map(f).join('');
const opts = (o, v) =>
  list(Object.entries(o), ([k, l]) => `<option value="${e(k)}" ${k === v ? 'selected' : ''}>${e(l)}</option>`);
export const hidden = (k, v) => `<input type="hidden" name="${k}" value="${e(v)}">`;
const link = (id, title) => `<a href="/record/${e(id)}">${e(title)}</a>`;
const tag = (t) => `<strong class="label">${e(t)}</strong>`;
const badge = (x) => `<span class="state ${e(x)}">${e(x)}</span>`;
export function layout(title, body, s) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)} · Alder Crossing</title><link rel="stylesheet" href="/town.css"></head>
<body><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar"><a class="brand" href="/"><svg aria-hidden="true" viewBox="0 0 56 56" width="48" height="48"><circle cx="28" cy="28" r="27" fill="#fad182"/><path fill="#073f40" d="M4 31L20 12l7 10 6-8 19 17H4Zm1 4h46l-3 5h-7c-7-6-19-6-26 0H8zM14 45Q27 35 42 45Q29 42 14 45Z"/></svg><span><small>Town of</small>Alder Crossing</span></a>
<nav aria-label="Main"><a href="/">Town hall</a><a href="/service">Request a service</a><a href="/staff">${s ? 'Workspace' : 'Staff login'}</a>${s ? `<form action="/staff/logout" method="post">${hidden('csrf', s.csrf)}<button>Sign out</button></form>` : ''}</nav></div></header>
<main tabindex="-1" id="main" class="wrap">${body}</main><footer class="wrap">Fictional municipality · Local training pilot · Synthetic records only</footer></body></html>`;
}
export const login = `<section class="narrow">${tag('Staff access')}<h1>Sign in</h1><p>Use the training account issued on this device.</p><form method="post" action="/staff/login"><label>Username<input name="login" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><button>Sign in</button></form></section>`;
export function home(rows, q, type) {
  return `<section class="hero">${tag('Alder Crossing  /  Resident portal')}<h1>Town hall, online</h1><p>Browse town services, upcoming meetings and public records.</p><form method="get" action="/" role="search"><label>Search town records<input type="search" name="q" value="${e(q)}" maxlength="100" placeholder="Try “garden”"></label><label>Collection<select name="type">${opts({ '': 'All records', ...types }, type)}</select></label><button>Search</button></form></section>
<div class="between"><h2>${e(types[type] || 'Town directory')}</h2><span>${rows.length} results · <a href="/">Clear filters</a></span></div>
<div class="cards">${list(rows, (r) => `<article>${tag(types[r.type])}<h3>${link(r.id, r.title)}</h3><p>${e(r.body.slice(0, 140))}${r.body.length > 140 ? '…' : ''}</p><div class="meta">${e(names[r.dept])} · ${e(r.date)}</div></article>`) || '<p>No matches. Try fewer words or clear the filters.</p>'}</div>`;
}
const content = (r) =>
  `<p class="text">${e(r.body)}</p>${r.text ? `<h2>Document in HTML</h2><div class="text inset">${e(r.text)}</div><p>${e(r.category)} · ${e(r.file)} · Check reading order and meaning against the source. A file check cannot establish accessibility.</p>` : ''}`;
export function record(t, r) {
  return `<article class="narrow">${tag(names[r.dept] + ' / ' + types[r.type])}<h1>${e(r.title)}</h1><span>${e(r.date)} · Revision ${r.version}</span>${content(r)}
${r.file ? `<p><a href="/files/${e(r.id)}">Download ${e(r.file)} (${r.file.endsWith('.pdf') ? 'PDF' : 'UTF-8 text'})</a></p>` : ''}
${r.related ? `<p>Related record · ${link(r.related, t.published(r.related)?.title)}</p>` : ''}<a href="/">All records</a></article>`;
}
export const service = `<section class="narrow">${tag('Practice routing')}<h1>Request a service</h1><p>Choose fictional details. Requests stay on this computer. Closed samples are eligible for operator removal after 30 days. For emergencies, contact your local emergency services.</p><form method="post" action="/service"><label>Service<select required name="topic">${opts({ '': 'Select a service', ...Object.fromEntries(Object.entries(spec.topics).map(([k, v]) => [k, v[0]])) })}</select></label><label>Location<select required name="place">${opts({ '': 'Select a landmark', ...spec.places })}</select></label><button>Route sample request</button></form></section>`;
const history = (rows) =>
  `<h2>Audit history</h2>${list(rows, (a) => `<div class="line">${e(a.id)} · v${a.version} · ${e(a.action)} by ${e(a.actor)} <time>${e(a.at)}</time></div>`)}`;
export function desk(t, u, token) {
  const admin = u.role === 'administrator';
  const rows = admin
    ? []
    : t.all(
        "SELECT i.*,r.title FROM items i JOIN revisions r ON i.id=r.id AND i.version=r.version WHERE ?='*' OR i.dept=? ORDER BY (state='published'),r.created DESC,i.id",
        u.dept,
        u.dept,
      );
  const tickets =
    u.role === 'author' ? t.all('SELECT * FROM requests WHERE dept=? ORDER BY seq DESC', u.dept) : [];
  return `<section class="hero">${tag((names[u.dept] || 'All departments') + ' / ' + u.role)}<div class="between"><h1>${admin ? 'Staff access' : 'Publishing desk'}</h1>${u.role === 'author' ? '<a class="button" href="/staff/new">Create a record</a>' : ''}</div><p>${{ author: 'Write a draft, check the details and send it for independent review.', reviewer: 'Check each submission for accuracy and accessibility before approval.', publisher: 'Review approved revisions and release them to the resident portal.', administrator: 'Manage account access and inspect activity.' }[u.role]}</p></section>
${admin ? list(t.all('SELECT login,role,enabled FROM users WHERE login<>?', u.login), (a) => `<form class="line" method="post" action="/staff/account">${token}${hidden('target', a.login)}${e(a.login)} · ${e(a.role)}<button>${a.enabled ? 'Disable' : 'Enable'} ${e(a.login)}</button></form>`) + history(t.all('SELECT * FROM events ORDER BY seq DESC')) : `<h2>Records · ${rows.length}</h2><div class="panel">${list(rows, (r) => `<div class="line"><div>${tag(types[r.type])}<a href="/staff/${e(r.id)}">${e(r.title)}</a></div><span>v${r.version} &nbsp; ${badge(r.state)}</span></div>`)}</div>`}
${u.role === 'author' ? `<h2 id="inbox">Service inbox · ${tickets.length}</h2>${list(tickets, (a) => `<p>#${a.seq} · ${e(a.topic)} · ${e(a.place)} · <strong>${e(a.status)}</strong></p>${spec.transitions[a.status] ? `<form method="post" action="/staff/ticket">${token}${hidden('seq', a.seq)}${hidden('expected', a.status)}<button>Mark #${a.seq} ${e(spec.transitions[a.status])}</button></form>` : ''}`)}` : ''}`;
}
export function editor(t, u, row, token) {
  const r = row ? t.version(row.id, row.version) : {};
  const author = u.role === 'author' && (!row || ['draft', 'published'].includes(row.state));
  const start = `<form method="post" action="/staff/save" enctype="multipart/form-data">${token}${hidden('stamp', row?.stamp || 0)}${row ? hidden('id', row.id) : ''}`;
  const action = (name, label, fields = '') =>
    `${start}${fields}<button name="action" value="${name}">${label}</button></form>`;
  return `<p><a href="/staff">← Publishing desk</a></p><article class="narrow">
 ${tag(names[row?.dept || u.dept] + ' / ' + (types[row?.type] || 'New record'))}<h1>${e(r.title || 'Create a record')}</h1>
 ${row ? `<p>${badge(row.state)} · v${row.version} · ${r.date} · ${row.live ? link(row.id, 'View public version ' + row.live) : 'Private'}</p>${content(r)}${r.related ? `<p>Related · ${link(r.related, t.published(r.related).title)}</p>` : ''}` : ''}
 ${
   author
     ? `<h2>Draft details</h2>${start}
 ${!row ? `<label>Stable ID (2–48 lowercase letters, digits or hyphens, start with a letter)<input name="id" required maxlength="48"></label><label>Collection<select name="type">${opts(types)}</select></label>` : ''}
 <label>Title (5–100 characters)<input name="title" minlength="5" maxlength="100" value="${e(r.title)}" required></label>
 <label>Plain text (24–4,000 characters)<textarea rows="5" name="body" minlength="24" maxlength="4000" required>${e(r.body)}</textarea></label>
 <label>Record or event date<input type="date" required name="date" value="${e(r.date)}"></label>
 <label>Related public record<select name="related">${opts(
   {
     '': 'None',
     ...Object.fromEntries(
       t
         .search()
         .filter((x) => x.id !== row?.id)
         .map((x) => [x.id, x.title]),
     ),
   },
   r.related,
 )}</select></label>
 ${!row || row.type === 'document' ? `<label>Document collection · UTF-8 .txt up to 32 KiB or the packaged agenda.pdf and minutes.pdf up to 256 KiB. Leave blank to keep a file. PDF content stays private through review.<input name="upload" type="file" accept=".txt,.pdf"></label><label>Text file category (PDFs use their verified category)<select name="category">${opts(Object.fromEntries(categories.map((c) => [c, c])), r.category || 'Public record')}</select></label>` : ''}
 <button name="action" value="${row ? 'save' : 'create'}">Save draft</button></form>${row?.state === 'draft' ? action('submit', 'Submit saved draft for review') : ''}`
     : ''
 }
 ${row?.state === 'review' && u.role === 'reviewer' ? action('approve', 'Approve revision', '<label><input type="checkbox" name="checked" required value="yes"> I checked accuracy, link purpose, reading order and any HTML document alternative against the source.</label>') + action('return', 'Return for editing') : ''}
 ${row?.state === 'approved' && u.role === 'publisher' ? action('publish', 'Publish to town hall') : ''}
 ${row ? `<h2>Revision history</h2>${list(t.all('SELECT * FROM revisions WHERE id=? ORDER BY version DESC', row.id), (v) => `<details><summary>v${v.version} · ${e(v.title)} · ${e(v.author)}</summary>${content(v)}${author && v.version !== row.version ? action('restore', 'Restore v' + v.version + ' as a new draft', hidden('old', v.version)) : ''}</details>`)}${history(t.all('SELECT * FROM events WHERE id=? ORDER BY seq DESC', row.id))}` : ''}
 </article>`;
}
