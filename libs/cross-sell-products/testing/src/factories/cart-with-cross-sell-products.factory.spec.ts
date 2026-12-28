import { TestBed } from '@angular/core/testing';

import { DaffCart } from '@daffodil/cart';
import { DaffCartCrossSellProducts } from '@daffodil/cross-sell-products';
import { DaffProductTestingModule } from '@daffodil/product/testing';

import { DaffCartWithCrossSellProductsFactory } from './cart-with-cross-sell-products.factory';

describe('@daffodil/cross-sell-products/testing | DaffCartWithCrossSellProductsFactory', () => {
  let factory: DaffCartWithCrossSellProductsFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffProductTestingModule,
      ],
      providers: [
        DaffCartWithCrossSellProductsFactory,
      ],
    });

    factory = TestBed.inject(DaffCartWithCrossSellProductsFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {

    let result: DaffCart & DaffCartCrossSellProducts;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return at least one cross-sell product', () => {
      expect(result.crossSells.length).toBeGreaterThan(0);
    });
  });
});
