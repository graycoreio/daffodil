import { Injectable } from '@angular/core';

import { DaffModelFactory } from '@daffodil/core/testing';
import { ShopifyProductPriceRange } from '@daffodil/platform-types-shopify';

import { ShopifyMoneyFactory } from './money.factory';

class MockShopifyProductVariantsPriceRange implements ShopifyProductPriceRange {
  __typename = <const>'ProductPriceRange';
  maxVariantPrice = this.shopifyMoneyFactory.create();
  minVariantPrice = this.shopifyMoneyFactory.create();
  constructor(
    protected shopifyMoneyFactory: ShopifyMoneyFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class ShopifyProductVariantsPriceRangeFactory extends DaffModelFactory<ShopifyProductPriceRange, typeof MockShopifyProductVariantsPriceRange> {
  constructor(
    shopifyMoneyFactory: ShopifyMoneyFactory,
  ){
    super(MockShopifyProductVariantsPriceRange, shopifyMoneyFactory);
  }
}
