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
  DaffRadioComponent,
} from '@daffodil/design/radio';

import { DaffRadioMissingGroupMessage } from './radio.component';

@Component({
  template: `
    <daff-radio-group name="fruit" [(value)]="value">
      <daff-radio value="apple">Apple</daff-radio>
      <daff-radio value="grape" id="custom-id">Grape</daff-radio>
      <daff-radio value="peach" [disabled]="true">Peach</daff-radio>
    </daff-radio-group>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
})
class WrapperComponent {
  value = signal<string>(null);
}

@Component({
  template: `<daff-radio value="apple">Apple</daff-radio>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffRadioComponent,
  ],
})
class MissingGroupWrapperComponent {}

describe('@daffodil/design/radio | DaffRadioComponent', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let radios: DebugElement[];
  let inputs: HTMLInputElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
        MissingGroupWrapperComponent,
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

  it('should create', () => {
    expect(radios[0].componentInstance).toBeTruthy();
  });

  it('should throw an error when it is used outside of a radio group', () => {
    expect(() => TestBed.createComponent(MissingGroupWrapperComponent)).toThrowError(DaffRadioMissingGroupMessage);
  });

  it('should add a class of "daff-radio" to the host element', () => {
    expect(radios[0].classes).toEqual(jasmine.objectContaining({
      'daff-radio': true,
    }));
  });

  describe('id property', () => {
    it('should generate an id for the native input', () => {
      expect(inputs[0].id).toMatch(/^daff-radio-[0-9]+$/);
    });

    it('should set a custom id on the native input', () => {
      expect(inputs[1].id).toEqual('custom-id');
    });

    it('should point the label at the native input', () => {
      expect(radios[1].query(By.css('label')).attributes['for']).toEqual('custom-id');
    });
  });

  it('should get the name of the native input from the radio group', () => {
    expect(inputs.map((input) => input.name)).toEqual(['fruit', 'fruit', 'fruit']);
  });

  describe('when the radio group value matches the value of the radio', () => {
    beforeEach(() => {
      wrapper.value.set('grape');
      fixture.detectChanges();
    });

    it('should add a class of "daff-checked" to the host element', () => {
      expect(radios[1].classes['daff-checked']).toBeTrue();
      expect(radios[0].classes['daff-checked']).toBeFalsy();
    });

    it('should check the native input', () => {
      expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
    });
  });

  describe('when the radio is clicked', () => {
    beforeEach(() => {
      inputs[0].click();
      fixture.detectChanges();
    });

    it('should set the value of the radio group', () => {
      expect(wrapper.value()).toEqual('apple');
    });

    it('should add a class of "daff-checked" to the host element', () => {
      expect(radios[0].classes['daff-checked']).toBeTrue();
    });
  });

  describe('when the radio is focused', () => {
    it('should add a class of "daff-focused" to the host element until it loses focus', () => {
      inputs[0].dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      expect(radios[0].classes['daff-focused']).toBeTrue();

      inputs[0].dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(radios[0].classes['daff-focused']).toBeFalsy();
    });
  });

  describe('when the radio is disabled', () => {
    it('should add a class of "daff-disabled" to the host element', () => {
      expect(radios[2].classes['daff-disabled']).toBeTrue();
      expect(radios[0].classes['daff-disabled']).toBeFalsy();
    });

    it('should disable the native input', () => {
      expect(inputs.map((input) => input.disabled)).toEqual([false, false, true]);
    });

    it('should not set the value of the radio group when select is called', () => {
      radios[2].componentInstance.select();
      fixture.detectChanges();

      expect(wrapper.value()).toBeNull();
    });
  });
});
