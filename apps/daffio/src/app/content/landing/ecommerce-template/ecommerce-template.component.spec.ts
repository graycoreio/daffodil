import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffioEcommerceTemplateComponent } from './ecommerce-template.component';

describe('DaffioEcommerceTemplateComponent', () => {
  let fixture: ComponentFixture<DaffioEcommerceTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DaffioEcommerceTemplateComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioEcommerceTemplateComponent);
    fixture.detectChanges();
  });

  it('should name the phrase that the page targets in its heading', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent.toLowerCase()).toContain('ecommerce template');
  });

  it('should show the landing actions', () => {
    expect(fixture.nativeElement.querySelector('daffio-landing-actions')).toBeTruthy();
  });
});
