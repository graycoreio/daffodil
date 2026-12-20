import {
  Component,
  ChangeDetectionStrategy,
  input,
  WritableSignal,
  computed,
  viewChildren,
  effect,
} from '@angular/core';

import { DaffDocsApiRoleTagLabelPipe } from '@daffodil/docs';
import { DaffDocTableOfContents } from '@daffodil/docs-compiler/contract';

import { DaffioSafeHtmlPipe } from '../../../../../core/html-sanitizer/safe.pipe';
import { DaffioInterceptNavigationDirective } from '../../../../../core/router/intercept-navigation.directive';
import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import {
  DaffioDocsApiFragment,
  DaffioDocsApiFragmentDoc,
} from '../../../dynamic-content/fragment.type';
import { DaffioDocsApiItemLabelComponent } from '../../api-item-label/api-item-label.component';

@Component({
  selector: 'daffio-docs-api-base-fragment',
  templateUrl: './base.component.html',
  styleUrl: './base.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioSafeHtmlPipe,
    DaffDocsApiRoleTagLabelPipe,
    DaffioDocsApiItemLabelComponent,
    DaffioInterceptNavigationDirective,
    DaffioDocsTocHeaderDirective,
  ],
})
export class DaffioDocsApiBaseFragmentComponent implements DaffioDocsApiFragment<DaffioDocsApiFragmentDoc> {
  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  doc = input.required<DaffioDocsApiFragmentDoc>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
