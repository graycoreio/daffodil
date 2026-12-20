import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';

import { DaffDocsNavList } from '@daffodil/docs-compiler/contract';

import { daffioDocsIndexResolver } from './resolver';

describe('daffioDocsIndexResolver', () => {
  it('should resolve the default export of the loaded index', async () => {
    const index: DaffDocsNavList = {
      id: 'packages',
      title: 'Packages',
      path: '/docs/packages',
      children: [
        {
          id: 'cart',
          title: 'Cart',
          path: '/docs/packages/cart',
          children: [],
        },
      ],
    };
    const loader = jasmine.createSpy('loader').and.resolveTo({ default: index });

    const result = await daffioDocsIndexResolver(loader)(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{});

    expect(result).toEqual(index);
    expect(loader).toHaveBeenCalledWith();
  });
});
