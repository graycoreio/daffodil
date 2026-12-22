import {
  Component,
  inject,
  ViewContainerRef,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffArticleHeadingLinkService } from './heading-link.service';

@Component({
  template: '',
})
class WrapperComponent {
  viewContainerRef = inject(ViewContainerRef);
}

describe('DaffArticleHeadingLinkService', () => {
  let service: DaffArticleHeadingLinkService;
  let fixture: ComponentFixture<WrapperComponent>;
  let viewContainerRef: ViewContainerRef;
  let hostElement: HTMLElement;

  const addLinks = () => {
    service.addLinksToHeadings(hostElement, viewContainerRef);
    TestBed.tick();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffArticleHeadingLinkService,
        provideRouter([]),
      ],
    });

    service = TestBed.inject(DaffArticleHeadingLinkService);
    fixture = TestBed.createComponent(WrapperComponent);
    viewContainerRef = fixture.componentInstance.viewContainerRef;

    hostElement = document.createElement('div');
    hostElement.innerHTML = `
      <h2>First Heading</h2>
      <h3>Second Heading</h3>
      <h4>Third Heading</h4>
    `;
  });

  afterEach(() => {
    service.cleanup();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('addLinksToHeadings', () => {
    it('should add a link and a copy button to all h2, h3, and h4 elements', () => {
      addLinks();

      hostElement.querySelectorAll('h2, h3, h4').forEach((heading) => {
        expect(heading.querySelector(':scope > a.daff-article-heading-link__anchor')).not.toBeNull();
        expect(heading.querySelector(':scope > button.daff-article-heading-link__button')).not.toBeNull();
      });
    });

    it('should generate a fragment from the heading text and link to it', () => {
      addLinks();

      const h2 = hostElement.querySelector('h2');
      expect(h2.id).toBe('first-heading');
      expect(h2.querySelector('a').getAttribute('href')).toMatch(/#first-heading$/);
      expect(h2.querySelector('a').textContent.trim()).toEqual('First Heading');
    });

    it('should use existing id if heading already has one', () => {
      hostElement.innerHTML = '<h2 id="custom-id">Heading</h2>';

      addLinks();

      const h2 = hostElement.querySelector('h2');
      expect(h2.id).toBe('custom-id');
      expect(h2.querySelector('a').getAttribute('href')).toMatch(/#custom-id$/);
    });

    it('should keep the heading\'s classes and not mark it as an app root', () => {
      hostElement.innerHTML = '<h2 class="custom">Heading</h2>';

      addLinks();

      const h2 = hostElement.querySelector('h2');
      expect(h2.classList).toContain('custom');
      expect(h2.hasAttribute('ng-version')).toBeFalse();
    });

    it('should keep the elements inside the heading', () => {
      hostElement.innerHTML = '<h2><svg></svg>Use <code>daff-article</code></h2>';
      const icon = hostElement.querySelector('svg');

      addLinks();

      const anchor = hostElement.querySelector('h2 > a');
      expect(anchor.contains(icon)).toBeTrue();
      expect(anchor.querySelector('code').textContent).toEqual('daff-article');
      expect(anchor.textContent.trim()).toEqual('Use daff-article');
    });

    it('should keep an anchor inside the heading and only add the copy button', () => {
      hostElement.innerHTML = '<h2><a href="/other">Other page</a></h2>';
      const anchor = hostElement.querySelector('a');

      addLinks();

      const anchors = hostElement.querySelectorAll('h2 a');
      expect(anchors.length).toBe(1);
      expect(anchors[0]).toBe(anchor);
      expect(anchor.getAttribute('href')).toEqual('/other');
      expect(hostElement.querySelector('h2 button')).not.toBeNull();
    });

    it('should keep article link styles off an anchor inside the heading', () => {
      hostElement.innerHTML = '<h2><a href="/other">Other page</a></h2>';

      addLinks();

      expect(hostElement.querySelector('h2 a').classList).toContain('daff-ae');
    });

    it('should skip headings that already have a heading link component', () => {
      addLinks();
      addLinks();

      expect(hostElement.querySelectorAll('h2 a').length).toBe(1);
      expect(hostElement.querySelectorAll('h2 button').length).toBe(1);
    });

    it('should skip headings that another service already added a heading link to', () => {
      // Nested articles each have their own service
      const otherService = TestBed.runInInjectionContext(() => new DaffArticleHeadingLinkService());

      addLinks();
      otherService.addLinksToHeadings(hostElement, viewContainerRef);
      TestBed.tick();

      const h2 = hostElement.querySelector('h2');
      expect(h2.querySelectorAll('a').length).toBe(1);
      expect(h2.querySelectorAll('button').length).toBe(1);
      expect(h2.querySelector('a').textContent.trim()).toEqual('First Heading');
      otherService.cleanup();
    });

    it('should skip headings with a nolink attribute', () => {
      hostElement.innerHTML = '<h2 nolink>Heading</h2>';

      addLinks();

      expect(hostElement.querySelector('h2 a')).toBeNull();
      expect(hostElement.querySelector('h2 button')).toBeNull();
    });

    it('should skip headings inside article-encapsulated elements', () => {
      hostElement.innerHTML = `
        <h2>Should get link</h2>
        <div class="daff-ae">
          <h3>Should be skipped</h3>
          <div>
            <h4>Should be skipped</h4>
          </div>
        </div>
        <h2>Should also get link</h2>
      `;

      addLinks();

      expect(hostElement.querySelectorAll('h2 button').length).toBe(2);
      expect(hostElement.querySelector('h3 button')).toBeNull();
      expect(hostElement.querySelector('h4 button')).toBeNull();
    });
  });

  describe('cleanup', () => {
    it('should destroy all link references and clear the links array', () => {
      addLinks();
      const destroySpies = service['links'].map(({ linkRef }) => spyOn(linkRef, 'destroy').and.callThrough());

      service.cleanup();

      expect(destroySpies.length).toBe(3);
      destroySpies.forEach((spy) => expect(spy).toHaveBeenCalledTimes(1));
      expect(service['links'].length).toBe(0);
    });
  });
});
