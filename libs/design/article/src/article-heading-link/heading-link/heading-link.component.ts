import {
  DOCUMENT,
  isPlatformBrowser,
  Location,
  NgTemplateOutlet,
} from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  NgZone,
  OnDestroy,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faLink,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';

import { DAFF_ICON_BUTTON_COMPONENTS } from '@daffodil/design/button';

/**
 * Renders a heading's content as a link to the heading, followed by a button that copies that link.
 * The heading itself is the host element.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'h2[daffArticleHeadingLink], h3[daffArticleHeadingLink], h4[daffArticleHeadingLink]',
  templateUrl: './heading-link.component.html',
  styleUrl: './heading-link.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    FaIconComponent,
    DAFF_ICON_BUTTON_COMPONENTS,
  ],
})
export class DaffArticleHeadingLinkComponent implements OnDestroy {
  fragment = input.required<string>();
  label = input.required<string>();

  /**
   * Whether the heading's content already contains an anchor.
   * Anchors can't be nested, so the content is then not wrapped in a link to the fragment.
   */
  hasAnchor = input(false, { transform: booleanAttribute });

  private timeoutId?: ReturnType<typeof setTimeout>;

  protected copied = signal(false);

  protected readonly faLink = faLink; // default link icon
  protected readonly faCheck = faCheck; // check icon for copied state
  private _ngZone = inject(NgZone);
  private _location = inject(Location);
  private _platformId = inject(PLATFORM_ID);
  private _document = inject(DOCUMENT);

  ngOnDestroy() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  async copyLink(): Promise<void> {
    if (!isPlatformBrowser(this._platformId)) {
      return;
    }

    try {
      const fullUrl = `${this._document.defaultView?.location.origin || ''}${this.href}`;

      // Write full URL to clipboard
      await navigator.clipboard.writeText(fullUrl);
      this.copied.set(true);
      clearTimeout(this.timeoutId);
      this._ngZone.runOutsideAngular(() => {
        this.timeoutId = setTimeout(() => {
          this._ngZone.run(() => this.copied.set(false));
        }, 1500);
      });
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }

  /**
   * The current path and query string, followed by the fragment.
   * The path is included so the link doesn't resolve against the base href.
   */
  get href() {
    return `${this._location.prepareExternalUrl(this._location.path())}#${this.fragment()}`;
  }

  get ariaLabel() {
    return this.copied() ? 'Copied link to clipboard' : 'Copy link to clipboard';
  }
}
