import {
  ChangeDetectionStrategy,
  Component,
  DebugElement,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import {
  DAFF_CHECKBOX_COMPONENTS,
  DaffCheckboxGroupComponent,
} from '@daffodil/design/checkbox';

@Component({
  template: `
    <daff-checkbox-group [(value)]="value" [disabled]="disabled" [required]="required" [orientation]="orientation">
      @if (showLabel) {
        <daff-checkbox-group-label>Toppings</daff-checkbox-group-label>
      }
      <daff-checkbox value="lettuce">Lettuce</daff-checkbox>
      <daff-checkbox value="tomato">Tomato</daff-checkbox>
      <daff-checkbox value="pickle">Pickle</daff-checkbox>
      @if (showHint) {
        <daff-hint>Hint</daff-hint>
      }
      @if (showError) {
        <daff-error-message>Error</daff-error-message>
      }
    </daff-checkbox-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
  ],
})
class WrapperComponent {
  value: string[] = ['tomato'];
  disabled = false;
  required = false;
  orientation: 'vertical' | 'horizontal';
  showLabel = true;
  showHint = false;
  showError = false;
}

describe('@daffodil/design/checkbox | DaffCheckboxGroupComponent', () => {
  let wrapper: WrapperComponent;
  let component: DaffCheckboxGroupComponent<string>;
  let fixture: ComponentFixture<WrapperComponent>;
  let de: DebugElement;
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
    de = fixture.debugElement.query(By.css('daff-checkbox-group'));
    component = de.componentInstance;
    fixture.detectChanges();
    inputs = fixture.debugElement.queryAll(By.css('input[type="checkbox"]')).map((input) => input.nativeElement);
  });

  it('should add a class of "daff-checkbox-group" to the host element', () => {
    expect(de.classes['daff-checkbox-group']).toBeTrue();
  });

  it('should have a role of group', () => {
    expect(de.attributes['role']).toEqual('group');
  });

  it('should have a generated id', () => {
    expect(component.id()).toMatch(/^daff-checkbox-group-[0-9]+$/);
  });

  it('should be vertical by default', () => {
    expect(de.classes['daff-vertical']).toBeTrue();
  });

  it('should take orientation as an input', () => {
    wrapper.orientation = 'horizontal';
    fixture.detectChanges();

    expect(de.classes['daff-horizontal']).toBeTrue();
  });

  describe('labelling', () => {
    it('should be labelled by the element that wraps the label', () => {
      const label = fixture.debugElement.query(By.css('.daff-checkbox-group__label'));

      expect(label.nativeElement.id).toEqual(component.id() + '-label');
      expect(de.attributes['aria-labelledby']).toEqual(component.id() + '-label');
    });

    it('should not set aria-labelledby when there is no label', () => {
      wrapper.showLabel = false;
      fixture.detectChanges();

      expect(de.attributes['aria-labelledby']).toBeUndefined();
    });

    it('should not be described by anything when there is no hint or error message', () => {
      expect(de.attributes['aria-describedby']).toBeUndefined();
    });

    it('should be described by the hint', () => {
      wrapper.showHint = true;
      fixture.detectChanges();

      const hint = fixture.debugElement.query(By.css('.daff-checkbox-group__hint-wrapper'));

      expect(hint.nativeElement.id).toEqual(component.id() + '-hint');
      expect(de.attributes['aria-describedby']).toEqual(component.id() + '-hint');
    });

    it('should be described by the error message instead of the hint when both are shown', () => {
      wrapper.showHint = true;
      wrapper.showError = true;
      fixture.detectChanges();

      const error = fixture.debugElement.query(By.css('.daff-checkbox-group__error-wrapper'));

      expect(error.nativeElement.id).toEqual(component.id() + '-error');
      expect(de.attributes['aria-describedby']).toEqual(component.id() + '-error');
    });

    it('should show a required indicator only when the group is required', () => {
      expect(fixture.debugElement.query(By.css('.daff-checkbox-group__label')).nativeElement.textContent).not.toContain('*');

      wrapper.required = true;
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.daff-checkbox-group__label')).nativeElement.textContent).toContain('*');
    });
  });

  describe('value', () => {
    it('should check the checkboxes whose values are in the value', () => {
      expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
    });

    it('should check and uncheck checkboxes when the value changes', () => {
      wrapper.value = ['lettuce', 'pickle'];
      fixture.detectChanges();

      expect(inputs.map((input) => input.checked)).toEqual([true, false, true]);
    });

    it('should add the value of a checkbox to the value when the checkbox is checked', () => {
      inputs[2].click();
      fixture.detectChanges();

      expect(wrapper.value).toEqual(['tomato', 'pickle']);
    });

    it('should remove the value of a checkbox from the value when the checkbox is unchecked', () => {
      inputs[1].click();
      fixture.detectChanges();

      expect(wrapper.value).toEqual([]);
    });

    it('should keep values that do not belong to a checkbox', () => {
      wrapper.value = ['onion', 'tomato'];
      fixture.detectChanges();

      inputs[0].click();
      fixture.detectChanges();

      expect(wrapper.value).toEqual(['onion', 'tomato', 'lettuce']);
    });
  });

  describe('when the group is disabled', () => {
    beforeEach(() => {
      wrapper.disabled = true;
      fixture.detectChanges();
    });

    it('should disable every checkbox', () => {
      expect(inputs.every((input) => input.disabled)).toBeTrue();
      expect(fixture.debugElement.queryAll(By.css('daff-checkbox')).every((checkbox) => checkbox.classes['daff-disabled'])).toBeTrue();
    });

    it('should set aria-disabled', () => {
      expect(de.attributes['aria-disabled']).toEqual('true');
    });

    it('should not change the value', () => {
      component.toggle('lettuce', true);

      expect(component.value()).toEqual(['tomato']);
    });
  });
});
