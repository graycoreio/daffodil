import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  effect,
  viewChildren,
  WritableSignal,
} from '@angular/core';

import {
  DaffApiType,
  DaffDocsApiType,
  DaffDocTableOfContents,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsTocHeaderDirective } from '../../../../toc/header.directive';
import {
  DaffioDocsApiFragment,
  DaffioDocsApiFragmentDoc,
} from '../../../dynamic-content/fragment.type';
import { DaffioDocsApiInterfaceBlockComponent } from '../../interface-block/interface-block.component';
import { DaffioDocsApiPropertyBlockComponent } from '../../property-block/property-block.component';

@Component({
  selector: 'daffio-docs-api-props-fragment',
  templateUrl: './props.component.html',
  styleUrl: './props.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioDocsApiPropertyBlockComponent,
    DaffioDocsApiInterfaceBlockComponent,
    DaffioDocsTocHeaderDirective,
  ],
})
export class DaffioDocsApiPropsFragmentComponent implements DaffioDocsApiFragment<DaffioDocsApiFragmentDoc<DaffApiType>> {
  /**
   * Whether the doc has properties with descriptions.
   */
  static hasContent(doc: DaffioDocsApiFragmentDoc<DaffApiType>): boolean {
    return doc.props.some((prop) => prop.description);
  }

  private readonly viewHeaders = viewChildren(DaffioDocsTocHeaderDirective);
  private readonly _toc = computed(() => this.viewHeaders().reduce((toc, directive) => {
    toc.push(directive.entry());
    return toc;
  }, <DaffDocTableOfContents>[]));

  doc = input.required<DaffioDocsApiFragmentDoc<DaffApiType>>();
  child = input(false);
  toc = input.required<WritableSignal<DaffDocTableOfContents>>();

  readonly isConcrete = computed(() => this.doc().docType !== DaffDocsApiType.INTERFACE && this.doc().docType !== DaffDocsApiType.ENUM);

  constructor() {
    effect(() => {
      this.toc().set(this._toc());
    });
  }
}
