import { ID } from '@daffodil/core';
import {
  DaffExternallyResolvableUrl,
  DaffExternallyResolvedUrl,
} from '@daffodil/external-router';
import { DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION } from '@daffodil/external-router/driver';
import {
  MagentoRoute,
  MagentoUrlRewriteEntityTypeEnum,
} from '@daffodil/external-router/driver/magento';

import { transformResolutionToResolvableUrlv243 } from './resolution-to-resolvable-url';
import { createMagentoCategoryRoute } from '../../testing/create-category';
import { createMagentoProductRoute } from '../../testing/create-product-route';
import { createMagentoRoutable } from '../../testing/create-routable';

describe('@daffodil/external-router/driver/magento | transformResolutionToResolvableUrlv243', () => {
  const id: ID = 'id';
  let url: string;
  let route: MagentoRoute;
  let resolvableUrl: DaffExternallyResolvableUrl;

  beforeEach(() => {
    url = 'url';
    route = createMagentoProductRoute({
      relative_url: `/${url}?query=param#fragment`,
      uid: id,
    });
    resolvableUrl = {
      id,
      url,
      type: MagentoUrlRewriteEntityTypeEnum.PRODUCT,
      code: 200,
    };
  });

  it('should return a resolvable url with the correct values', () => {
    const result = transformResolutionToResolvableUrlv243(route);
    expect(result.type).toEqual(MagentoUrlRewriteEntityTypeEnum.PRODUCT);
    expect(result.url).toEqual(url);
    expect(result.id).toEqual(id);
    expect(result.code).toEqual(200);
  });

  const testCases: Array<{ kind: string; routeData: MagentoRoute; result: DaffExternallyResolvableUrl }> = [
    {
      kind: 'product',
      routeData: createMagentoProductRoute({
        relative_url: `/url?query=param#fragment`,
        name: 'Test Name',
        meta_title: 'Test Title',
        meta_description: 'Test Description',
        canonical_url: 'test-url.html',
        rating_summary: 50,
        review_count: 100,
        uid: id,
        sku: 'test-sku',
        image: {
          __typename: 'ProductImage',
          url: 'https://example.com/test.jpg',
        },
        stock_status: 'IN_STOCK',
        price_range: {
          __typename: 'PriceRange',
          maximum_price: {
            __typename: 'ProductPrice',
            final_price: {
              __typename: 'Money',
              value: 20.99,
              currency: 'USD',
            },
            regular_price: {
              __typename: 'Money',
              value: 30.99,
              currency: 'USD',
            },
          },
          minimum_price: {
            __typename: 'ProductPrice',
            final_price: {
              __typename: 'Money',
              value: 20.99,
              currency: 'USD',
            },
            regular_price: {
              __typename: 'Money',
              value: 30.99,
              currency: 'USD',
            },
          },
        },
      }),
      result: {
        type: 'PRODUCT',
        url: 'url',
        id,
        code: 200,
        data: {
          canonical_url: 'test-url.html',
          meta_description: 'Test Description',
          title: 'Test Title',
          schema: {
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: 'Test Title',
            description: 'Test Description',
            sku: 'test-sku',
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '2.5',
              reviewCount: 100,
            },
            image: 'https://example.com/test.jpg',
            url: 'test-url.html',
            offers: { '@type': 'Offer',
              url: 'test-url.html',
              availability: 'https://schema.org/InStock',
              priceSpecification: [
                { '@type': 'UnitPriceSpecification', price: 20.99, priceCurrency: 'USD' },
                { '@type': 'UnitPriceSpecification', priceType: 'https://schema.org/ListPrice', price: 30.99, priceCurrency: 'USD' },
              ]},
          },
        },
      },
    },
    {
      kind: 'category',
      routeData: createMagentoCategoryRoute({
        uid: id,
        relative_url: '/category.html',
        canonical_url: '/category.html',
        name: 'Test Category',
      }),
      result: {
        type: 'CATEGORY',
        url: 'category.html',
        id,
        code: 200,
        data: {
          title: 'Test Category',
          canonical_url: '/category.html',
          meta_description: undefined,
          schema: {
            '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: [  ],
          },
        },
      },
    },
    {
      kind: 'routable',
      routeData: createMagentoRoutable({
        relative_url: 'unknown.html',
      }),
      result: {
        id: null,
        type: null,
        url: null,
        code: 404,
      },
    },
  ];

  testCases.forEach(( { kind, routeData, result }) => {
    it(`should transform a ${kind} route`, () => {
      expect(
        transformResolutionToResolvableUrlv243(routeData),
      ).toEqual(result);
    });
  });


  it('should return name if meta_title is falsy', () => {
    const routeWithSeoData = createMagentoProductRoute({
      relative_url: `/${url}?query=param#fragment`,
      name: 'Test Name',
      meta_title: null,
      meta_description: 'Test Description',
      canonical_url: 'test-url.html',
      uid: id,
      sku: 'test-sku',
    });

    expect(
      (<DaffExternallyResolvedUrl>transformResolutionToResolvableUrlv243(routeWithSeoData)).data?.title,
    ).toEqual('Test Name');
  });

  it('should return an empty title if meta_title and name are falsy', () => {
    const routeWithSeoData = createMagentoProductRoute({
      relative_url: `/${url}?query=param#fragment`,
      name: null,
      meta_title: null,
      meta_description: 'Test Description',
      canonical_url: 'test-url.html',
      uid: id,
      sku: 'test-sku',
    });

    expect(
      (<DaffExternallyResolvedUrl>transformResolutionToResolvableUrlv243(routeWithSeoData)).data?.title,
    ).toEqual('');
  });

  it('should transform a route with no relative_url to the not found response', () => {
    expect(
      transformResolutionToResolvableUrlv243(createMagentoProductRoute({ relative_url: null, uid: id })),
    ).toEqual(DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION);
  });

  it('should transform a route with no id to the not found response', () => {
    expect(
      transformResolutionToResolvableUrlv243(createMagentoCategoryRoute({ relative_url: '/category.html', uid: '' })),
    ).toEqual(DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION);
  });

  it('should leave the prices out of the schema of a product with no maximum_price', () => {
    const routeWithoutMaximumPrice = createMagentoProductRoute({
      relative_url: `/${url}`,
      uid: id,
      price_range: {
        __typename: 'PriceRange',
        maximum_price: null,
        minimum_price: {
          __typename: 'ProductPrice',
          final_price: { __typename: 'Money', value: 20.99, currency: 'USD' },
          regular_price: { __typename: 'Money', value: 30.99, currency: 'USD' },
        },
      },
    });

    const offers = <{ priceSpecification: Array<Record<string, unknown>> }>(<DaffExternallyResolvedUrl>transformResolutionToResolvableUrlv243(routeWithoutMaximumPrice)).data?.schema?.['offers'];

    expect(offers.priceSpecification[0]['price']).toBeUndefined();
    expect(offers.priceSpecification[1]['price']).toBeUndefined();
  });
});
