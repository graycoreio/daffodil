import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import {
  ActivatedRoute,
  provideRouter,
} from '@angular/router';
import { of } from 'rxjs';

import { DaffioDocsDesignComponentOverviewPageComponent } from './component-overview.component';

describe('DaffioDocsDesignComponentOverviewPageComponent', () => {
  let component: DaffioDocsDesignComponentOverviewPageComponent;
  let fixture: ComponentFixture<DaffioDocsDesignComponentOverviewPageComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffioDocsDesignComponentOverviewPageComponent,
      ],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              title: 'Components',
              subtitle: 'Reusable UI elements.',
              folder: 'components',
              index: {
                id: 'design',
                title: 'Design',
                path: '/docs/design',
                children: [
                  {
                    id: 'components',
                    title: 'Components',
                    path: '/docs/design/components',
                    children: [
                      { id: 'button', title: 'Button', path: '/docs/design/components/button', description: 'A button.', children: []},
                      { id: 'card', title: 'Card', path: '/docs/design/components/card', description: 'A card.', children: []},
                    ],
                  },
                ],
              },
            }),
          },
        },
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffioDocsDesignComponentOverviewPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a card for each component of the folder', () => {
    const titles = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[daffCardTitle]')).map((el) => el.textContent.trim());

    expect(titles).toEqual(['Button', 'Card']);
  });
});
