import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';

import { execute } from './execute.mts';

const magentoUrl = process.env.MAGENTO_URL;
const port = Number(process.env.PORT ?? 4000);

if (!magentoUrl) {
  console.error('Set MAGENTO_URL to the URL of Magento\'s GraphQL endpoint.');
  process.exit(1);
}

createServer(async (request, response) => {
  if (request.method !== 'POST' || request.url !== '/graphql') {
    response.writeHead(404).end();
    return;
  }

  try {
    const { query, variables } = JSON.parse(await text(request));
    const result = await execute({
      query,
      variables,
      magentoUrl,
      token: request.headers.authorization?.replace(/^Bearer /, ''),
    });
    response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(result));
  } catch (error) {
    response.writeHead(400, { 'content-type': 'application/json' }).end(JSON.stringify({ errors: [{ message: String(error) }]}));
  }
}).listen(port, () => {
  console.log(`Daffodil GraphQL server on http://localhost:${port}/graphql, in front of ${magentoUrl}`);
});
