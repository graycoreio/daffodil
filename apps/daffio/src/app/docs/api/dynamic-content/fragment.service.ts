import {
  Inject,
  Injectable,
} from '@angular/core';

import { daffArrayToDict } from '@daffodil/core';
import { DaffApiDoc } from '@daffodil/docs';

import { DaffioDocsApiDynamicContentFragments } from './fragment.type';
import {
  DAFFIO_DOCS_API_DYNAMIC_FRAGMENTS,
  DaffioDocsApiDynamicContentFragmentInjection,
} from './fragments.token';
import { DAFFIO_DOCS_API_BASE_FRAGMENTS } from '../roles/fragments/base';

@Injectable()
export class DaffioDocsApiDynamicContentFragmentService<T extends DaffApiDoc = DaffApiDoc> {
  private readonly _map: Record<string, DaffioDocsApiDynamicContentFragments<T>> = daffArrayToDict(this.fragments, (c) => c.role);

  constructor(
    @Inject(DAFFIO_DOCS_API_DYNAMIC_FRAGMENTS) private fragments: Array<DaffioDocsApiDynamicContentFragmentInjection<T>>,
  ) {}

  /**
   * Returns the fragments that draw a doc of the role of the given doc.
   * A component page asks for the docs that it embeds, which have no page of their own.
   */
  get(doc: Pick<T, 'role'>): DaffioDocsApiDynamicContentFragments<T> {
    return this._map[doc.role] || DAFFIO_DOCS_API_BASE_FRAGMENTS;
  }
}
