import type { Injector } from '@angular/core';
import { buildSchema } from 'graphql';
import { firstValueFrom } from 'rxjs';

import { DaffProductDriver } from '@daffodil/product/driver';

/**
 * What every resolver gets: the injector of the request.
 */
export interface DaffodilContext {
  injector: Injector;
}

/**
 * The Daffodil product models as a GraphQL schema.
 * The fields keep the names that they have on `DaffProduct`, so a client reads the same shape
 * that a driver returns.
 */
export const schema = buildSchema(`
  type DaffProductImage {
    id: ID!
    url: String!
    label: String
  }

  type DaffProductDiscount {
    amount: Float!
    percent: Float!
  }

  type DaffProduct {
    id: ID!
    url: String!
    canonicalUrl: String
    type: String!
    name: String!
    thumbnail: DaffProductImage
    images: [DaffProductImage!]
    price: Float
    discount: DaffProductDiscount
    in_stock: Boolean
    brand: String
    description: String
    short_description: String
    meta_title: String
    meta_description: String
  }

  type DaffProductDriverResponse {
    id: ID!
    products: [DaffProduct!]!
  }

  type Query {
    product(id: ID!): DaffProductDriverResponse
    productByUrl(url: String!): DaffProductDriverResponse
    products: [DaffProduct!]!
  }
`);

/**
 * Each resolver calls the method of the driver that has the same purpose and returns what it returns.
 */
export const rootValue = {
  product: ({ id }: { id: string }, { injector }: DaffodilContext) =>
    firstValueFrom(injector.get(DaffProductDriver).get(id)),
  productByUrl: ({ url }: { url: string }, { injector }: DaffodilContext) =>
    firstValueFrom(injector.get(DaffProductDriver).getByUrl(url)),
  products: (_: unknown, { injector }: DaffodilContext) =>
    firstValueFrom(injector.get(DaffProductDriver).getAll()),
};
