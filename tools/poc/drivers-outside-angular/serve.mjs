import {
  existsSync,
  readFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';

import { MagentoSimpleProductFactory } from '@daffodil/product/driver/magento/2.4.7/testing';

import {
  bundle,
  outdir,
} from './build.mjs';

const contentTypes = { '.html': 'text/html', '.js': 'text/javascript' };

/**
 * Builds the pages and serves them, with a fake Magento at `/graphql` that answers
 * every request with one product.
 */
export const serve = async (port) => {
  await bundle();
  const product = new MagentoSimpleProductFactory().create({ sku: 'sku-1', name: 'Magento Tee' });

  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');

    if (pathname === '/graphql') {
      response.writeHead(200, { 'content-type': 'application/json' })
        .end(JSON.stringify({ data: { products: { __typename: 'Products', items: [product]}}}));
      return;
    }

    const file = `${outdir}${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`;
    if (!existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': contentTypes[extname(file)] }).end(readFileSync(file));
  });

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return server;
};

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4300);
  await serve(port);
  console.log(`React: http://localhost:${port}/react/`);
  console.log(`Vue:   http://localhost:${port}/vue/`);
}
