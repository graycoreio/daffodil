import {
  Component,
  DebugElement,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  template: `
    <daff-radio-group [formControl]="control">
      <daff-form-label>Fruit</daff-form-label>
      <daff-radio value="apple">Apple</daff-radio>
      <daff-radio value="grape">Grape</daff-radio>
    </daff-radio-group>
    <button type="button">Outside</button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_RADIO_COMPONENTS,
    ReactiveFormsModule,
  ],
})
class WrapperComponent {
  control = new FormControl('grape');
}

describe('@daffodil/design/radio | DaffRadioGroupComponent | Reactive forms', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let radios: DebugElement[];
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

    fixture.detectChanges();
    radios = fixture.debugElement.queryAll(By.css('daff-radio'));
    inputs = radios.map((radio) => radio.query(By.css('input[type="radio"]')).nativeElement);
  });

  it('should check the radio that matches the initial control value', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, true]);
  });

  it('should check the radio that matches a new control value', () => {
    wrapper.control.setValue('apple');
    fixture.detectChanges();

    expect(inputs.map((input) => input.checked)).toEqual([true, false]);
  });

  it('should update the control value and mark it dirty when a radio is clicked', () => {
    inputs[0].click();
    fixture.detectChanges();

    expect(wrapper.control.value).toEqual('apple');
    expect(wrapper.control.dirty).toBeTrue();
  });

  it('should disable every radio when the control is disabled', () => {
    wrapper.control.disable();
    fixture.detectChanges();

    expect(radios.every((radio) => radio.classes['daff-disabled'])).toBeTrue();
    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });

  it('should mark the control as touched when focus leaves the radio group', () => {
    inputs[1].focus();
    fixture.debugElement.query(By.css('button')).nativeElement.focus();

    expect(wrapper.control.touched).toBeTrue();
  });

  it('should not mark the control as touched when focus moves between radios', () => {
    inputs[1].focus();
    inputs[0].focus();

    expect(wrapper.control.touched).toBeFalse();
  });
});
