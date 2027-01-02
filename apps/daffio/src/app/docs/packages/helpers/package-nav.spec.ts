import {
  daffioDocsFindPackage,
  daffioDocsPackageGuideList,
  daffioDocsPackagePath,
} from './package-nav';

describe('daffioDocsPackagePath', () => {
  it('should return the path of a package that has a single page', () => {
    expect(daffioDocsPackagePath(
      { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
    )).toEqual('/docs/packages/auth');
  });

  it('should return the path of the first guide of a package that has several guides', () => {
    expect(daffioDocsPackagePath({
      id: 'cart',
      title: '@daffodil/cart',
      children: [
        { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
        { id: 'state', title: 'State', path: '/docs/packages/cart/state', children: []},
      ],
    })).toEqual('/docs/packages/cart');
  });

  it('should look into a nested section when the first guide has no page of its own', () => {
    expect(daffioDocsPackagePath({
      id: 'cart',
      title: '@daffodil/cart',
      children: [
        {
          id: 'drivers',
          title: 'Drivers',
          children: [
            { id: '', title: 'Overview', path: '/docs/packages/cart/drivers', children: []},
          ],
        },
      ],
    })).toEqual('/docs/packages/cart/drivers');
  });
});

describe('daffioDocsFindPackage', () => {
  it('should find a package by the path of its single page', () => {
    expect(daffioDocsFindPackage({
      id: '',
      title: '',
      children: [
        { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
        { id: 'forms', title: '@daffodil/forms', path: '/docs/packages/forms', children: []},
      ],
    }, '/docs/packages/forms')).toEqual(
      { id: 'forms', title: '@daffodil/forms', path: '/docs/packages/forms', children: []},
    );
  });

  it('should find a package by the path of a nested guide', () => {
    expect(daffioDocsFindPackage({
      id: '',
      title: '',
      children: [
        { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
        {
          id: 'cart',
          title: '@daffodil/cart',
          children: [
            { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
            {
              id: 'drivers',
              title: 'Drivers',
              children: [
                { id: 'custom', title: 'Custom driver', path: '/docs/packages/cart/drivers/custom', children: []},
              ],
            },
          ],
        },
      ],
    }, '/docs/packages/cart/drivers/custom')?.id).toEqual('cart');
  });

  it('should return null when no package has a page at the path', () => {
    expect(daffioDocsFindPackage({
      id: '',
      title: '',
      children: [
        { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
      ],
    }, '/docs/packages/cart')).toBeNull();
  });
});

describe('daffioDocsPackageGuideList', () => {
  it('should list the guides of a package that has several guides', () => {
    expect(daffioDocsPackageGuideList({
      id: 'cart',
      title: '@daffodil/cart',
      children: [
        { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
        { id: 'state', title: 'State', path: '/docs/packages/cart/state', children: []},
      ],
    }).children).toEqual([
      { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
      { id: 'state', title: 'State', path: '/docs/packages/cart/state', children: []},
    ]);
  });

  it('should list an overview entry for a package that has a single page', () => {
    expect(daffioDocsPackageGuideList(
      { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
    ).children).toEqual([
      { id: 'auth', title: 'Overview', path: '/docs/packages/auth', children: []},
    ]);
  });
});
