import assert from 'node:assert/strict';

import { MagentoSimpleProductFactory } from '@daffodil/product/driver/magento/2.4.7/testing';

import { execute } from './execute.mts';

const magentoUrl = 'https://magento.test/graphql';
const magentoProduct = new MagentoSimpleProductFactory().create({ sku: 'sku-1', name: 'Magento Tee' });

// Stands in for Magento: records each request and answers with a Magento product.
const magentoRequests: Array<{ operation: string; authorization: string }> = [];
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  magentoRequests.push({
    operation: new URL(request.url).searchParams.get('operationName'),
    authorization: request.headers.get('authorization'),
  });
  return Response.json({ data: { products: { __typename: 'Products', items: [magentoProduct]}}});
};

const query = `
  query Product($id: ID!) {
    product(id: $id) {
      id
      products { id name type url in_stock price thumbnail { url label } }
    }
  }
`;

const first = await execute({ query, variables: { id: 'sku-1' }, magentoUrl, token: 'token-of-first-customer' });
const second = await execute({ query, variables: { id: 'sku-1' }, magentoUrl, token: 'token-of-second-customer' });
const anonymous = await execute({ query, variables: { id: 'sku-1' }, magentoUrl });

// The server answers with Daffodil's model, not Magento's.
assert.equal(first.errors, undefined);
const product = (first.data.product as any).products[0];
assert.equal(product.id, 'sku-1');
assert.equal(product.name, 'Magento Tee');
assert.equal(product.type, 'simple');
assert.equal(product.in_stock, true);
assert.equal(typeof product.price, 'number');
assert.deepEqual(second.data, first.data);
assert.deepEqual(anonymous.data, first.data);

// Each request went to Magento by itself, with its own token.
assert.deepEqual(magentoRequests, [
  { operation: 'MagentoGetAProduct', authorization: 'Bearer token-of-first-customer' },
  { operation: 'MagentoGetAProduct', authorization: 'Bearer token-of-second-customer' },
  { operation: 'MagentoGetAProduct', authorization: null },
]);

console.log(JSON.stringify(first.data, null, 2));
console.log('ok');
process.exit(0);
