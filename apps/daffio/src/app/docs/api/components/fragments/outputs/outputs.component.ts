import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  viewChildren,
  effect,
  WritableSignal,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';

import {
  DaffApiDirective,
  DaffDocTableOfContents,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import {
  DaffioDocsApiFragment,
  DaffioDocsApiFragmentDoc,
} from '../../../dynamic-content/fragment.type';
import { DaffioDocsApiPropertyBlockComponent } from '../../property-block/property-block.component';

@Component({
  selector: 'daffio-docs-api-outputs-fragment',
  templateUrl: './outputs.component.html',
  styleUrl: './outputs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FaIconComponent,
    DaffioDocsApiPropertyBlockComponent,
    DaffioDocsTocHeaderDirective,
  ],
})
export class DaffioDocsApiOutputsFragmentComponent implements DaffioDocsApiFragment<DaffioDocsApiFragmentDoc<DaffApiDirective>> {
  /**
   * Whether the doc has outputs.
   */
  static hasContent(doc: DaffioDocsApiFragmentDoc<DaffApiDirective>): boolean {
    return doc.outputs.length > 0;
  }

  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  readonly faChevronRight = faChevronRight;
  readonly faChevronLeft = faChevronLeft;

  doc = input.required<DaffioDocsApiFragmentDoc<DaffApiDirective>>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
