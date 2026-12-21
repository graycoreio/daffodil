import {
  Component,
  DebugElement,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import {
  DaffLogoComponent,
  DaffLogoType,
} from './logo.component';

@Component({
  template: `<daff-branding-logo [type]="type"></daff-branding-logo>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  type: DaffLogoType = 'full';
}

describe('@daffodil/branding | DaffLogoComponent', () => {
  let wrapper: WrapperComponent;
  let component: DaffLogoComponent;
  let de: DebugElement;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        WrapperComponent,
        DaffLogoComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapper = fixture.debugElement.componentInstance;
    de = fixture.debugElement.query(By.css('daff-branding-logo'));
    component = de.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add a class of "daff-branding-logo" to the host element', () => {
    expect(de.classes).toEqual(jasmine.objectContaining({
      'daff-branding-logo': true,
    }));
  });

  it('should reference the full logo in the sprite', () => {
    expect(de.nativeElement.querySelector('use').getAttribute('href')).toEqual('/assets/daff-branding/daff-logo.svg#full');
  });

  it('should reference the icon in the sprite when the type is icon', () => {
    wrapper.type = 'icon';
    fixture.detectChanges();

    expect(de.nativeElement.querySelector('use').getAttribute('href')).toEqual('/assets/daff-branding/daff-logo.svg#icon');
  });
});
