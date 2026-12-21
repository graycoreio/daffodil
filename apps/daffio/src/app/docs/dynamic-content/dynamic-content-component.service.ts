import {
  Inject,
  Injectable,
  Type,
} from '@angular/core';

import { daffArrayToDict } from '@daffodil/core';
import { DaffDocType } from '@daffodil/docs-compiler/contract';

import {
  DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  DaffioDocsDoc,
  DaffioDocsDynamicContentComponentInjection,
} from './dynamic-content-components.token';
import { DaffioDocsDefaultContentComponent } from '../components/default-content/default-content.component';

/**
 * Picks the component that renders a doc by the doc's `type`.
 * A doc whose type has no component is rendered by the default content component.
 */
@Injectable()
export class DaffioDocsDynamicContentComponentService {
  private readonly _map: Partial<Record<DaffDocType, DaffioDocsDynamicContentComponentInjection>> = daffArrayToDict(this.components, (c) => c.type);

  constructor(
    @Inject(DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS) private components: Array<DaffioDocsDynamicContentComponentInjection>,
  ) {}

  getComponent(doc: DaffioDocsDoc): Type<unknown> {
    return this._map[doc.type] || DaffioDocsDefaultContentComponent;
  }
}
