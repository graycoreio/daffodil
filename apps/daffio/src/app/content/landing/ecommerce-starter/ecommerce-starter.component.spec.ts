import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffioEcommerceStarterComponent } from './ecommerce-starter.component';

describe('DaffioEcommerceStarterComponent', () => {
  let fixture: ComponentFixture<DaffioEcommerceStarterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DaffioEcommerceStarterComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioEcommerceStarterComponent);
    fixture.detectChanges();
  });

  it('should name the phrase that the page targets in its heading', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent.toLowerCase()).toContain('ecommerce starter');
  });

  it('should show the landing actions', () => {
    expect(fixture.nativeElement.querySelector('daffio-landing-actions')).toBeTruthy();
  });
});
