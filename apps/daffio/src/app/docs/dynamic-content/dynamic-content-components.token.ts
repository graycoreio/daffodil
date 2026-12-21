import { Type } from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import { DaffDocType } from '@daffodil/docs-compiler/contract';

/**
 * An injection of a dynamic content component.
 * It is a component class with the `type` of the docs it renders as a static field.
 * Each component implements `DaffioDocsDynamicContent` for the docs it renders,
 * so the injection does not narrow the component's type.
 */
export type DaffioDocsDynamicContentComponentInjection = {readonly type: DaffDocType} & Type<unknown>;

export const {
  token: DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  provider: provideDaffioDocsDynamicContentComponents,
} = createMultiInjectionToken<DaffioDocsDynamicContentComponentInjection>('DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS');
