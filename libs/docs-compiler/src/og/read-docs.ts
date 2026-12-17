import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  DaffBaseDoc,
  DaffDocOpenGraph,
  daffDocsGetAssetPath,
} from '../contract';

/**
 * The parts of a generated doc that its Open Graph image is built from, and the path of the image.
 */
export type DaffOgImageDoc = Pick<DaffBaseDoc, 'title' | 'path' | 'breadcrumbs'> & DaffDocOpenGraph;

/**
 * Reads the pages that get their own Open Graph image, in alphabetical order of their image paths.
 * A route without a file, such as a page that the site makes itself, is skipped.
 *
 * @param outDir the absolute output folder of the docs build.
 * @param routesFile the file that lists the URL path of every page, relative to the output folder.
 */
export const readOgImageDocs = (outDir: string, routesFile: string): DaffOgImageDoc[] => {
  const docs = new Map<string, DaffOgImageDoc>();

  fs.readFileSync(path.join(outDir, routesFile), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((route) => path.join(outDir, daffDocsGetAssetPath(route)))
    .filter((file) => fs.existsSync(file))
    .forEach((file) => {
      const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (doc.og?.image) {
        docs.set(doc.og.image, {
          image: doc.og.image,
          title: doc.title,
          path: doc.path,
          breadcrumbs: doc.breadcrumbs || [],
        });
      }
    });

  return Array.from(docs.entries())
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, doc]) => doc);
};
