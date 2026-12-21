import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { daffSeoRouterMetaProvider } from '@daffodil/seo/router';

import { provideDaffioOpenGraph } from './provider';

@Component({
  template: '',
})
class TestPageComponent {}

describe('provideDaffioOpenGraph', () => {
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
                breadcrumbs: [
                  { label: 'Docs', path: '/docs' },
                  { label: 'Packages', path: '/docs/packages' },
                  { label: '@daffodil/product', path: '/docs/packages/product' },
                  { label: 'Drivers', path: '/docs/packages/product/drivers' },
                ],
                og: { image: 'og/docs/packages/product/drivers.webp' },
              }),
            },
          },
          {
            path: 'why-pwa',
            component: TestPageComponent,
          },
        ]),
        daffSeoRouterMetaProvider(),
        provideDaffioOpenGraph('https://www.daff.io'),
      ],
    });

    meta = TestBed.inject(Meta);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    meta.removeTag('property="og:image"');
    meta.removeTag('property="og:title"');
  });

  describe('when navigating to a doc', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/docs/packages/product/drivers');
    });

    it('should set the image of the doc', () => {
      expect(meta.getTag('property="og:image"')?.content).toEqual('https://www.daff.io/assets/og/docs/packages/product/drivers.webp');
    });

    it('should set the title of the doc', () => {
      expect(meta.getTag('property="og:title"')?.content).toEqual('Drivers | @daffodil/product');
    });

    describe('and then to a page without a doc', () => {
      beforeEach(async () => {
        await harness.navigateByUrl('/why-pwa');
      });

      it('should set the default image', () => {
        expect(meta.getTag('property="og:image"')?.content).toEqual('https://www.daff.io/assets/og/default.webp');
      });

      it('should remove the title of the doc', () => {
        expect(meta.getTag('property="og:title"')).toBeNull();
      });
    });
  });
});
