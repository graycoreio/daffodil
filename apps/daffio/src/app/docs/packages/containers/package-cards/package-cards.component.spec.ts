import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DaffRouterDataService } from '@daffodil/router';

import { DaffioDocsPackageCardsContainer } from './package-cards.component';
import { DaffioRoute } from '../../../../core/router/route.type';

describe('DaffioDocsPackageCardsContainer', () => {
  let component: DaffioDocsPackageCardsContainer;
  let fixture: ComponentFixture<DaffioDocsPackageCardsContainer>;
  let dataSpy: BehaviorSubject<DaffioRoute['data']>;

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

  it('should link each package card to the path of its nav item, or of its first child', () => {
    const scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
    scheduler.run(({ expectObservable }) => {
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

      expectObservable(component.packagesList$).toBe('a', {
        a: [
          { title: 'Auth', path: '/docs/packages/auth', description: '' },
          { title: 'Analytics', path: '/docs/packages/analytics', description: '' },
        ],
      });
    });
  });
});
