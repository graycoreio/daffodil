import {
  Component,
  ChangeDetectionStrategy,
  input,
  WritableSignal,
  computed,
  viewChildren,
  effect,
} from '@angular/core';

import {
  DaffApiDocBase,
  DaffDocTableOfContents,
} from '@daffodil/docs';

import { DaffioSafeHtmlPipe } from '../../../../../core/html-sanitizer/safe.pipe';
import { DaffioInterceptNavigationDirective } from '../../../../../core/router/intercept-navigation.directive';
import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import { DaffioDocsApiFragment } from '../../../dynamic-content/fragment.type';

@Component({
  selector: 'daffio-docs-api-examples-fragment',
  templateUrl: './examples.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioSafeHtmlPipe,
    DaffioInterceptNavigationDirective,
    DaffioDocsTocHeaderDirective,
  ],
})
export class DaffioDocsApiExamplesFragmentComponent implements DaffioDocsApiFragment<DaffApiDocBase> {
  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  doc = input.required<DaffApiDocBase>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
