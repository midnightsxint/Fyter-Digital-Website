import { get } from 'node:https';
import { readFileSync } from 'node:fs';
const target = 'https://127.0.0.1:' + (process.env.ALDER_PORT || 4317);
for (const [path, marker] of [
  ['/', 'Town hall, online'],
  ['/staff/login', 'Sign in'],
]) {
  await new Promise((resolve, reject) => {
    const req = get(
      target + path,
      { ca: readFileSync(process.env.ALDER_CA || process.env.ALDER_TLS_CERT), timeout: 3500 },
      (r) => {
        let body = '';
        r.on('data', (chunk) => {
          if (body.length < 64000) body += chunk;
        });
        r.on('end', () =>
          r.statusCode === 200 && body.includes(marker) && r.headers['x-robots-tag']?.includes('noindex')
            ? resolve()
            : reject(Error('Unexpected synthetic response')),
        );
      },
    );
    req.on('timeout', () => req.destroy(Error('Health timeout')));
    req.on('error', reject);
  });
}
console.log('OK · TLS and private preview checks');
