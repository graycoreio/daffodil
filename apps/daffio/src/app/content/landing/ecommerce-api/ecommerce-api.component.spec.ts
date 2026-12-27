import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffioEcommerceApiComponent } from './ecommerce-api.component';

describe('DaffioEcommerceApiComponent', () => {
  let fixture: ComponentFixture<DaffioEcommerceApiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DaffioEcommerceApiComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioEcommerceApiComponent);
    fixture.detectChanges();
  });

  it('should name the phrase that the page targets in its heading', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent.toLowerCase()).toContain('ecommerce api');
  });

  it('should show the landing actions', () => {
    expect(fixture.nativeElement.querySelector('daffio-landing-actions')).toBeTruthy();
  });
});
