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

import { DAFF_SWATCH_COMPONENTS } from '@daffodil/design/swatch';

type Color = 'red' | 'blue';

@Component({
  template: `
    <daff-swatch-group aria-label="Color" [formField]="colorForm.color">
      <daff-swatch value="red" color="#d32f2f" aria-label="Red"></daff-swatch>
      <daff-swatch value="blue" color="#1976d2" aria-label="Blue"></daff-swatch>
    </daff-swatch-group>
    <button type="button">Outside</button>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_SWATCH_COMPONENTS,
    FormField,
  ],
})
class WrapperComponent {
  isDisabled = signal(false);

  model = signal<{ color: Color | null }>({ color: 'blue' });

  colorForm = form(this.model, (path) => {
    required(path.color);
    disabled(path.color, () => this.isDisabled());
  });
}

describe('@daffodil/design/swatch | DaffSwatchGroupComponent | Signal forms', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let swatches: DebugElement[];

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
    swatches = fixture.debugElement.queryAll(By.css('daff-swatch'));
  });

  it('should select the swatch that matches the initial field value', () => {
    expect(swatches[1].classes['daff-selected']).toBeTrue();
  });

  it('should select the swatch that matches a new model value', () => {
    wrapper.model.set({ color: 'red' });
    fixture.detectChanges();

    expect(swatches[0].classes['daff-selected']).toBeTrue();
    expect(swatches[1].classes['daff-selected']).toBeFalsy();
  });

  it('should update the model and mark the field dirty when a swatch is clicked', () => {
    swatches[0].nativeElement.click();
    fixture.detectChanges();

    expect(wrapper.model()).toEqual({ color: 'red' });
    expect(wrapper.colorForm.color().dirty()).toBeTrue();
  });

  it('should make the field invalid when the model has no color', () => {
    wrapper.model.set({ color: null });
    fixture.detectChanges();

    expect(wrapper.colorForm.color().invalid()).toBeTrue();
    expect(swatches.some((swatch) => swatch.classes['daff-selected'])).toBeFalse();
  });

  it('should disable every swatch when the field is disabled', () => {
    wrapper.isDisabled.set(true);
    fixture.detectChanges();

    expect(swatches.every((swatch) => swatch.classes['daff-disabled'])).toBeTrue();

    swatches[0].nativeElement.click();
    fixture.detectChanges();

    expect(wrapper.model()).toEqual({ color: 'blue' });
  });

  it('should mark the field as touched when focus leaves the group', () => {
    swatches[1].nativeElement.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: fixture.debugElement.query(By.css('button')).nativeElement,
    }));

    expect(wrapper.colorForm.color().touched()).toBeTrue();
  });
});
