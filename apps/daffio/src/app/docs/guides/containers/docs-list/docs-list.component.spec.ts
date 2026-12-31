import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { DaffioDocsGuidesListContainer } from './docs-list.component';

describe('DaffioDocsGuidesListContainer', () => {
  let component: DaffioDocsGuidesListContainer;
  let fixture: ComponentFixture<DaffioDocsGuidesListContainer>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DaffioDocsGuidesListContainer,
        RouterTestingModule,
        NoopAnimationsModule],
      providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffioDocsGuidesListContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
