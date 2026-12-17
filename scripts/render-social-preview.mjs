import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = await chromium.connectOverCDP(process.env.CDP_URL || 'http://127.0.0.1:9222');
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
try {
  await context.route('**/*', route => route.abort());
  const page = await context.newPage();
  await page.setContent(await readFile(new URL('./social-preview.html', import.meta.url), 'utf8'));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('../site/assets/og-image.png', import.meta.url)), type: 'png' });
} finally {
  await context.close();
  await browser.close();
}
