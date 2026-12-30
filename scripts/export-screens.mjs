import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/wraithnet0x/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
fs.mkdirSync(path.join(root, 'assets/exports'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await page.goto('file://' + path.join(root, 'src/app.html'), { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const names = ['app-home', 'app-booking', 'app-reservations'];
for (let i = 0; i < 3; i++) {
  const el = page.locator(`.phone-col:nth-child(${i + 1}) .screen-wrap`);
  await el.screenshot({ path: path.join(root, `assets/exports/${names[i]}.png`) });
  console.log('saved', names[i]);
}
await browser.close();
