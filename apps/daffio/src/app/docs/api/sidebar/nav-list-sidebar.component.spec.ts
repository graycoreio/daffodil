import { PLATFORM_ID } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import {
  provideRouter,
  Router,
} from '@angular/router';
import { of } from 'rxjs';

import { DaffRouterDataService } from '@daffodil/router';

import { DaffioApiNavListSidebarContainer } from './nav-list-sidebar.component';

describe('DaffioApiNavListSidebarContainer', () => {
  let fixture: ComponentFixture<DaffioApiNavListSidebarContainer>;

  const setup = async (platform: 'browser' | 'server') => {
    TestBed.configureTestingModule({
      imports: [
        DaffioApiNavListSidebarContainer,
      ],
      providers: [
        provideRouter([{ path: '**', children: []}]),
        { provide: PLATFORM_ID, useValue: platform },
        {
          provide: DaffRouterDataService,
          useValue: {
            data$: of({
              index: {
                id: '',
                title: '',
                children: [
                  {
                    id: 'analytics',
                    title: '@daffodil/analytics',
                    path: '/docs/api/analytics',
                    children: [
                      {
                        id: 'analytics/src/DaffAnalyticsModule',
                        title: 'DaffAnalyticsModule',
                        path: '/docs/api/analytics/DaffAnalyticsModule',
                        children: [],
                      },
                    ],
                  },
                  {
                    id: 'cart',
                    title: '@daffodil/cart',
                    path: '/docs/api/cart',
                    children: [
                      {
                        id: 'cart/src/DaffCart',
                        title: 'DaffCart',
                        path: '/docs/api/cart/DaffCart',
                        children: [],
                      },
                    ],
                  },
                ],
              },
            }),
          },
        },
      ],
    });
    await TestBed.inject(Router).navigateByUrl('/docs/api/analytics/DaffAnalyticsModule#fragment');
    fixture = TestBed.createComponent(DaffioApiNavListSidebarContainer);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  };

  it('should open the package of the active symbol on first render', async () => {
    await setup('browser');

    const link: HTMLElement = fixture.nativeElement.querySelector('a[href="/docs/api/analytics/DaffAnalyticsModule"]');
    expect(link.classList).toContain('selected');
    const item = link.closest('li');
    expect(item).not.toBeNull();
    expect(item?.classList).not.toContain('hidden');
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-expanded')).toEqual('true');
  });

  it('should render the package of the active symbol open on the server and leave closed nodes out', async () => {
    await setup('server');

    const buttons: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons.map((button) => button.getAttribute('aria-expanded'))).toEqual(['true', 'false']);
    const links: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map((link) => link.textContent)).toEqual(['DaffAnalyticsModule']);
  });
});
