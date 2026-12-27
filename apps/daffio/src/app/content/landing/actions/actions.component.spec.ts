import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffioLandingActionsComponent } from './actions.component';

describe('DaffioLandingActionsComponent', () => {
  let fixture: ComponentFixture<DaffioLandingActionsComponent>;
  let links: HTMLAnchorElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DaffioLandingActionsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioLandingActionsComponent);
    fixture.detectChanges();
    links = Array.from(fixture.nativeElement.querySelectorAll('a'));
  });

  it('should link to the getting started guide', () => {
    expect(links[0].getAttribute('href')).toEqual('/docs/guides/getting-started');
  });

  it('should link to the GitHub repo', () => {
    expect(links[1].getAttribute('href')).toEqual('https://github.com/graycoreio/daffodil');
  });

  it('should link to the live demo', () => {
    expect(links[2].getAttribute('href')).toEqual('https://demo.daff.io');
  });
});
