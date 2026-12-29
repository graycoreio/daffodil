import { TestBed } from '@angular/core/testing';
import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';
import {
  provideDaffCartInMemoryCartTransforms,
  provideDaffCartInMemoryExtraAttributesHook,
} from '@daffodil/cart/driver/in-memory';

import { DaffInMemoryBackendCartTransformer } from './cart-transformer.service';

describe('@daffodil/cart/driver/in-memory | DaffInMemoryBackendCartTransformer', () => {
  it('should return the cart with empty extra attributes when nothing is provided', () => {
    const result = TestBed.inject(DaffInMemoryBackendCartTransformer).transform(<RequestInfo>{}, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: {}});
  });

  it('should set the extra attributes with the extra attributes hook', () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartInMemoryExtraAttributesHook((reqInfo, cart) => ({ cartId: cart.id })),
      ],
    });

    const result = TestBed.inject(DaffInMemoryBackendCartTransformer).transform(<RequestInfo>{}, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { cartId: 'cart' }});
  });

  it('should call the extra attributes hook with the stored cart when one is passed', () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartInMemoryExtraAttributesHook((reqInfo, cart) => ({ cartId: cart.id })),
      ],
    });

    const result = TestBed.inject(DaffInMemoryBackendCartTransformer).transform(<RequestInfo>{}, <DaffCart>{ id: 'returned' }, <DaffCart>{ id: 'stored' });

    expect(result).toEqual(<DaffCart>{ id: 'returned', extra_attributes: { cartId: 'stored' }});
  });

  it('should run the cart transforms in the order that they are provided, after the extra attributes hook', () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartInMemoryExtraAttributesHook(() => ({ fromHook: true })),
        provideDaffCartInMemoryCartTransforms(
          (cart) => ({ ...cart, extra_attributes: { ...cart.extra_attributes, order: ['first']}}),
          (cart) => ({ ...cart, extra_attributes: { ...cart.extra_attributes, order: [...cart.extra_attributes.order, 'second']}}),
        ),
      ],
    });

    const result = TestBed.inject(DaffInMemoryBackendCartTransformer).transform(<RequestInfo>{}, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { fromHook: true, order: ['first', 'second']}});
  });

  it('should pass the request to the cart transforms', () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartInMemoryCartTransforms(
          (cart, reqInfo) => ({ ...cart, extra_attributes: { url: reqInfo.url }}),
        ),
      ],
    });

    const result = TestBed.inject(DaffInMemoryBackendCartTransformer).transform(<RequestInfo>{ url: 'api/cart/cart' }, <DaffCart>{ id: 'cart' });

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { url: 'api/cart/cart' }});
  });
});
