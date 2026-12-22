import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { COMPANY } from '../src/config/company';
import { Statement } from '../src/components/Statement';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/chromium' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const logo = 'data:image/webp;base64,' + readFileSync('public' + COMPANY.logo.src).toString('base64');
  const css = readFileSync('src/statement.css', 'utf8');
  await page.setContent(
    `<!DOCTYPE html><html lang="en"><head><title>${COMPANY.legalName} Municipal Capability Statement</title><style>body{margin:0}@page{size:letter;margin:0.55in}${css}</style></head><body>${renderToStaticMarkup(<Statement logo={logo} />)}</body></html>`,
  );
  await page.pdf({
    path: 'public' + COMPANY.capabilityPdfUrl,
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });
  await page.setContent('<style>body{margin:0}</style>' + readFileSync('public/og-fyter-digital.svg', 'utf8'));
  await page.screenshot({ path: 'public/og-fyter-digital.png' });
} finally {
  await browser.close();
}
