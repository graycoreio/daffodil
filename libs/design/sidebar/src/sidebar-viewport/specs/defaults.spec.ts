import { A11yModule } from '@angular/cdk/a11y';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { DaffSidebarViewportComponent } from './../sidebar-viewport.component';
import { DaffSidebarComponent } from '../../sidebar/sidebar.component';

describe('@daffodil/design/sidebar | DaffSidebarViewportComponent | Defaults', () => {
  let fixture: ComponentFixture<DaffSidebarViewportComponent>;
  let component: DaffSidebarViewportComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        A11yModule,
        DaffSidebarViewportComponent,
        DaffSidebarComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffSidebarViewportComponent);
    component = fixture.componentInstance;

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not shift the content by default', () => {
    expect(component._isContentShifted).toBeFalse();
    expect(component._shift).toEqual('0px');
    expect(fixture.nativeElement.classList).not.toContain('under-open');
  });
});
