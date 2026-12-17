import {
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
} from './api.type';
import { DaffNavDoc } from './type';
import {
  DaffBaseDoc,
  DaffDocType,
} from '../doc/public_api';
import { DaffDocKind } from '../kind/enum';

/**
 * A list of references for API documents.
 */
export type DaffDocsGenericNavList<T extends DaffNavDoc> = T & {
  children: Array<DaffDocsGenericNavList<T>>;
};

/**
 * A navigation index file, such as `docs/guides/index.json`.
 * The root of the file only has children. It has no id or title.
 */
export interface DaffDocsNavIndex<T extends DaffNavDoc = DaffNavDoc> {
  children: Array<DaffDocsGenericNavList<T>>;
}

/**
 * A navigation list for a collection of docs.
 */
export type DaffDocsNavList = DaffDocsGenericNavList<DaffNavDoc>;

/**
 * A navigation index for API docs.
 */
export type DaffDocsApiNavList = DaffDocsGenericNavList<DaffApiNavDoc | DaffApiNavPackageDoc>;

/**
 * An API package doc.
 * This has a structure resembling a navigation index.
 *
 * It has no `sourcePath`. The entry point of the package, such as `/libs/cart/src/index.ts`, could be one,
 * but daff.io shows a link to edit the source of a page that has one, and the package pages have never had that link.
 */
export interface DaffApiPackageDoc extends DaffApiNavPackageDoc, Omit<DaffBaseDoc, 'sourcePath'> {
  type: DaffDocType.API_PACKAGE;
  /**
   * API docs always have the kind `API`.
   */
  kind: DaffDocKind;
  children: Array<DaffDocsGenericNavList<DaffApiNavDoc | DaffApiNavPackageDoc>>;
};
