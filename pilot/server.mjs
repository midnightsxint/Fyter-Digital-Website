import { createServer as httpsServer } from 'node:https';
import { inspectPDF, serviceConfig as spec } from './workflows.mjs';
import { createServer as httpServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { check, names, random, types } from './store.mjs';
import * as v from './views.mjs';

const css = readFileSync(new URL('./town.css', import.meta.url));
async function fields(req, origin) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    check(size <= 294912, 'Form too large.', 413);
    chunks.push(chunk);
  }
  const obj = Object.create(null);
  try {
    const form = await new Request(origin, {
      method: 'POST',
      body: Buffer.concat(chunks),
      headers: { 'Content-Type': req.headers['content-type'] || '' },
    }).formData();
    for (const [key, val] of form) {
      check(!Object.hasOwn(obj, key), 'Repeated field.', 400);
      if (key === 'upload') {
        if (!val.name && !val.size) continue;
        if (val.type === 'application/pdf') {
          obj.upload = inspectPDF(val.name, Buffer.from(await val.arrayBuffer()));
          continue;
        }
        check(val.type === 'text/plain' && val.size <= 32768, 'Attach UTF-8 plain text only.', 422);
        obj.upload = {
          name: val.name,
          text: new TextDecoder('utf-8', { fatal: true }).decode(await val.arrayBuffer()),
        };
      } else {
        check(typeof val === 'string', 'Unexpected attachment.', 400);
        obj[key] = val;
      }
    }
  } catch (err) {
    if (err.status) throw err;
    check(false, 'Invalid form or UTF-8 encoding.', 400);
  }
  return obj;
}
export function createApp(t, { ttl = 1800000, idle = 900000, tls = null, clock = Date.now } = {}) {
  const sessions = new Map(),
    failures = new Map(),
    cookie = (tls ? '__Host-alder_' : 'alder_') + random();
  let since = clock(),
    attempts = 0,
    requests = 0;
  const server = tls ? httpsServer : httpServer;
  return server({ ...tls, requestTimeout: 10000, headersTimeout: 10000 }, async (req, res) => {
    const send = (status, type, data) => {
      res.writeHead(status, { 'Content-Type': type + '; charset=utf-8' });
      res.end(data);
    };
    const redirect = (path, status = 303) => {
      res.writeHead(status, { Location: path });
      res.end();
    };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const protocol = tls ? 'https://' : 'http://';
    const origin = protocol + '127.0.0.1:' + req.socket.localPort;
    let s;
    const page = (title, body, status = 200) => send(status, 'text/html', v.layout(title, body, s));
    try {
      check(protocol + req.headers.host === origin && req.url.startsWith('/') && !req.url.startsWith('//'));
      const url = new URL(req.url, origin),
        p = url.pathname;
      check(url.origin === origin && ['POST', 'GET'].includes(req.method));
      const post = req.method === 'POST';
      if (post) check(req.headers.origin === origin);
      const f = post ? await fields(req, origin) : {};
      const sid = (req.headers.cookie || '')
        .split(/;\s*/)
        .find((k) => k.startsWith(cookie + '='))
        ?.split('=')[1];
      for (const [key, x] of sessions)
        if (Math.min(x.end, x.last + idle) <= clock()) {
          sessions.delete(key);
          t.event('accounts', 0, x.login, 'session expired');
        }
      if (clock() - since >= 60000) {
        since = clock();
        attempts = requests = 0;
        failures.clear();
      }
      s = sessions.get(sid);
      const u = s && t.user(s.login);
      if (!u || u.epoch !== s.epoch || u.dept !== s.dept || u.role !== s.role) {
        sessions.delete(sid);
        s = undefined;
      } else if (p !== '/town.css') s.last = clock();
      const setCookie = (id, age) =>
        res.setHeader(
          'Set-Cookie',
          cookie + '=' + id + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (tls ? '; Secure' : ''),
        );
      if (!post && p === '/town.css') return send(200, 'text/css', css);
      if (!post && p === '/') {
        const q = url.searchParams.get('q')?.slice(0, 100) || '',
          type = url.searchParams.get('type') || '';
        check(!type || Object.hasOwn(types, type), 'Unknown collection.', 400);
        return page('Town hall', v.home(t.search(q, type), q, type));
      }
      if (p === '/service') {
        if (!post) return page('Request a service', v.service);
        check(++requests <= 30, 'Try again in one minute.', 429);
        check(Object.keys(f).length === 2, 'Only sample choices are allowed.', 422);
        const ticket = t.service(f.topic, f.place);
        return page(
          'Service receipt',
          `<h1>Practice request #${ticket.id}</h1><p>Routed locally to ${names[ticket.dept]}.</p><p>Received · Exercise ${spec.version}. Only department staff can update this practice request.</p><a href="/">Return home</a>`,
        );
      }
      if (!post && p.startsWith('/legacy/')) {
        const target = t.one('SELECT id FROM items WHERE legacy=? AND live IS NOT NULL', p);
        if (target) return redirect('/record/' + target.id, 301);
      }
      const path = p.match(/^\/(record|files|staff)\/([a-z][a-z0-9-]{1,47})$/);
      if (!post && path && path[1] !== 'staff') {
        const r = t.published(path[2]);
        check(r, 'Record unavailable.', 404);
        if (path[1] === 'record') return page(r.title, v.record(t, r));
        check(r.file, 'Document unavailable.', 404);
        res.setHeader('Content-Disposition', 'attachment; filename="' + r.file + '"');
        if (r.file.endsWith('.pdf')) {
          const rev = t.version(r.id, r.version);
          const bytes = Buffer.from(rev.bytes, 'base64');
          inspectPDF(r.file, bytes);
          res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': bytes.length });
          res.end(bytes);
          return;
        }
        return send(200, 'text/plain', r.text);
      }
      if (p === '/staff/login') {
        if (!post) return page('Staff access', v.login);
        const actor = (f.login && t.one('SELECT login FROM users WHERE login=?', f.login)?.login) || 'unknown';
        const n = failures.get(actor) || 0;
        if (++attempts > 20 || n >= 5) {
          res.setHeader('Retry-After', String(Math.max(1, Math.ceil((60000 - clock() + since) / 1000))));
          if (attempts === 21 || (n === 5 && attempts < 21))
            t.event('accounts', 0, actor, 'sign-in rate limited');
          check(false, 'Too many attempts. Wait one minute.', 429);
        }
        const identity =
          f.login &&
          f.password &&
          f.login.length <= 32 &&
          f.password.length <= 128 &&
          t.authenticate(f.login, f.password);
        if (!identity) {
          failures.set(actor, n + 1);
          t.event('accounts', 0, actor, 'sign-in failed');
          check(false, 'Invalid credentials.', 401);
        }
        failures.delete(actor);
        t.event('accounts', 0, actor, 'session started');
        sessions.delete(sid);
        const id = random();
        sessions.set(id, { ...identity, last: clock(), end: clock() + ttl, csrf: random() });
        setCookie(id, Math.ceil(ttl / 1000));
        return redirect('/staff');
      }
      if (p === '/staff' || path?.[1] === 'staff') {
        if (!s && !post && p === '/staff') return redirect('/staff/login');
        check(s, 'Sign in to continue.', 401);
        const token = v.hidden('csrf', s.csrf);
        if (!post) {
          if (p === '/staff') return page('Workspace', v.desk(t, u, token));
          const id = path[2];
          check(id !== 'new' || u.role === 'author');
          const row = id === 'new' ? null : t.access(u, id);
          return page('Record details', v.editor(t, u, row, token));
        }
        check(f.csrf === s.csrf);
        if (p === '/staff/logout') {
          sessions.delete(sid);
          t.event('accounts', 0, s.login, 'signed out');
          setCookie('', 0);
          return redirect('/');
        }
        if (p === '/staff/account') {
          t.toggle(s.login, f.target);
          for (const [k, x] of sessions) if (x.login === f.target) sessions.delete(k);
          return redirect('/staff');
        }
        if (p === '/staff/ticket') {
          t.routeTicket(s.login, f.seq, f.expected);
          return redirect('/staff#inbox');
        }
        if (p === '/staff/save') {
          t.change(s.login, f.id, f);
          return redirect('/staff/' + f.id);
        }
      }
      return page('Unavailable', '<h1>Page unavailable</h1>', 404);
    } catch (err) {
      const status = err.status || 500;
      if (status === 500) console.error('Pilot request failed', err.code || 'internal');
      page(
        'Request incomplete',
        '<h1>Request incomplete</h1><p role="alert">' +
          v.e(status === 500 ? 'Internal error. Contact the operator.' : err.message) +
          '</p><p>Go back to correct your entry or reopen the latest revision.</p><a href="/staff">Staff access</a>',
        status,
      );
    }
  });
}
