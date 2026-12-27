// Regeneration changes the approved byte digests. Review the rendered fixtures and manifest together.
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
const manifest = {};
try {
  const page = await browser.newPage();
  for (const [file, title, category, when, items] of [
    [
      'agenda.pdf',
      'Library access meeting',
      'Agenda',
      'May 6, 2027 at 6 p.m. Eastern',
      [
        'Review the step-free entrance and seating.',
        'Discuss the bridge path and library crossing.',
        'Invite public comment.',
      ],
    ],
    [
      'minutes.pdf',
      'Library access minutes',
      'Minutes',
      'May 6, 2027 at 6 p.m. Eastern',
      [
        'Staff demonstrated the step-free entrance.',
        'The committee requested an accessible crossing map.',
        'The chair closed public comment at 6:45 p.m.',
      ],
    ],
  ]) {
    const caption = 'Alder Crossing · Fictional training record';
    const location = 'Meeting room, Alder Crossing Library';
    const heading = category + ' / ' + title;
    await page.setContent(`<!doctype html><html lang="en"><title>${heading}</title><style>
 @page{size:letter;margin:.8in} body{font:15pt/1.5 Arial,sans-serif;color:#133b3b;border-top:8px solid #0d5959}h1{font:700 28pt Georgia,serif}li{padding:12px 0}p{margin:10px 0}strong{color:#125954}</style>
 <p><strong>${caption}</strong></p><h1>${heading}</h1><p>${when}</p><p>${location}</p><ol>${items.map((item) => '<li>' + item + '</li>').join('')}</ol></html>`);
    const bytes = await page.pdf({
      path: 'pilot/' + file,
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    });
    manifest[file] = {
      category,
      text: [caption, heading, when, location, ...items.map((x, i) => i + 1 + '. ' + x)].join('\n'),
      sha256: createHash('sha256').update(bytes).digest('hex'),
    };
  }
  writeFileSync('pilot/documents.json', JSON.stringify(manifest, null, 2) + '\n');
} finally {
  await browser.close();
}
