import {
  Component,
  DebugElement,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import {
  DAFF_RADIO_COMPONENTS,
  DaffRadioSetComponent,
} from '@daffodil/design/radio';

@Component({
  template: `
    <daff-radio-set id="fruits" orientation="horizontal" [(value)]="value" [disabled]="disabled()">
      <daff-form-label>Fruit</daff-form-label>
      <daff-radio value="apple">Apple</daff-radio>
      <daff-radio value="grape">Grape</daff-radio>
    </daff-radio-set>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
})
class WrapperComponent {
  value = signal<string>('grape');
  disabled = signal(false);
}

describe('@daffodil/design/radio | DaffRadioSetComponent', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let de: DebugElement;
  let component: DaffRadioSetComponent;
  let inputs: HTMLInputElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapper = fixture.componentInstance;
    de = fixture.debugElement.query(By.css('daff-radio-set'));
    component = de.componentInstance;

    fixture.detectChanges();
    inputs = fixture.debugElement.queryAll(By.css('input[type="radio"]')).map((input) => input.nativeElement);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should behave like a radio group', () => {
    expect(de.classes).toEqual(jasmine.objectContaining({
      'daff-radio-group': true,
      'daff-horizontal': true,
    }));
    expect(de.attributes['role']).toEqual('radiogroup');
    expect(de.attributes['aria-labelledby']).toEqual('fruits-label');
  });

  it('should check the radio with the matching value', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, true]);
  });

  it('should update the value when a radio is clicked', () => {
    inputs[0].click();
    fixture.detectChanges();

    expect(wrapper.value()).toEqual('apple');
  });

  it('should disable every radio when it is disabled', () => {
    wrapper.disabled.set(true);
    fixture.detectChanges();

    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });
});
