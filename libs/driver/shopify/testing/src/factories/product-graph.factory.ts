import { Injectable } from '@angular/core';

import { DaffModelFactory } from '@daffodil/core/testing';
import { ShopifyProductConnection } from '@daffodil/platform-types-shopify';

import { ShopifyPageInfoFactory } from './page-info.factory';
import { ShopifyProductNodeFactory } from './product-node.factory';

class MockShopifyProductGraph implements ShopifyProductConnection {
  __typename = <const>'ProductConnection';
  nodes = this.shopifyProductNodeFactory.createMany();
  edges = [];
  filters = [];
  pageInfo = this.shopifyPageInfoFactory.create();

  constructor(
    protected shopifyProductNodeFactory: ShopifyProductNodeFactory,
    protected shopifyPageInfoFactory: ShopifyPageInfoFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class ShopifyProductGraphFactory extends DaffModelFactory<ShopifyProductConnection, typeof MockShopifyProductGraph> {
  constructor(
    shopifyProductNodeFactory: ShopifyProductNodeFactory,
    shopifyPageInfoFactory: ShopifyPageInfoFactory,

  ){
    super(MockShopifyProductGraph, shopifyProductNodeFactory, shopifyPageInfoFactory);
  }
}
