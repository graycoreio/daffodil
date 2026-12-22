
import { faker } from '@faker-js/faker/locale/en_US';

import { ShopifyImageNode } from '@daffodil/driver/shopify/types';

import { shopifyIdTransformer } from './shopify-id-transform';

/**
 * Transforms an abstract `ShopifyImageNode` into a concrete type (e.g. ShopifyProductImageNode) by modifying the Shopify id
 *
 * @param node - default ShopifyImageNode created by factory (id initially left empty)
 * @param type - name of Shopify image object (e.g. CollectionImage, ProductImage)
 */
export const shopifyImageTransformer = (node: ShopifyImageNode, type: string): ShopifyImageNode => ({
  id: shopifyIdTransformer(`${faker.number.int({ min: 10000000000 })}`, type),
  altText: node.altText,
  url: node.url,
});
