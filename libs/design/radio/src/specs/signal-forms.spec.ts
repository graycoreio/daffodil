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
import {
  disabled,
  form,
  FormField,
  required,
} from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

type Fruit = 'apple' | 'grape';

@Component({
  template: `
    <daff-radio-group [formField]="fruitForm.fruit">
      <daff-form-label>Fruit</daff-form-label>
      <daff-radio value="apple">Apple</daff-radio>
      <daff-radio value="grape">Grape</daff-radio>
    </daff-radio-group>
    <button type="button">Outside</button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_RADIO_COMPONENTS,
    FormField,
  ],
})
class WrapperComponent {
  isDisabled = signal(false);

  model = signal<{ fruit: Fruit | null }>({ fruit: 'grape' });

  fruitForm = form(this.model, (path) => {
    required(path.fruit);
    disabled(path.fruit, () => this.isDisabled());
  });
}

describe('@daffodil/design/radio | DaffRadioGroupComponent | Signal forms', () => {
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

  it('should check the radio that matches the initial field value', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, true]);
  });

  it('should check the radio that matches a new model value', () => {
    wrapper.model.set({ fruit: 'apple' });
    fixture.detectChanges();

    expect(inputs.map((input) => input.checked)).toEqual([true, false]);
  });

  it('should update the model and mark the field dirty when a radio is clicked', () => {
    inputs[0].click();
    fixture.detectChanges();

    expect(wrapper.model()).toEqual({ fruit: 'apple' });
    expect(wrapper.fruitForm.fruit().dirty()).toBeTrue();
  });

  it('should make the field invalid when the model has no fruit', () => {
    wrapper.model.set({ fruit: null });
    fixture.detectChanges();

    expect(wrapper.fruitForm.fruit().invalid()).toBeTrue();
    expect(inputs.some((input) => input.checked)).toBeFalse();
  });

  it('should disable every radio when the field is disabled', () => {
    wrapper.isDisabled.set(true);
    fixture.detectChanges();

    expect(radios.every((radio) => radio.classes['daff-disabled'])).toBeTrue();
    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });

  it('should mark the field as touched when focus leaves the radio group', () => {
    inputs[1].focus();
    fixture.debugElement.query(By.css('button')).nativeElement.focus();

    expect(wrapper.fruitForm.fruit().touched()).toBeTrue();
  });
});
