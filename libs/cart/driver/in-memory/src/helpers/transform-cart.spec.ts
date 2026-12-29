import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';

import { daffCartInMemoryTransformCart } from './transform-cart';

describe('@daffodil/cart/driver/in-memory | daffCartInMemoryTransformCart', () => {
  it('should set the extra attributes with the extra attributes hook', () => {
    const result = daffCartInMemoryTransformCart(
      <RequestInfo>{},
      <DaffCart>{ id: 'cart' },
      (reqInfo, cart) => ({ cartId: cart.id }),
      [],
    );

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { cartId: 'cart' }});
  });

  it('should call the extra attributes hook with the stored cart when one is passed', () => {
    const result = daffCartInMemoryTransformCart(
      <RequestInfo>{},
      <DaffCart>{ id: 'returned' },
      (reqInfo, cart) => ({ cartId: cart.id }),
      [],
      <DaffCart>{ id: 'stored' },
    );

    expect(result).toEqual(<DaffCart>{ id: 'returned', extra_attributes: { cartId: 'stored' }});
  });

  it('should run the cart transforms in order, after the extra attributes hook', () => {
    const result = daffCartInMemoryTransformCart(
      <RequestInfo>{},
      <DaffCart>{ id: 'cart' },
      () => ({ fromHook: true }),
      [
        (cart) => ({ ...cart, extra_attributes: { ...cart.extra_attributes, order: ['first']}}),
        (cart) => ({ ...cart, extra_attributes: { ...cart.extra_attributes, order: [...cart.extra_attributes.order, 'second']}}),
      ],
    );

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { fromHook: true, order: ['first', 'second']}});
  });

  it('should pass the request to the cart transforms', () => {
    const result = daffCartInMemoryTransformCart(
      <RequestInfo>{ url: 'api/cart/cart' },
      <DaffCart>{ id: 'cart' },
      () => ({}),
      [
        (cart, reqInfo) => ({ ...cart, extra_attributes: { url: reqInfo.url }}),
      ],
    );

    expect(result).toEqual(<DaffCart>{ id: 'cart', extra_attributes: { url: 'api/cart/cart' }});
  });

  it('should not change the cart that it is passed', () => {
    const cart = <DaffCart>{ id: 'cart' };

    daffCartInMemoryTransformCart(<RequestInfo>{}, cart, () => ({ added: true }), []);

    expect(cart).toEqual(<DaffCart>{ id: 'cart' });
  });
});
