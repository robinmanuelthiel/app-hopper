import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch({ executablePath: process.env.CHROME_PATH });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
const root = new URL('../', import.meta.url);
const origin = 'http://social-preview.local';
const types = new Map([
  ['/scripts/social-preview.html', 'text/html'],
  ['/site/assets/fonts/dm-sans.woff2', 'font/woff2'],
  ['/site/assets/fonts/newsreader.woff2', 'font/woff2'],
  ['/site/assets/grasshopper.svg', 'image/svg+xml'],
  ['/site/src/valley.js', 'text/javascript'],
]);
try {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    const contentType = types.get(url.pathname);
    if (url.origin !== origin || !contentType) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL(url.pathname.slice(1), root)), contentType });
  });
  const page = await context.newPage();
  await page.goto(origin + '/scripts/social-preview.html');
  await page.waitForFunction(() => document.querySelector('#valley').width === 1200);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('site/assets/og-image.png', root)), type: 'png' });
} finally {
  await context.close();
  await browser.close();
}
