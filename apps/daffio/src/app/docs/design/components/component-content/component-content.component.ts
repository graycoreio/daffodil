import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

import { DAFF_ARTICLE_COMPONENTS } from '@daffodil/design/article';
import {
  DAFF_TABS_COMPONENTS,
  DaffTabsComponent,
} from '@daffodil/design/tabs';
import {
  DaffDocsApiRoleSectionLabelPipe,
  DaffDocsDocRendererComponent,
} from '@daffodil/docs';
import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import {
  DaffDocTableOfContents,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import { DaffioSafeHtmlPipe } from '../../../../core/html-sanitizer/safe.pipe';
import { DaffioInterceptNavigationDirective } from '../../../../core/router/intercept-navigation.directive';
import { DaffioDocsApiDynamicContentFragmentService } from '../../../api/dynamic-content/fragment.service';
import { DaffioDocViewerComponent } from '../../../components/doc-viewer/doc-viewer.component';
import { DaffioDocsDynamicContent } from '../../../dynamic-content/dynamic-content.type';
import { DaffioDocsTocHeaderDirective } from '../../../toc/header.directive';
import { DaffioDocsTocService } from '../../../toc/toc.service';

@Component({
  selector: 'daffio-docs-design-component-content',
  templateUrl: './component-content.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_TABS_COMPONENTS,
    DAFF_ARTICLE_COMPONENTS,
    DaffioDocViewerComponent,
    DaffioSafeHtmlPipe,
    NgComponentOutlet,
    DaffioInterceptNavigationDirective,
    DaffioDocsTocHeaderDirective,
    DaffDocsApiRoleSectionLabelPipe,
    DaffDocsDocRendererComponent,
  ],
})
export class DaffioDocsDesignComponentContentComponent implements DaffioDocsDynamicContent<DaffPackageGuideDoc> {
  static readonly type = DaffDocType.COMPONENT;

  readonly USAGE_TAB_ID = 'usage-tab';
  readonly API_TAB_ID = 'api-tab';

  private readonly _tab = signal<string>(this.USAGE_TAB_ID);
  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);

  /**
   * The roles of the component's API docs, in the order that the docs compiler writes them,
   * each with the fragments that draw each of its docs.
   */
  readonly apiSections = computed(() => Object.entries(this.doc().api).map(([role, docs]) => ({
    role,
    docs: docs.map((doc) => this.fragmentsService.get(doc, true)),
  })));
  readonly apiToc = computed<DaffDocTableOfContents>(() =>
    this.apiSections().flatMap((section, i) => [
      this.viewHeaders()[i].entry(),
      ...section.docs.flatMap((fragments) => fragments.flatMap((fragment) => fragment.toc())),
    ]),
  );
  readonly tabs = viewChild.required(DaffTabsComponent);
  readonly doc = input.required<DaffPackageGuideDoc>();
  readonly toc = computed<DaffDocTableOfContents>(() => {
    switch (this._tab()) {
      case this.API_TAB_ID:
        return this.apiToc() || [];

      default:
      case this.USAGE_TAB_ID:
        return this.doc().tableOfContents;
    }
  });
  readonly sourcePath = computed(() => {
    switch (this._tab()) {
      case this.USAGE_TAB_ID:
        return this.doc().sourcePath;

      case this.API_TAB_ID:
      default:
        return null;
    }
  });

  constructor(
    private fragmentsService: DaffioDocsApiDynamicContentFragmentService,
    private tocRegistry: DaffioDocsTocService,
  ) {
    effect((onCleanup) => {
      this.tocRegistry.set(this.toc());
      onCleanup(() => this.tocRegistry.set([]));
    });
  }

  setTab(tab: string) {
    this._tab.set(tab);
  }
}
