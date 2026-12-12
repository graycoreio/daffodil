import * as fs from 'fs';
import * as path from 'path';

import {
  DaffBaseDoc,
  daffDocsGetOgImagePath,
  daffDocsHasOgImage,
} from '@daffodil/docs-utils';

/**
 * The parts of a generated doc that its Open Graph image is built from.
 */
export type DaffOgImageDoc = Pick<DaffBaseDoc, 'title' | 'kind' | 'path' | 'breadcrumbs'>;

/**
 * Folders of generated docs that never hold a doc with its own Open Graph image.
 */
const SKIPPED_FOLDERS = ['search-index'];

const listJsonFiles = (folder: string): string[] =>
  fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return SKIPPED_FOLDERS.includes(entry.name) ? [] : listJsonFiles(entryPath);
    }
    return entry.name.endsWith('.json') ? [entryPath] : [];
  });

/**
 * Reads the generated docs in `docsPath` that get their own Open Graph image.
 * Each image path is listed once, in alphabetical order.
 */
export const readOgImageDocs = (docsPath: string): DaffOgImageDoc[] => {
  const docs = new Map<string, DaffOgImageDoc>();

  listJsonFiles(docsPath).forEach((file) => {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (typeof doc?.title === 'string' && daffDocsHasOgImage(doc)) {
      docs.set(daffDocsGetOgImagePath(doc), {
        title: doc.title,
        kind: doc.kind,
        path: doc.path,
        breadcrumbs: doc.breadcrumbs || [],
      });
    }
  });

  return Array.from(docs.keys()).sort().map((key) => docs.get(key));
};
