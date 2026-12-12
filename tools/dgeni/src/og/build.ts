import * as fs from 'fs';
import * as path from 'path';
import { rimraf } from 'rimraf';

import {
  DAFF_DOCS_OG_IMAGE_DEFAULT_PATH,
  DAFF_DOCS_OG_IMAGE_PATH,
  DAFF_DOCS_PATH,
  daffDocsGetOgImagePath,
} from '@daffodil/docs-utils';

import { getOgImageCardText } from './card-text';
import { readOgImageDocs } from './read-docs';
import { createOgImageRenderer } from './render';
import { DaffOgImageCard } from './type';
import {
  API_SOURCE_PATH,
  OUTPUT_PATH,
} from '../transforms/config';

/**
 * The card for pages without their own Open Graph image.
 */
const DEFAULT_CARD: DaffOgImageCard = {
  title: 'Daffodil',
  context: { text: 'A frontend toolkit for ecommerce', isPackage: true },
};

/**
 * Renders an Open Graph image for every guide, package and component doc that dgeni generated,
 * plus a default image for every other page.
 * Run it after dgeni has written the docs, because it reads them from the output folder.
 */
export async function buildOgImages(): Promise<void> {
  const render = createOgImageRenderer(path.resolve(API_SOURCE_PATH, 'branding/src/assets/daff-flower.svg'));
  const cards: Array<[string, DaffOgImageCard]> = [
    [DAFF_DOCS_OG_IMAGE_DEFAULT_PATH, DEFAULT_CARD],
    ...readOgImageDocs(path.resolve(OUTPUT_PATH, DAFF_DOCS_PATH)).map((doc): [string, DaffOgImageCard] => [
      daffDocsGetOgImagePath(doc),
      getOgImageCardText(doc),
    ]),
  ];

  await rimraf(path.resolve(OUTPUT_PATH, DAFF_DOCS_OG_IMAGE_PATH));

  for (const [imagePath, card] of cards) {
    const file = path.resolve(OUTPUT_PATH, imagePath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, await render(card));
  }
}
