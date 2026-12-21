import {
  Signal,
  Type,
} from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import {
  DaffApiDoc,
  DaffApiPackageDoc,
  DaffArticleDoc,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsDynamicContent } from './dynamic-content.type';

/**
 * The doc that daff.io renders for each doc type.
 */
export interface DaffioDocsDocByType {
  [DaffDocType.ARTICLE]: DaffArticleDoc;
  [DaffDocType.COMPONENT]: DaffPackageGuideDoc;
  [DaffDocType.API]: DaffApiDoc;
  [DaffDocType.API_PACKAGE]: DaffApiPackageDoc;
}

/**
 * A doc that daff.io renders as a page.
 */
export type DaffioDocsDoc = DaffioDocsDocByType[DaffDocType];

/**
 * A component that renders a doc as a page.
 * Its `doc` is read only, so that a component of any one doc type is one of these.
 */
export interface DaffioDocsDocComponent {
  readonly doc: Signal<DaffioDocsDoc>;
}

/**
 * An injection of a dynamic content component.
 * It is a component class with the `type` of the docs it renders as a static field.
 * Its `doc` input must take the doc of that type.
 */
export type DaffioDocsDynamicContentComponentInjection = {
  [K in DaffDocType]: {readonly type: K} & Type<DaffioDocsDynamicContent<DaffioDocsDocByType[K]>>
}[DaffDocType];

export const {
  token: DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS,
  provider: provideDaffioDocsDynamicContentComponents,
} = createMultiInjectionToken<DaffioDocsDynamicContentComponentInjection>('DAFFIO_DOCS_DYNAMIC_CONTENT_COMPONENTS');
