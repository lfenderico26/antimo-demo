import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/wraithnet0x/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await page.goto('file://' + path.join(root, 'src/deck.html'), { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

// Preview dell'ultima slide (flow) per QA visivo
const slides = page.locator('.slide');
const last = slides.last();
await last.screenshot({ path: path.join(root, 'mockups/06-come-funziona.png') });
console.log('saved mockups/06-come-funziona.png');

await page.pdf({
  path: path.join(root, 'mockups/Antimo-Mockup.pdf'),
  width: '1600px',
  height: '1000px',
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
console.log('saved mockups/Antimo-Mockup.pdf');
await browser.close();
