import {
  describe,
  expect,
  it,
} from 'vitest';

import { getPackageInfo } from './render';

describe('getPackageInfo', () => {
  it('should list the exports in the order of their roles, and the packages inside it last', () => {
    const tags = { tagsByName: new Map() };
    const info = getPackageInfo({
      docType: 'package',
      id: 'cart',
      name: '@daffodil/cart',
      exports: [
        { docType: 'package', id: 'cart/testing', name: '@daffodil/cart/testing', exports: [], tags },
        { docType: 'type-alias', id: 'DaffCartCoupon', name: 'DaffCartCoupon', role: 'type', tags },
        { docType: 'class', id: 'DaffCartStorageService', name: 'DaffCartStorageService', role: 'service', tags },
      ],
    });

    expect(info.children.map(({ id }) => id)).toEqual(['DaffCartStorageService', 'DaffCartCoupon', 'cart/testing']);
  });
});
