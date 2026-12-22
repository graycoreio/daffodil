import {
  Injectable,
  ComponentRef,
  ViewContainerRef,
  ApplicationRef,
  EnvironmentInjector,
  createComponent,
  inject,
} from '@angular/core';

import { DaffArticleHeadingLinkComponent } from '../heading-link/heading-link.component';

interface LinkEntry {
  linkRef: ComponentRef<DaffArticleHeadingLinkComponent>;
  headingElement: HTMLHeadingElement;
}

@Injectable()
export class DaffArticleHeadingLinkService {
  private links: Array<LinkEntry> = [];
  private appRef = inject(ApplicationRef);
  private environmentInjector = inject(EnvironmentInjector);

  /**
   * Finds all h2, h3, and h4 elements and renders a heading link component on each of them.
   * @param hostElement - The host element to search for heading elements.
   * @param viewContainerRef - The view container whose injector the heading link components use.
   */
  addLinksToHeadings(
    hostElement: HTMLElement,
    viewContainerRef: ViewContainerRef,
  ): void {
    const headings = hostElement.querySelectorAll('h2, h3, h4');
    const encapsulatedElements = Array.from(hostElement.querySelectorAll('.daff-ae'));

    headings.forEach((heading: HTMLHeadingElement) => {
      // Skip if a heading link was already added, possibly by another article containing this one
      if (heading.hasAttribute('daffArticleHeadingLink')) {
        return;
      }

      // Skip if nolink attribute is present
      if (heading.hasAttribute('nolink')) {
        return;
      }

      // Skip if inside an article-encapsulated component
      if (encapsulatedElements.some(ee => ee.contains(heading))) {
        return;
      }

      const textContent = heading.textContent?.trim() || '';
      const fragment = heading.id || this.generateFragment(textContent);

      // Set the id on the heading if it doesn't have one
      if (!heading.id) {
        heading.id = fragment;
      }

      const anchors = heading.querySelectorAll('a');
      const hasAnchor = anchors.length > 0;

      // Keep article link styles off anchors in the heading, matching the generated anchor
      anchors.forEach(anchor => anchor.classList.add('daff-ae'));

      // Render the heading link component on the heading itself.
      // Its existing content is cleared and projected into the component.
      heading.setAttribute('daffArticleHeadingLink', '');
      const linkRef = createComponent(DaffArticleHeadingLinkComponent, {
        hostElement: heading,
        environmentInjector: this.environmentInjector,
        elementInjector: viewContainerRef.injector,
        projectableNodes: [Array.from(heading.childNodes)],
      });
      linkRef.setInput('fragment', fragment);
      linkRef.setInput('label', textContent);
      linkRef.setInput('hasAnchor', hasAnchor);
      // Angular marks every component created on an existing element as an app root
      heading.removeAttribute('ng-version');
      this.appRef.attachView(linkRef.hostView);

      this.links.push({
        linkRef,
        headingElement: heading,
      });
    });
  }

  /**
   * Cleanup heading link references
   */
  cleanup(): void {
    this.links.forEach(({ linkRef }) => {
      linkRef.destroy();
    });
    this.links = [];
  }

  /**
   * Generates a URL-friendly fragment from heading text
   */
  private generateFragment(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
}
