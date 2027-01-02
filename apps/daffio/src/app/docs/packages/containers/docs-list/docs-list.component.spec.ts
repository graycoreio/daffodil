import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import {
  provideRouter,
  Router,
} from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { DaffRouterDataService } from '@daffodil/router';

import { DaffioDocsPackagesListContainer } from './docs-list.component';
import { DaffioRouteData } from '../../../../core/router/route.type';

describe('DaffioDocsPackagesListContainer', () => {
  let component: DaffioDocsPackagesListContainer;
  let fixture: ComponentFixture<DaffioDocsPackagesListContainer>;
  let router: Router;
  let data: BehaviorSubject<DaffioRouteData>;

  beforeEach(async () => {
    data = new BehaviorSubject<DaffioRouteData>({
      index: {
        children: [
          { id: 'auth', title: '@daffodil/auth', path: '/docs/packages/auth', children: []},
          { id: 'cart', title: '@daffodil/cart', path: '/docs/packages/cart', children: []},
        ],
      },
      packageIndex: {
        id: 'cart',
        title: '@daffodil/cart',
        children: [
          { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
          { id: 'state', title: 'State', path: '/docs/packages/cart/state', children: []},
        ],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        DaffioDocsPackagesListContainer,
        NoopAnimationsModule,
      ],
      providers: [
        provideRouter([]),
        {
          provide: DaffRouterDataService,
          useValue: { data$: data },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(DaffioDocsPackagesListContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should offer every package in the select', () => {
    expect(component.packages()).toEqual([
      { title: '@daffodil/auth', path: '/docs/packages/auth' },
      { title: '@daffodil/cart', path: '/docs/packages/cart' },
    ]);
  });

  it('should select the package of the current page', () => {
    expect(component.selected()).toEqual({ title: '@daffodil/cart', path: '/docs/packages/cart' });
  });

  it('should render the select as filled on the first render', () => {
    expect(fixture.nativeElement.querySelector('.daff-form-field').classList).toContain('daff-raised');
  });

  it('should list only the guides of the package of the current page', () => {
    expect(component.list()?.children.map((guide) => guide.title)).toEqual(['Overview', 'State']);
  });

  it('should render only the guides of the package of the current page', () => {
    const items: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.daff-tree-item'));

    expect(items.map((item) => item.textContent?.trim())).toEqual(['Overview', 'State']);
  });

  it('should follow the page to another package', () => {
    data.next({
      index: data.value['index'],
      packageIndex: {
        id: 'auth',
        title: '@daffodil/auth',
        path: '/docs/packages/auth',
        children: [
          { id: '', title: 'Overview', path: '/docs/packages/auth', children: []},
        ],
      },
    });
    fixture.detectChanges();

    expect(component.selected()).toEqual({ title: '@daffodil/auth', path: '/docs/packages/auth' });
    expect(component.list()?.children.map((guide) => guide.title)).toEqual(['Overview']);
  });

  describe('when the page changes to one that is not in a package', () => {
    beforeEach(() => {
      data.next({ index: data.value['index'] });
      fixture.detectChanges();
    });

    it('should remove the select', () => {
      expect(fixture.nativeElement.querySelector('daffio-docs-package-select')).toBeNull();
    });

    it('should list no guides', () => {
      expect(fixture.nativeElement.querySelector('.daff-tree-item')).toBeNull();
    });

    describe('and then back to one in a package', () => {
      beforeEach(() => {
        data.next({
          index: data.value['index'],
          packageIndex: {
            id: 'auth',
            title: '@daffodil/auth',
            path: '/docs/packages/auth',
            children: [
              { id: '', title: 'Overview', path: '/docs/packages/auth', children: []},
            ],
          },
        });
        fixture.detectChanges();
      });

      it('should create the select as filled', () => {
        expect(fixture.nativeElement.querySelector('.daff-form-field').classList).toContain('daff-raised');
      });
    });
  });

  it('should go to the first page of the package that the user chooses', async () => {
    spyOn(router, 'navigateByUrl');

    component.navigate({ title: '@daffodil/auth', path: '/docs/packages/auth' });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/docs/packages/auth');
  });
});
