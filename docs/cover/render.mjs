// Renders docs/cover/cover.html to docs/img/cover.png at 2x (2560 x 1280), the repository cover and social preview.
//   node docs/cover/render.mjs
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(execSync('npm root -g').toString().trim(), 'noop.js'));
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(path.join(HERE, 'cover.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
const out = path.resolve(HERE, '..', 'img', 'cover.png');
await page.screenshot({ path: out });
await browser.close();
console.log(`cover: ${out}`);
