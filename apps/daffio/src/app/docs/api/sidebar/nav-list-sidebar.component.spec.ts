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
                ],
              },
            }),
          },
        },
      ],
    });
    await TestBed.inject(Router).navigateByUrl('/docs/api/analytics/DaffAnalyticsModule');
    fixture = TestBed.createComponent(DaffioApiNavListSidebarContainer);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  };

  it('should open the package of the active symbol on first render', async () => {
    await setup('browser');

    const link: HTMLElement = fixture.nativeElement.querySelector('a[href="/docs/api/analytics/DaffAnalyticsModule"]');
    expect(link.classList).toContain('selected');
    expect(link.closest('li').classList).not.toContain('hidden');
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-expanded')).toEqual('true');
  });

  it('should leave closed nodes out of the server render', async () => {
    await setup('server');

    expect(fixture.nativeElement.querySelector('button').textContent).toContain('@daffodil/analytics');
    expect(fixture.nativeElement.querySelector('a')).toBeNull();
  });
});
