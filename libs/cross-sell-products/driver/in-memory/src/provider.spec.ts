import { TestBed } from '@angular/core/testing';
import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';
import { DAFF_CART_IN_MEMORY_CART_TRANSFORMS } from '@daffodil/cart/driver/in-memory';
import {
  DaffProduct,
  DaffProductTypeEnum,
} from '@daffodil/product';
import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';

import { provideInMemoryCrossSellProductsDriver } from './provider';

describe('@daffodil/cross-sell-products/driver/in-memory | provideInMemoryCrossSellProductsDriver', () => {
  let products: DaffProduct[];

  beforeEach(() => {
    products = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: DaffInMemoryBackendProductService, useValue: { get products() {
          return products;
        } }},
        provideInMemoryCrossSellProductsDriver(),
      ],
    });
  });

  it('should add the products of the product backend that are not in the cart to the cart', () => {
    products = [
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
    ];
    const [transform] = TestBed.inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMS);

    const result = transform(<DaffCart><unknown>{ id: 'cart', items: [{ id: 'item', product_id: 'a' }]}, <RequestInfo>{});

    expect(result.crossSells).toEqual([
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
    ]);
  });

  it('should add at most three products', () => {
    products = [
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      { id: 'c', type: DaffProductTypeEnum.Simple, url: '/c', name: 'C', thumbnail: null },
      { id: 'd', type: DaffProductTypeEnum.Simple, url: '/d', name: 'D', thumbnail: null },
    ];
    const [transform] = TestBed.inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMS);

    const result = transform(<DaffCart><unknown>{ id: 'cart', items: []}, <RequestInfo>{});

    expect(result.crossSells.map(({ id }) => id)).toEqual(['a', 'b', 'c']);
  });

  it('should keep the other fields of the cart', () => {
    const [transform] = TestBed.inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMS);

    const result = transform(<DaffCart><unknown>{ id: 'cart', items: []}, <RequestInfo>{});

    expect(result).toEqual(<DaffCart><unknown>{ id: 'cart', items: [], crossSells: []});
  });
});
