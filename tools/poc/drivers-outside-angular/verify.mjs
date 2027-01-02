import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { serve } from './serve.mjs';

const chrome = process.env.CHROME_BIN;
if (!chrome) {
  console.error('Set CHROME_BIN to a Chrome or Chromium binary.');
  process.exit(1);
}

const run = promisify(execFile);
const port = 4301;
const server = await serve(port);

try {
  for (const framework of ['react', 'vue']) {
    // Chrome prints the page as it is once the product has had time to load.
    // The server runs in this process, so the call to Chrome must not block it.
    const { stdout: dom } = await run(chrome, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--virtual-time-budget=10000',
      '--dump-dom',
      `http://127.0.0.1:${port}/${framework}/`,
    ], { maxBuffer: 64 * 1024 * 1024 });

    const rendered = dom.match(/<article id="product">.*?<\/article>/s)?.[0];
    assert.ok(rendered, `${framework} did not render a product:\n${dom}`);
    assert.match(rendered, /<h1>Magento Tee<\/h1>/);
    assert.match(rendered, /simple, \d+/);
    console.log(`${framework}: ${rendered}`);
  }
  console.log('ok');
} finally {
  server.close();
}
