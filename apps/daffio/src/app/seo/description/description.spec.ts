import { ActivatedRouteSnapshot } from '@angular/router';

import {
  daffioGetDescriptionMeta,
  daffioGetOgDescriptionMeta,
  daffioGetRouteDescription,
} from './description';

describe('daffioGetRouteDescription', () => {
  it('should use the description of the doc that the page shows', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: {},
      firstChild: {
        data: {
          description: 'Documentation for Daffodil.',
          doc: { title: 'Drivers', path: '/docs/guides/essentials/drivers', meta: { description: 'Connect a storefront to Magento or Shopify.' }},
        },
        firstChild: null,
      },
    };

    expect(daffioGetRouteDescription(root)).toEqual('Connect a storefront to Magento or Shopify.');
  });

  it('should use the description in the data of the deepest route for a page without a doc', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: { description: 'Parent.' },
      firstChild: {
        data: { description: 'Want to work with us?' },
        firstChild: {
          data: {},
          firstChild: null,
        },
      },
    };

    expect(daffioGetRouteDescription(root)).toEqual('Want to work with us?');
  });

  it('should use the description in the route data for a doc without a description', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: { description: 'Documentation for Daffodil.' },
      firstChild: {
        data: { doc: { title: 'DaffCart', path: '/docs/api/cart/DaffCart' }},
        firstChild: null,
      },
    };

    expect(daffioGetRouteDescription(root)).toEqual('Documentation for Daffodil.');
  });

  it('should return undefined when neither a doc nor a route has a description', () => {
    const root = <ActivatedRouteSnapshot><unknown>{
      data: {},
      firstChild: {
        data: { doc: { title: 'DaffCart', path: '/docs/api/cart/DaffCart' }},
        firstChild: null,
      },
    };

    expect(daffioGetRouteDescription(root)).toBeUndefined();
  });
});

describe('daffioGetDescriptionMeta', () => {
  it('should build the description tag', () => {
    expect(daffioGetDescriptionMeta('Connect a storefront to Magento or Shopify.')).toEqual({
      name: 'description',
      content: 'Connect a storefront to Magento or Shopify.',
    });
  });

  it('should return undefined without a description', () => {
    expect(daffioGetDescriptionMeta(undefined)).toBeUndefined();
  });
});

describe('daffioGetOgDescriptionMeta', () => {
  it('should build the og:description tag', () => {
    expect(daffioGetOgDescriptionMeta('Connect a storefront to Magento or Shopify.')).toEqual({
      property: 'og:description',
      content: 'Connect a storefront to Magento or Shopify.',
    });
  });

  it('should return undefined without a description', () => {
    expect(daffioGetOgDescriptionMeta(undefined)).toBeUndefined();
  });
});
