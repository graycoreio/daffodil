import {
  Inject,
  Injectable,
  Type,
} from '@angular/core';

import { daffArrayToDict } from '@daffodil/core';
import { DaffDocType } from '@daffodil/docs-compiler/contract';

import {
  DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  DaffioDocsDocComponent,
  DaffioDocsDynamicContentComponentInjection,
} from './dynamic-content-components.token';
import type { DaffioDocsDoc } from '../../../../docs.config';
import { DaffioDocsDefaultContentComponent } from '../components/default-content/default-content.component';

/**
 * Picks the component that renders a doc by the doc's `type`.
 * An article or component doc whose type has no component is rendered by the default content component.
 */
@Injectable()
export class DaffioDocsDynamicContentComponentService {
  private readonly _map: Partial<Record<DaffDocType, DaffioDocsDynamicContentComponentInjection>> = daffArrayToDict(this.components, (c) => c.type);

  constructor(
    @Inject(DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS) private components: Array<DaffioDocsDynamicContentComponentInjection>,
  ) {}

  /**
   * Gets the component that renders the doc.
   * Throws for an API or API package doc whose type has no component, as the default content component cannot render it.
   */
  getComponent(doc: DaffioDocsDoc): Type<DaffioDocsDocComponent> {
    const component = this._map[doc.type];
    if (component) {
      return component;
    }

    switch (doc.type) {
      case DaffDocType.ARTICLE:
      case DaffDocType.COMPONENT:
        return DaffioDocsDefaultContentComponent;

      default:
        throw new Error(`No dynamic content component renders docs of type "${doc.type}".`);
    }
  }
}
