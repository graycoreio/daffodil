import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { DaffRouterDataService } from '@daffodil/router';

import { DaffioDocsPackageCardsContainer } from './package-cards.component';
import { DaffioRouteData } from '../../../../core/router/route.type';

describe('DaffioDocsPackageCardsContainer', () => {
  let component: DaffioDocsPackageCardsContainer;
  let fixture: ComponentFixture<DaffioDocsPackageCardsContainer>;
  let dataSpy: BehaviorSubject<DaffioRouteData>;

  beforeEach(waitForAsync(() => {
    dataSpy = new BehaviorSubject({});

    TestBed.configureTestingModule({
      imports: [
        DaffioDocsPackageCardsContainer,
      ],
      providers: [
        {
          provide: DaffRouterDataService,
          useValue: jasmine.createSpyObj('DaffRouterDataService', [], { data$: dataSpy }),
        },
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffioDocsPackageCardsContainer);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no packages before the nav index loads', () => {
    expect(component.packagesList()).toEqual([]);
  });

  it('should link each package card to the path of its nav item, or of its first child', () => {
    dataSpy.next({
      index: {
        id: 'packages',
        title: 'Packages',
        children: [
          { id: 'auth', title: 'Auth', path: '/docs/packages/auth', children: []},
          {
            id: 'analytics',
            title: 'Analytics',
            children: [{ id: 'analytics/README', title: 'Overview', path: '/docs/packages/analytics', children: []}],
          },
        ],
      },
    });

    expect(component.packagesList()).toEqual([
      { title: 'Auth', path: '/docs/packages/auth', description: '' },
      { title: 'Analytics', path: '/docs/packages/analytics', description: '' },
    ]);
  });
});
