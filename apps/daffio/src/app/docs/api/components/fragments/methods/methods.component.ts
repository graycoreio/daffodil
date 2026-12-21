import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  viewChildren,
  effect,
  WritableSignal,
} from '@angular/core';

import {
  DaffApiType,
  DaffDocTableOfContents,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import {
  DaffioDocsApiFragment,
  DaffioDocsApiFragmentDoc,
} from '../../../dynamic-content/fragment.type';
import { DaffioDocsApiMethodBlockComponent } from '../../method-block/method-block.component';

@Component({
  selector: 'daffio-docs-api-methods-fragment',
  templateUrl: './methods.component.html',
  styleUrl: './methods.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioDocsApiMethodBlockComponent,
    DaffioDocsTocHeaderDirective,
  ],
})
export class DaffioDocsApiMethodsFragmentComponent implements DaffioDocsApiFragment<DaffioDocsApiFragmentDoc<DaffApiType>> {
  /**
   * Whether the doc has methods.
   */
  static hasContent(doc: DaffioDocsApiFragmentDoc<DaffApiType>): boolean {
    return doc.methods.length > 0;
  }

  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  doc = input.required<DaffioDocsApiFragmentDoc<DaffApiType>>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
