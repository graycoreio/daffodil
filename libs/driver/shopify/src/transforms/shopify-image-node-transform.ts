
import { faker } from '@faker-js/faker/locale/en_US';

import { ShopifyImage } from '@daffodil/platform-types-shopify';

import { shopifyIdTransformer } from './shopify-id-transform';


/**
 * Transforms an abstract `ShopifyImage` into a concrete type (e.g. ProductImage) by modifying the Shopify id
 *
 * @param node - default `ShopifyImage` created by factory (id initially left empty)
 * @param type - name of Shopify image object (e.g. CollectionImage, ProductImage)
 */
export const shopifyImageTransformer = (node: ShopifyImage, type: string): ShopifyImage => ({
  ...node,
  id: shopifyIdTransformer(`${faker.number.int({ min: 10000000000 })}`, type),
});
