import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  effect,
  viewChildren,
  WritableSignal,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCode } from '@fortawesome/free-solid-svg-icons';

import {
  DaffDocsApiFunction,
  DaffDocTableOfContents,
} from '@daffodil/docs-compiler/contract';

import { DaffioSafeHtmlPipe } from '../../../../../core/html-sanitizer/safe.pipe';
import { DaffioInterceptNavigationDirective } from '../../../../../core/router/intercept-navigation.directive';
import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import {
  DaffioDocsApiFragment,
  DaffioDocsApiFragmentDoc,
} from '../../../dynamic-content/fragment.type';

/**
 * A doc that the parameters fragment draws: any API doc, with the parameters of a function when it is one.
 * A helper, for example, can be a class or a function.
 */
export type DaffioDocsApiParamsFragmentDoc = DaffioDocsApiFragmentDoc & Partial<Pick<DaffDocsApiFunction, 'parameterDocs'>>;

@Component({
  selector: 'daffio-docs-api-params-fragment',
  templateUrl: './params.component.html',
  styleUrl: './params.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FaIconComponent,
    DaffioDocsTocHeaderDirective,
    DaffioInterceptNavigationDirective,
    DaffioSafeHtmlPipe,
  ],
})
export class DaffioDocsApiParamsFragmentComponent implements DaffioDocsApiFragment<DaffioDocsApiParamsFragmentDoc> {
  /**
   * Whether the doc has parameters.
   */
  static hasContent(doc: DaffioDocsApiParamsFragmentDoc): boolean {
    return !!doc.parameterDocs?.length;
  }

  readonly faCode = faCode;

  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  doc = input.required<DaffioDocsApiParamsFragmentDoc>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
