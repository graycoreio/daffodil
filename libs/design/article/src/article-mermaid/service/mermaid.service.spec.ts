import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import {
  DaffTheme,
  DaffThemingService,
} from '@daffodil/design';

import { DaffArticleMermaidService } from './mermaid.service';
import {
  DAFF_ARTICLE_MERMAID_OPTIONS,
  DaffArticleMermaid,
} from '../mermaid';

/**
 * Waits for queued diagram renders and theme timers to finish.
 */
const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('@daffodil/design/article | DaffArticleMermaidService', () => {
  let hostElement: HTMLElement;
  let theme$: BehaviorSubject<DaffTheme>;
  let mermaid: jasmine.SpyObj<DaffArticleMermaid>;
  let load: jasmine.Spy;

  const setup = (enabled: boolean): DaffArticleMermaidService => {
    TestBed.configureTestingModule({
      providers: [
        DaffArticleMermaidService,
        { provide: DaffThemingService, useValue: { getTheme: () => theme$ }},
        ...(enabled ? [{ provide: DAFF_ARTICLE_MERMAID_OPTIONS, useValue: { load, config: { securityLevel: 'strict' }}}] : []),
      ],
    });
    return TestBed.inject(DaffArticleMermaidService);
  };

  beforeEach(() => {
    theme$ = new BehaviorSubject<DaffTheme>(DaffTheme.Light);
    mermaid = jasmine.createSpyObj('mermaid', ['initialize', 'render']);
    mermaid.render.and.callFake((id: string) => Promise.resolve({ svg: `<svg id="${id}"></svg>` }));
    load = jasmine.createSpy('load').and.callFake(() => Promise.resolve(mermaid));

    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
  });

  afterEach(() => {
    hostElement.remove();
  });

  describe('when Mermaid is not enabled', () => {
    it('should leave mermaid code blocks alone', async () => {
      const service = setup(false);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --> b</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();

      expect(hostElement.querySelector('pre')).toBeTruthy();
      expect(load).not.toHaveBeenCalled();
    });
  });

  describe('when Mermaid is enabled', () => {
    it('should not load Mermaid when the article has no diagrams', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-ts">const x = 1;</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();

      expect(load).not.toHaveBeenCalled();
      expect(hostElement.querySelector('pre')).toBeTruthy();
    });

    it('should replace a mermaid code block with the rendered diagram', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();

      expect(hostElement.querySelector('pre')).toBeNull();
      expect(hostElement.querySelector('.daff-article-mermaid.daff-ae svg')).toBeTruthy();
      expect(mermaid.render.calls.mostRecent().args[1]).toEqual('flowchart LR\n  a --> b');
    });

    it('should pass the configured options to Mermaid', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();

      expect(mermaid.initialize).toHaveBeenCalledWith(jasmine.objectContaining({
        startOnLoad: false,
        securityLevel: 'strict',
      }));
    });

    it('should load Mermaid once for several diagrams', async () => {
      const service = setup(true);
      hostElement.innerHTML = `
        <pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>
        <pre><code class="language-mermaid">flowchart LR\n  c --&gt; d</code></pre>
      `;

      service.renderDiagrams(hostElement);
      await settle();

      expect(load).toHaveBeenCalledTimes(1);
      expect(hostElement.querySelectorAll('.daff-article-mermaid svg').length).toEqual(2);
    });

    it('should not render a diagram twice', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>';

      service.renderDiagrams(hostElement);
      service.renderDiagrams(hostElement);
      await settle();

      expect(mermaid.render).toHaveBeenCalledTimes(1);
    });

    it('should skip code blocks inside an encapsulated element', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<div class="daff-ae"><pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre></div>';

      service.renderDiagrams(hostElement);
      await settle();

      expect(hostElement.querySelector('pre')).toBeTruthy();
      expect(mermaid.render).not.toHaveBeenCalled();
    });

    it('should keep the code block when the diagram fails to render', async () => {
      const service = setup(true);
      mermaid.render.and.callFake(() => Promise.reject(new Error('Parse error')));
      hostElement.innerHTML = '<pre><code class="language-mermaid">not a diagram</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();
      service.renderDiagrams(hostElement);
      await settle();

      expect(hostElement.querySelector('pre code').textContent).toEqual('not a diagram');
      expect(hostElement.querySelector('.daff-article-mermaid')).toBeNull();
      expect(mermaid.render).toHaveBeenCalledTimes(1);
    });

    it('should render diagrams again when the theme changes', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();
      theme$.next(DaffTheme.Dark);
      await settle();

      expect(mermaid.render).toHaveBeenCalledTimes(2);
    });

    it('should stop rendering on theme changes after cleanup', async () => {
      const service = setup(true);
      hostElement.innerHTML = '<pre><code class="language-mermaid">flowchart LR\n  a --&gt; b</code></pre>';

      service.renderDiagrams(hostElement);
      await settle();
      service.cleanup();
      theme$.next(DaffTheme.Dark);
      await settle();

      expect(mermaid.render).toHaveBeenCalledTimes(1);
    });
  });
});
