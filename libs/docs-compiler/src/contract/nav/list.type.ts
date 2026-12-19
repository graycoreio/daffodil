import {
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
} from './api.type';
import { DaffNavDoc } from './type';
import {
  DaffBaseDoc,
  DaffDocType,
} from '../doc/public_api';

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
 */
export interface DaffApiPackageDoc extends DaffApiNavPackageDoc, DaffBaseDoc {
  type: DaffDocType.API_PACKAGE;
  children: Array<DaffDocsGenericNavList<DaffApiNavDoc | DaffApiNavPackageDoc>>;
};
