import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/wraithnet0x/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const only = args.length ? new Set(args) : null;

const jobs = [
  { name: 'landing-hero', file: 'src/landing.html', out: 'mockups/01-landing-hero.png', width: 1600, height: 1000, dsf: 1.5, fullPage: false },
  { name: 'landing-full', file: 'src/landing.html', out: 'mockups/02-landing-full.png', width: 1440, height: 1000, dsf: 1.25, fullPage: true },
  { name: 'app', file: 'src/app.html', out: 'mockups/03-app-cliente.png', width: 1600, height: 1000, dsf: 1.5, fullPage: false },
  { name: 'dashboard', file: 'src/dashboard.html', out: 'mockups/04-dashboard.png', width: 1600, height: 1000, dsf: 1.5, fullPage: false },
  { name: 'overview', file: 'src/overview.html', out: 'mockups/05-overview.png', width: 1600, height: 1000, dsf: 1.5, fullPage: false },
];

const browser = await chromium.launch();
fs.mkdirSync(path.join(root, 'mockups'), { recursive: true });
for (const job of jobs) {
  if (only && !only.has(job.name)) continue;
  const page = await browser.newPage({ viewport: { width: job.width, height: job.height }, deviceScaleFactor: job.dsf });
  const url = 'file://' + path.join(root, job.file);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(root, job.out), fullPage: job.fullPage });
  console.log('saved', job.out);
  await page.close();
}
await browser.close();
