import { ActivatedRouteSnapshot } from '@angular/router';

import { daffioGetRouteDoc } from './route-doc';

describe('daffioGetRouteDoc', () => {
  it('should find the doc of a nested route', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: {},
      firstChild: {
        data: { docKind: 'GUIDE' },
        firstChild: {
          data: { doc: { title: 'Drivers', path: '/docs/guides/essentials/drivers' }},
          firstChild: null,
        },
      },
    };

    expect(daffioGetRouteDoc(root)).toEqual(<any>{ title: 'Drivers', path: '/docs/guides/essentials/drivers' });
  });

  it('should prefer the doc of the deepest route', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: { doc: { title: 'Parent', path: '/docs/packages/cart' }},
      firstChild: {
        data: { doc: { title: 'Child', path: '/docs/packages/cart/usage' }},
        firstChild: null,
      },
    };

    expect(daffioGetRouteDoc(root)).toEqual(<any>{ title: 'Child', path: '/docs/packages/cart/usage' });
  });

  it('should return undefined when no route has a doc', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: {},
      firstChild: {
        data: {},
        firstChild: null,
      },
    };

    expect(daffioGetRouteDoc(root)).toBeUndefined();
  });
});
