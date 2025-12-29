import playwright from 'playwright';

(async () => {
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', (msg) => {
    const type = msg.type();
    const text = msg.text();
    console.log(`[console:${type}] ${text}`);
  });
  page.on('pageerror', (err) => {
    console.error('[pageerror]', err.message, err.stack);
  });

  try {
    const url = 'http://127.0.0.1:3000/';
    console.log('Opening', url);
    await page.goto(url, { waitUntil: 'networkidle' });
    console.log('Loaded');
    // give it a short time to run client code
    await page.waitForTimeout(2000);

    // try to read any <pre> (ErrorBoundary output) or body text
    try {
      const pre = await page.$('pre');
      if (pre) {
        const text = await pre.innerText();
        console.log('---- <pre> content start ----');
        console.log(text);
        console.log('---- <pre> content end ----');
      } else {
        const body = await page.content();
        console.log('No <pre> found; page content length:', body.length);
      }
    } catch (e) {
      console.error('Error reading page content:', e.message);
    }
  } catch (e) {
    console.error('Error navigating:', e);
  } finally {
    await browser.close();
  }
  process.exit(0);
})();