import { TestBed } from '@angular/core/testing';
import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';
import {
  provideDaffCartInMemoryCartTransforms,
  provideDaffCartInMemoryExtraAttributesHook,
} from '@daffodil/cart/driver/in-memory';

import { DAFF_CART_IN_MEMORY_CART_TRANSFORMER } from './token';

describe('@daffodil/cart/driver/in-memory | DAFF_CART_IN_MEMORY_CART_TRANSFORMER', () => {
  it('should return the cart with empty extra attributes when nothing is provided', () => {
    const result = TestBed.inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMER)(<RequestInfo>{}, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: {}});
  });

  it('should use the extra attributes hook and the cart transforms that are provided', () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartInMemoryExtraAttributesHook(() => ({ fromHook: true })),
        provideDaffCartInMemoryCartTransforms(
          (cart) => ({ ...cart, extra_attributes: { ...cart.extra_attributes, fromTransform: true }}),
        ),
      ],
    });

    const result = TestBed.inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMER)(<RequestInfo>{}, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { fromHook: true, fromTransform: true }});
  });
});
