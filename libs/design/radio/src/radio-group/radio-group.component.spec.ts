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
  DaffRadioGroupComponent,
  DaffRadioGroupOrientation,
} from '@daffodil/design/radio';

@Component({
  template: `
    <daff-radio-group
      id="fruits"
      [(value)]="value"
      [name]="name()"
      [orientation]="orientation()"
      [disabled]="disabled()"
      [tabIndex]="tabIndex()"
    >
      @if (showLabel()) {
        <daff-form-label>Fruit</daff-form-label>
      }
      <daff-radio value="apple">Apple</daff-radio>
      <daff-radio value="grape">Grape</daff-radio>
      <daff-radio value="peach">Peach</daff-radio>
      @if (showHint()) {
        <daff-hint>Pick your favorite</daff-hint>
      }
      @if (showError()) {
        <daff-error-message>Please choose a fruit.</daff-error-message>
      }
    </daff-radio-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
})
class WrapperComponent {
  value = signal<string>(null);
  name = signal<string>(undefined);
  orientation = signal<DaffRadioGroupOrientation>(undefined);
  disabled = signal(false);
  tabIndex = signal(0);
  showLabel = signal(false);
  showHint = signal(false);
  showError = signal(false);
}

describe('@daffodil/design/radio | DaffRadioGroupComponent', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let de: DebugElement;
  let component: DaffRadioGroupComponent;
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
    de = fixture.debugElement.query(By.css('daff-radio-group'));
    component = de.componentInstance;

    fixture.detectChanges();
    radios = fixture.debugElement.queryAll(By.css('daff-radio'));
    inputs = radios.map((radio) => radio.query(By.css('input[type="radio"]')).nativeElement);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add a class of "daff-radio-group" to the host element', () => {
    expect(de.classes).toEqual(jasmine.objectContaining({
      'daff-radio-group': true,
    }));
  });

  it('should have a role of "radiogroup"', () => {
    expect(de.attributes['role']).toEqual('radiogroup');
  });

  describe('value property', () => {
    it('should check the radio with the matching value', () => {
      wrapper.value.set('grape');
      fixture.detectChanges();

      expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
    });

    it('should update when a radio is clicked', () => {
      inputs[2].click();
      fixture.detectChanges();

      expect(wrapper.value()).toEqual('peach');
    });
  });

  describe('name property', () => {
    it('should give every radio the same generated name by default', () => {
      expect(inputs[0].name).toMatch(/^daff-radio-group-[0-9]+-name$/);
      expect(inputs.every((input) => input.name === inputs[0].name)).toBeTrue();
    });

    it('should give every radio the name of the radio group', () => {
      wrapper.name.set('fruit');
      fixture.detectChanges();

      expect(inputs.map((input) => input.name)).toEqual(['fruit', 'fruit', 'fruit']);
    });
  });

  describe('orientation property', () => {
    it('should add a class of "daff-vertical" to the host element by default', () => {
      expect(de.classes['daff-vertical']).toBeTrue();
      expect(de.classes['daff-horizontal']).toBeFalsy();
    });

    it('should add a class of "daff-horizontal" to the host element when orientation="horizontal"', () => {
      wrapper.orientation.set('horizontal');
      fixture.detectChanges();

      expect(de.classes['daff-horizontal']).toBeTrue();
      expect(de.classes['daff-vertical']).toBeFalsy();
    });
  });

  describe('tabIndex property', () => {
    it('should pass the tabindex down to each radio', () => {
      wrapper.tabIndex.set(-1);
      fixture.detectChanges();

      expect(inputs.map((input) => input.tabIndex)).toEqual([-1, -1, -1]);
    });
  });

  describe('label', () => {
    it('should not set aria-labelledby when there is no label', () => {
      expect(de.attributes['aria-labelledby']).toBeUndefined();
    });

    it('should label the radio group with the <daff-form-label>', () => {
      wrapper.showLabel.set(true);
      fixture.detectChanges();

      expect(de.attributes['aria-labelledby']).toEqual('fruits-label');
      expect(de.query(By.css('#fruits-label')).nativeElement.innerText).toEqual('Fruit');
    });
  });

  describe('hint and error message', () => {
    it('should not set aria-describedby when there is no hint or error message', () => {
      expect(de.attributes['aria-describedby']).toBeUndefined();
    });

    it('should describe the radio group with the <daff-hint>', () => {
      wrapper.showHint.set(true);
      fixture.detectChanges();

      expect(de.attributes['aria-describedby']).toEqual('fruits-hint');
      expect(de.query(By.css('#fruits-hint daff-hint'))).toBeTruthy();
    });

    it('should describe the radio group with the <daff-hint> and the <daff-error-message>', () => {
      wrapper.showHint.set(true);
      wrapper.showError.set(true);
      fixture.detectChanges();

      expect(de.attributes['aria-describedby']).toEqual('fruits-hint fruits-error');
      expect(de.query(By.css('#fruits-error daff-error-message'))).toBeTruthy();
    });
  });

  describe('when it is disabled', () => {
    beforeEach(() => {
      wrapper.disabled.set(true);
      fixture.detectChanges();
    });

    it('should set aria-disabled', () => {
      expect(de.attributes['aria-disabled']).toEqual('true');
    });

    it('should disable every radio', () => {
      expect(radios.every((radio) => radio.classes['daff-disabled'])).toBeTrue();
      expect(inputs.every((input) => input.disabled)).toBeTrue();
    });

    it('should not select a radio', () => {
      component.select('apple');
      fixture.detectChanges();

      expect(wrapper.value()).toBeNull();
    });
  });
});
