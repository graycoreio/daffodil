import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { daffSeoRouterMetaProvider } from '@daffodil/seo/router';

import { provideDaffioDescription } from './provider';

@Component({
  template: '',
})
class TestPageComponent {}

describe('provideDaffioDescription', () => {
  let meta: Meta;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'docs/packages/product/drivers',
            component: TestPageComponent,
            resolve: {
              doc: () => ({
                id: '/docs/packages/product/drivers',
                title: 'Drivers',
                path: '/docs/packages/product/drivers',
                sourcePath: '/libs/product/guides/drivers.md',
                breadcrumbs: [],
                meta: { description: 'Connect product data to Magento or Shopify.' },
              }),
            },
          },
          {
            path: 'support',
            component: TestPageComponent,
            data: { description: 'Want to work with us?' },
          },
          {
            path: 'why-pwa',
            component: TestPageComponent,
          },
        ]),
        daffSeoRouterMetaProvider(),
        provideDaffioDescription(),
      ],
    });

    meta = TestBed.inject(Meta);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    meta.removeTag('name="description"');
    meta.removeTag('property="og:description"');
  });

  describe('when navigating to a doc', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/docs/packages/product/drivers');
    });

    it('should set the description of the doc', () => {
      expect(meta.getTag('name="description"')?.content).toEqual('Connect product data to Magento or Shopify.');
      expect(meta.getTag('property="og:description"')?.content).toEqual('Connect product data to Magento or Shopify.');
    });

    describe('and then to a page with a description in its route data', () => {
      beforeEach(async () => {
        await harness.navigateByUrl('/support');
      });

      it('should set the description of the route', () => {
        expect(meta.getTag('name="description"')?.content).toEqual('Want to work with us?');
        expect(meta.getTag('property="og:description"')?.content).toEqual('Want to work with us?');
      });
    });

    describe('and then to a page without a description', () => {
      beforeEach(async () => {
        await harness.navigateByUrl('/why-pwa');
      });

      it('should remove the description', () => {
        expect(meta.getTag('name="description"')).toBeNull();
        expect(meta.getTag('property="og:description"')).toBeNull();
      });
    });
  });
});
