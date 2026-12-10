import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import {
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';

import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

@Component({
  template: `
    <daff-checkbox-group [formControl]="control">
      <daff-checkbox-group-label>Sizes</daff-checkbox-group-label>
      @for (size of sizes; track size.id) {
        <daff-checkbox [value]="size">{{ size.label }}</daff-checkbox>
      }
    </daff-checkbox-group>
    <button type="button">Outside</button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
    ReactiveFormsModule,
  ],
})
class WrapperComponent {
  sizes = [
    { id: 1, label: 'Small' },
    { id: 2, label: 'Medium' },
    { id: 3, label: 'Large' },
  ];

  control = new FormControl([this.sizes[1]], Validators.required);
}

describe('@daffodil/design/checkbox | DaffCheckboxGroupComponent | Reactive forms', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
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
    inputs = fixture.debugElement.queryAll(By.css('input[type="checkbox"]')).map((input) => input.nativeElement);
  });

  it('should check the checkboxes that match the initial control value', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
  });

  it('should check the checkboxes that match a new control value', () => {
    wrapper.control.setValue([wrapper.sizes[0], wrapper.sizes[2]]);
    fixture.detectChanges();

    expect(inputs.map((input) => input.checked)).toEqual([true, false, true]);
  });

  it('should uncheck every checkbox when the control value is null', () => {
    wrapper.control.setValue(null);
    fixture.detectChanges();

    expect(inputs.map((input) => input.checked)).toEqual([false, false, false]);
  });

  it('should set the control value to the values of the checked checkboxes and mark it dirty', () => {
    inputs[2].click();
    fixture.detectChanges();

    expect(wrapper.control.value).toEqual([
      { id: 2, label: 'Medium' },
      { id: 3, label: 'Large' },
    ]);
    expect(wrapper.control.dirty).toBeTrue();
  });

  it('should make a required control invalid when the last checkbox is unchecked', () => {
    inputs[1].click();
    fixture.detectChanges();

    expect(wrapper.control.value).toEqual([]);
    expect(wrapper.control.invalid).toBeTrue();
  });

  it('should show a required indicator when the control is required', () => {
    expect(fixture.debugElement.query(By.css('.daff-checkbox-group__label')).nativeElement.textContent).toContain('*');
  });

  it('should disable every checkbox when the control is disabled', () => {
    wrapper.control.disable();
    fixture.detectChanges();

    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });

  it('should mark the control as touched when focus leaves the group', () => {
    inputs[0].dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: fixture.debugElement.query(By.css('button')).nativeElement,
    }));

    expect(wrapper.control.touched).toBeTrue();
  });

  it('should not mark the control as touched when focus moves between checkboxes', () => {
    inputs[0].dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: inputs[1],
    }));

    expect(wrapper.control.touched).toBeFalse();
  });
});
