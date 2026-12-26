import {
  Component,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DaffDocFactory } from '@daffodil/docs/testing';
import {
  DaffArticleDoc,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsPageComponent } from './docs-page.component';
import { DaffioDocsDynamicContentComponentService } from '../../dynamic-content/dynamic-content-component.service';
import { DaffioDocsDynamicContent } from '../../dynamic-content/dynamic-content.type';

@Component({
  selector: 'daffio-mock-content',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class MockContentComponent implements DaffioDocsDynamicContent<DaffArticleDoc> {
  doc = input.required<DaffArticleDoc>();
}

describe('DaffioDocsPageComponent', () => {
  let component: DaffioDocsPageComponent;
  let fixture: ComponentFixture<DaffioDocsPageComponent>;
  let docFactory: DaffDocFactory;
  let doc: DaffArticleDoc;
  let testScheduler: TestScheduler;
  const stubActivatedRoute = {
    data: new BehaviorSubject({}),
  };
  let componentServiceSpy: jasmine.SpyObj<DaffioDocsDynamicContentComponentService>;

  beforeEach(waitForAsync(() => {
    componentServiceSpy = jasmine.createSpyObj('DaffioDocsDynamicContentComponentService', ['getComponent']);

    TestBed.configureTestingModule({
      imports: [
        DaffioDocsPageComponent,
        RouterTestingModule,
      ],
      providers: [
        { provide: ActivatedRoute, useValue: stubActivatedRoute },
        provideMockStore(),
      ],
    })
      .overrideComponent(
        DaffioDocsPageComponent,
        {
          remove: {
            providers: [
              DaffioDocsDynamicContentComponentService,
            ],
          },
          add: {
            providers: [
              {
                provide: DaffioDocsDynamicContentComponentService,
                useValue: componentServiceSpy,
              },
            ],
          },
        },
      )
      .compileComponents();

    docFactory = TestBed.inject(DaffDocFactory);

    doc = { ...docFactory.create(), type: DaffDocType.ARTICLE };

    componentServiceSpy.getComponent.and.returnValue(MockContentComponent);
    fixture = TestBed.createComponent(DaffioDocsPageComponent);
    component = fixture.componentInstance;
    stubActivatedRoute.data.next({ doc });
    fixture.detectChanges();

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize `doc$` to the resolved doc from the activated route', () => {
    testScheduler.run(({ expectObservable }) => {
      expectObservable(component.doc$).toBe('a', { a: doc });
    });
  });

  it('should render the dynamic component with the doc', () => {
    const docViewerComponent: MockContentComponent = fixture.debugElement.query(By.directive(MockContentComponent)).componentInstance;
    expect(docViewerComponent.doc()).toEqual(doc);
  });
});
