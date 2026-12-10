import {
  ChangeDetectionStrategy,
  Component,
  DebugElement,
} from '@angular/core';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { DaffCheckboxGroupLabelDirective } from './checkbox-group-label.directive';

@Component({
  template: `<daff-checkbox-group-label>Label</daff-checkbox-group-label>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffCheckboxGroupLabelDirective,
  ],
})
class WrapperComponent {}

describe('@daffodil/design/checkbox | DaffCheckboxGroupLabelDirective', () => {
  let wrapper: WrapperComponent;
  let de: DebugElement;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapper = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(wrapper).toBeTruthy();
  });
});
