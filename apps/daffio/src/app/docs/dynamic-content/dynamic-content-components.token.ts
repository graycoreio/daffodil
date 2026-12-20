import { Type } from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import {
  DaffBaseDoc,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsDynamicContent } from './dynamic-content.type';

/**
 * An injection of a dynamic content component.
 * It is a component class with the `type` of the docs it renders as a static field.
 */
export type DaffioDocsDynamicContentComponentInjection<T extends DaffBaseDoc = DaffBaseDoc> = {readonly type: DaffDocType} & Type<DaffioDocsDynamicContent<T>>;

export const {
  token: DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  provider: provideDaffioDocsDynamicContentComponents,
} = createMultiInjectionToken<DaffioDocsDynamicContentComponentInjection>('DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS');
