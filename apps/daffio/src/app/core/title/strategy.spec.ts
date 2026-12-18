import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import {
  provideRouter,
  TitleStrategy,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { DaffioTitleStrategy } from './strategy';

@Component({
  template: '',
})
class TestPageComponent {}

describe('DaffioTitleStrategy', () => {
  let title: Title;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'support',
            component: TestPageComponent,
            title: 'Support',
          },
          {
            path: 'docs/packages/product/drivers',
            component: TestPageComponent,
            resolve: {
              doc: () => ({
                id: '/docs/packages/product/drivers',
                title: 'Drivers',
                kind: 'PACKAGE',
                path: '/docs/packages/product/drivers',
                sourcePath: '/libs/product/guides/drivers.md',
                breadcrumbs: [
                  { label: 'Docs', path: '/docs' },
                  { label: 'Packages', path: '/docs/packages' },
                  { label: '@daffodil/product', path: '/docs/packages/product' },
                  { label: 'Drivers', path: '/docs/packages/product/drivers' },
                ],
              }),
            },
          },
          {
            path: 'why-pwa',
            component: TestPageComponent,
          },
        ]),
        { provide: TitleStrategy, useClass: DaffioTitleStrategy },
      ],
    });

    title = TestBed.inject(Title);
    harness = await RouterTestingHarness.create();
  });

  it('should use the title of a route', async () => {
    await harness.navigateByUrl('/support');

    expect(title.getTitle()).toEqual('Support | Daffodil');
  });

  it('should use the title of the doc that a route shows', async () => {
    await harness.navigateByUrl('/docs/packages/product/drivers');

    expect(title.getTitle()).toEqual('Drivers | @daffodil/product | Daffodil');
  });

  it('should use the default title for a page without a title or a doc', async () => {
    await harness.navigateByUrl('/docs/packages/product/drivers');
    await harness.navigateByUrl('/why-pwa');

    expect(title.getTitle()).toEqual('Daffodil - A frontend toolkit for ecommerce');
  });
});
