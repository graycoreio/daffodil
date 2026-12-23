import { Component } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { Router } from '@angular/router';

import { DaffioInterceptNavigationDirective } from './intercept-navigation.directive';

@Component({
  template: `
    <div daffioInterceptNavigation>
      <a id="absolute" href="/docs/guide?tab=1#heading">Guide</a>
      <a id="nested" href="/docs/api"><code>DaffProduct</code></a>
      <a id="external" href="https://github.com/graycoreio/daffodil">GitHub</a>
      <a id="handled" href="/docs/handled" (click)="$event.preventDefault()">Handled</a>
      <span id="text">Not a link</span>
    </div>
  `,
  imports: [
    DaffioInterceptNavigationDirective,
  ],
})
class WrapperComponent {}

describe('DaffioInterceptNavigationDirective', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let router: jasmine.SpyObj<Router>;

  const click = (selector: string, init: MouseEventInit = {}): MouseEvent => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
    fixture.nativeElement.querySelector(selector).dispatchEvent(event);
    return event;
  };

  beforeEach(() => {
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);

    TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
      ],
      providers: [
        { provide: Router, useValue: router },
      ],
    });

    fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    // keep an unhandled click from navigating the test page
    fixture.nativeElement.addEventListener('click', (event: MouseEvent) => event.preventDefault());
  });

  it('should route a click on an anchor with an absolute path', () => {
    const event = click('#absolute');

    expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/docs/guide?tab=1#heading');
    expect(event.defaultPrevented).toBeTrue();
  });

  it('should route a click on an element inside an anchor', () => {
    click('#nested code');

    expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/docs/api');
  });

  it('should not route a click on an external link', () => {
    click('#external');

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should not route a click that was already handled', () => {
    click('#handled');

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should not route a click outside of an anchor', () => {
    click('#text');

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should not route a click that opens a new tab', () => {
    click('#absolute', { ctrlKey: true });
    click('#absolute', { metaKey: true });
    click('#absolute', { button: 1 });

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
