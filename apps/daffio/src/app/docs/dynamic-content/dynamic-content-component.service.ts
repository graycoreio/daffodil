import {
  Inject,
  Injectable,
  Type,
} from '@angular/core';

import { daffArrayToDict } from '@daffodil/core';
import {
  DaffDoc,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import {
  DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  DaffioDocsDynamicContentComponentInjection,
} from './dynamic-content-components.token';
import { DaffioDocsDynamicContent } from './dynamic-content.type';
import { DaffioDocsDefaultContentComponent } from '../components/default-content/default-content.component';

/**
 * Picks the component that renders a doc by the doc's `type`.
 * A doc whose type has no component, or that has no type, is rendered by the default content component.
 */
@Injectable()
export class DaffioDocsDynamicContentComponentService<T extends DaffDoc = DaffDoc> {
  private readonly _map: Partial<Record<DaffDocType, DaffioDocsDynamicContentComponentInjection<T>>> = daffArrayToDict(this.components, (c) => c.type);

  constructor(
    @Inject(DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS) private components: Array<DaffioDocsDynamicContentComponentInjection<T>>,
  ) {}

  getComponent(doc: T): Type<DaffioDocsDynamicContent<T>> {
    return this._map[doc.type] || DaffioDocsDefaultContentComponent<T>;
  }
}
