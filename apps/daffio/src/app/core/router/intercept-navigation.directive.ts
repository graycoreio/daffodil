import {
  Directive,
  HostListener,
} from '@angular/core';
import { Router } from '@angular/router';

@Directive({
  selector: '[daffioInterceptNavigation]',
})
export class DaffioInterceptNavigationDirective {
  constructor(
    private router: Router,
  ) {}

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    // Something else, like the doc renderer, already handled this click
    if (event.defaultPrevented) {
      return;
    }

    // The click may land on an element inside the anchor, like a `code`
    const anchor = (<Element>event.target).closest('a');
    const href = anchor?.getAttribute('href');

    if (href && href.startsWith('/') && !(event.ctrlKey || event.metaKey || event.button === 1)) {
      // Normal left-click: handle with router
      event.preventDefault();
      this.router.navigateByUrl(href);
    }
  }
}
