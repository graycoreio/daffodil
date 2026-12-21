import {
  inject,
  Injectable,
  signal,
} from '@angular/core';

import {
  DaffEmbeddedApiDoc,
  DaffDocsApiRole,
  DaffDocTableOfContents,
} from '@daffodil/docs-compiler/contract';

import {
  DaffioDocsApiBoundFragment,
  DaffioDocsApiRoleDoc,
} from './fragment.type';
import { DAFFIO_DOCS_API_FRAGMENTS } from './fragments.token';

/**
 * Picks the fragments that draw an API doc by the doc's role.
 */
@Injectable()
export class DaffioDocsApiDynamicContentFragmentService {
  private readonly registry = inject(DAFFIO_DOCS_API_FRAGMENTS);

  /**
   * Returns the fragments that draw the doc, each bound to the doc and to a table of contents of its own.
   * Fragments that have nothing to draw for the doc are left out.
   *
   * @param child Whether the doc is drawn inside the page of another doc, such as a component page.
   */
  get(doc: DaffEmbeddedApiDoc, child = false): Array<DaffioDocsApiBoundFragment> {
    return this.bind(doc.role, doc, child);
  }

  private bind<R extends DaffDocsApiRole>(role: R, doc: DaffioDocsApiRoleDoc<R>, child: boolean): Array<DaffioDocsApiBoundFragment> {
    return this.registry[role].filter((fragment) => fragment.hasContent(doc, child)).map((fragment) => {
      const toc = signal<DaffDocTableOfContents>([]);
      return {
        component: fragment.component,
        inputs: fragment.inputs(doc, child, toc),
        toc,
      };
    });
  }
}
