import { posix } from 'node:path';

import {
  daffDocsGetAssetPath,
  DaffDocType,
} from '../contract';
import {
  type ComponentGroup,
  componentKey,
  componentPageId,
} from './api/daffodil/config';
import {
  DOC_ID_SEGMENTS,
  navOrderId,
  sanitizeId,
} from './ids';
import { extractLongDescription } from './long-description';
import type {
  DaffodilDocRecord,
  DocsSection,
} from './record';
import { DaffDocsRecord } from '../model/public_api';
import { DAFF_DOCS_NAV_ORDER_TYPE } from '../plugins/nav-index';

/**
 * The globs of a folder of markdown docs and the `index.json` files that order them.
 */
export const MARKDOWN_AND_ORDER = ['**/*.md', '**/index.json'];

/**
 * Gives a doc its id and the paths of its page and output file.
 * The output file is the one that `daffDocsGetAssetPath` gives for the page's path, the file that a site fetches,
 * so a page at `/docs/guides/FAQ` is written to `docs/guides/f_a_q_.json`.
 */
const placeDoc = (record: DaffDocsRecord, section: DocsSection, id: string): DaffodilDocRecord => {
  const path = `${section.path}/${id}`;
  return {
    ...record,
    id,
    path,
    outputPath: daffDocsGetAssetPath(path),
    section: section.name,
    kind: section.kind,
  };
};

/**
 * Gives an `index.json` record the id of the folder it orders, the way doc ids are built.
 */
const orderRecord = (record: DaffDocsRecord): DaffDocsRecord => ({
  ...record,
  id: navOrderId(<string>record.relativePath),
});

/**
 * Transforms the records of a guides or explanations collection.
 */
export const transformGuide = (section: DocsSection) => (record: DaffDocsRecord): DaffodilDocRecord =>
  record.type === DAFF_DOCS_NAV_ORDER_TYPE
    ? orderRecord(record)
    : placeDoc(record, section, sanitizeId(<string>record.relativePath, DOC_ID_SEGMENTS));

/**
 * Transforms the records of a packages collection, whose base holds one folder per package.
 * The README of a package is the package's overview page. The nav index labels it "Overview".
 *
 * @param packageName returns the name of the package in a folder of the base, such as `@daffodil/cart` for `cart`.
 */
export const transformPackageDoc = (section: DocsSection, packageName: (folder: string) => string) => (record: DaffDocsRecord): DaffodilDocRecord => {
  if (record.type === DAFF_DOCS_NAV_ORDER_TYPE) {
    return orderRecord(record);
  }
  const [pkg] = (<string>record.relativePath).split('/');
  return {
    ...placeDoc(record, section, sanitizeId(<string>record.relativePath, DOC_ID_SEGMENTS)),
    package: packageName(pkg),
    nestedBreadcrumbs: true,
  };
};

/**
 * Transforms the records of a component library collection, such as design.
 * The README of each component folder is a page of type `component` at the id that its group gives it,
 * with a long description and the key of its package in the API docs.
 */
export const transformComponentDoc = (section: DocsSection, groups: ReadonlyArray<ComponentGroup>) =>
  (record: DaffDocsRecord): DaffodilDocRecord | null => {
    const folder = posix.dirname(<string>record.relativePath);
    const id = componentPageId(groups, folder);
    if (id === undefined) {
      return null;
    }

    const { longDescription, markdown } = extractLongDescription(<string>record.markdown, <string>record.sourcePath);
    return {
      ...placeDoc(record, section, id),
      type: DaffDocType.COMPONENT,
      markdown,
      longDescriptionMarkdown: longDescription,
      apiPackage: componentKey(section.path, folder),
    };
  };
