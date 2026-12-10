import {
  ChangeDetectionStrategy,
  Component,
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
  minLength,
} from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

type Channel = 'email' | 'sms' | 'push';

@Component({
  template: `
    <daff-checkbox-group [formField]="notificationsForm.channels">
      <daff-checkbox-group-label>Notifications</daff-checkbox-group-label>
      <daff-checkbox value="email">Email</daff-checkbox>
      <daff-checkbox value="sms">Text message</daff-checkbox>
      <daff-checkbox value="push">Push notification</daff-checkbox>
    </daff-checkbox-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
    FormField,
  ],
})
class WrapperComponent {
  isDisabled = signal(false);

  model = signal<{ channels: Channel[] }>({ channels: ['sms']});

  notificationsForm = form(this.model, (path) => {
    minLength(path.channels, 1);
    disabled(path.channels, () => this.isDisabled());
  });
}

describe('@daffodil/design/checkbox | DaffCheckboxGroupComponent | Signal forms', () => {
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

  it('should check the checkboxes that match the initial field value', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
  });

  it('should check the checkboxes that match a new model value', () => {
    wrapper.model.set({ channels: ['email', 'push']});
    fixture.detectChanges();

    expect(inputs.map((input) => input.checked)).toEqual([true, false, true]);
  });

  it('should update the model and mark the field dirty when a checkbox is checked', () => {
    inputs[0].click();
    fixture.detectChanges();

    expect(wrapper.model()).toEqual({ channels: ['sms', 'email']});
    expect(wrapper.notificationsForm.channels().dirty()).toBeTrue();
  });

  it('should make the field invalid when no checkbox is checked', () => {
    inputs[1].click();
    fixture.detectChanges();

    expect(wrapper.model()).toEqual({ channels: []});
    expect(wrapper.notificationsForm.channels().invalid()).toBeTrue();
  });

  it('should disable every checkbox when the field is disabled', () => {
    wrapper.isDisabled.set(true);
    fixture.detectChanges();

    expect(inputs.every((input) => input.disabled)).toBeTrue();
  });
});
