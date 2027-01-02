import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { DaffDocType } from '@daffodil/docs-compiler/contract';
import { DaffSchemaService } from '@daffodil/seo';
import { provideDaffSeoRouterSchema } from '@daffodil/seo/router';

import { daffioSetRouteBreadcrumbSchema } from './route';

@Component({
  template: '',
})
class TestPageComponent {}

describe('daffioSetRouteBreadcrumbSchema', () => {
  it('should add the schema next to the data the route already has', () => {
    const route = <ActivatedRouteSnapshot><unknown>{
      data: {
        sidebarMode: 'side-fixed',
        daffSeoData: { title: 'Drivers' },
      },
    };

    daffioSetRouteBreadcrumbSchema('https://www.daff.io', route, {
      id: '/docs/packages/product',
      type: DaffDocType.ARTICLE,
      title: '@daffodil/product',
      path: '/docs/packages/product',
      sourcePath: '/libs/product/README.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
      ],
    });

    expect(route.data).toEqual({
      sidebarMode: 'side-fixed',
      daffSeoData: {
        title: 'Drivers',
        schema: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Docs', item: 'https://www.daff.io/docs' },
            { '@type': 'ListItem', position: 2, name: '@daffodil/product', item: 'https://www.daff.io/docs/packages/product' },
          ],
        },
      },
    });
  });

  it('should leave the route as it is for a doc without breadcrumbs', () => {
    const route = <ActivatedRouteSnapshot><unknown>{
      data: { sidebarMode: 'side-fixed' },
    };

    daffioSetRouteBreadcrumbSchema('https://www.daff.io', route, {
      id: '/docs/packages/product',
      type: DaffDocType.ARTICLE,
      title: '@daffodil/product',
      path: '/docs/packages/product',
      sourcePath: '/libs/product/README.md',
      breadcrumbs: [],
    });

    expect(route.data).toEqual({ sidebarMode: 'side-fixed' });
  });

  describe('when a resolver calls it during a navigation', () => {
    let harness: RouterTestingHarness;
    let schemaService: DaffSchemaService<unknown>;

    beforeEach(async () => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([
            {
              path: 'docs/packages/product',
              component: TestPageComponent,
              resolve: {
                doc: (route: ActivatedRouteSnapshot) => {
                  const doc = {
                    id: '/docs/packages/product',
                    type: DaffDocType.ARTICLE,
                    title: '@daffodil/product',
                    path: '/docs/packages/product',
                    sourcePath: '/libs/product/README.md',
                    breadcrumbs: [
                      { label: 'Docs', path: '/docs' },
                      { label: '@daffodil/product', path: '/docs/packages/product' },
                    ],
                  };
                  daffioSetRouteBreadcrumbSchema('https://www.daff.io', route, doc);
                  return doc;
                },
              },
            },
            {
              path: 'why-pwa',
              component: TestPageComponent,
            },
          ]),
          provideDaffSeoRouterSchema(),
        ],
      });

      schemaService = TestBed.inject(DaffSchemaService);
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/docs/packages/product');
    });

    afterEach(() => {
      schemaService.remove();
    });

    it('should put the breadcrumbs in the schema of the page', () => {
      expect(JSON.parse(schemaService.getSchema())).toEqual([
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Docs', item: 'https://www.daff.io/docs' },
            { '@type': 'ListItem', position: 2, name: '@daffodil/product', item: 'https://www.daff.io/docs/packages/product' },
          ],
        },
      ]);
    });

    it('should drop the breadcrumbs on a page without a doc', async () => {
      await harness.navigateByUrl('/why-pwa');

      expect(JSON.parse(schemaService.getSchema())).toEqual([]);
    });
  });
});
