import {
  Component,
  ViewEncapsulation,
  ChangeDetectionStrategy,
  ElementRef,
  ViewContainerRef,
  inject,
  DestroyRef,
  afterEveryRender,
} from '@angular/core';

import { DaffArticleCopyButtonService } from '../article-copy-button/service/copy-button.service';
import { DaffArticleHeadingLinkService } from '../article-heading-link/service/heading-link.service';
import { DaffArticleMermaidService } from '../article-mermaid/service/mermaid.service';

/**
 * A component for creating articles within your page.
 */
@Component({
  selector: 'daff-article',
  template: '<ng-content></ng-content>',
  styleUrl: './article.component.scss',
  host: {
    class: 'daff-article',
    role: 'article',
  },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    DaffArticleCopyButtonService,
    DaffArticleHeadingLinkService,
    DaffArticleMermaidService,
  ],
})
export class DaffArticleComponent {
  constructor(
    private copyButtonService: DaffArticleCopyButtonService,
    private headingLinkService: DaffArticleHeadingLinkService,
  ) {
    const elementRef = inject(ElementRef<HTMLElement>);
    const viewContainerRef = inject(ViewContainerRef);
    const mermaidService = inject(DaffArticleMermaidService);

    afterEveryRender({
      write: () => {
        // Diagrams replace their code blocks before the code blocks get copy buttons.
        mermaidService.renderDiagrams(elementRef.nativeElement);
        this.copyButtonService.addCopyButtonsToCodeBlocks(elementRef.nativeElement, viewContainerRef);
        this.headingLinkService.addLinksToHeadings(elementRef.nativeElement, viewContainerRef);
      },
    });

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.copyButtonService.cleanup();
      this.headingLinkService.cleanup();
      mermaidService.cleanup();
    });
  }
}
