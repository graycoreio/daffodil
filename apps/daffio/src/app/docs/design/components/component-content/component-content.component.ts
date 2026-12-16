import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  Signal,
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
  DaffDocTableOfContents,
  DaffEmbeddedApiDoc,
  DaffDocType,
  DaffPackageGuideDoc,
} from '@daffodil/docs';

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

  // the compiler writes the roles in the order that they are shown
  readonly sections = computed(() => Object.entries(this.doc().api).map(([key, value]) => ({ key, value })));
  readonly fragmentTocs = computed<{
    [K in keyof DaffPackageGuideDoc['api']]: Array<Array<Signal<DaffDocTableOfContents>>>
  }>(() =>
    Object.keys(this.doc().api).reduce((acc, header) => {
      acc[header] = this.doc().api[header].map((doc) =>
      // one extra for the base fragment
        Array(this.getApiComponent(doc).components.length + 1).fill(0).map(() => signal<DaffDocTableOfContents>([])),
      );
      return acc;
    }, {}),
  );
  readonly apiToc = computed<DaffDocTableOfContents>(() =>
    this.sections().flatMap((section, i) => [
      this.viewHeaders()[i].entry(),
      ...this.fragmentTocs()[<keyof DaffPackageGuideDoc['api']>section.key].flatMap((fragmentTocs) => fragmentTocs.flatMap((e) => e())),
    ]),
  );
  readonly tabs = viewChild.required(DaffTabsComponent);
  readonly doc = input<DaffPackageGuideDoc>();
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

  getApiComponent(doc: DaffEmbeddedApiDoc) {
    return this.fragmentsService.get(doc);
  }

  setTab(tab: string) {
    this._tab.set(tab);
  }
}
