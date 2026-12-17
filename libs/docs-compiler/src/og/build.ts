import * as fs from 'node:fs';
import * as path from 'node:path';

import { DAFF_DOCS_OG_IMAGE_DEFAULT_PATH } from '../contract';
import { getOgImageCardText } from './card-text';
import { daffDocsOgDefaultTemplate } from './default-card';
import { OG_IMAGE_FOLDER } from './image-path';
import { readOgImageDocs } from './read-docs';
import { createOgImageRenderer } from './render';
import {
  DaffDocsOpenGraphOptions,
  DaffOgImageCard,
  DaffOgImageTemplate,
} from './type';

/**
 * The card of the image of the pages that have no image of their own.
 */
export const daffDocsOgDefaultCard = (options: Pick<DaffDocsOpenGraphOptions, 'title' | 'description'>): DaffOgImageCard => ({
  title: options.title,
  context: { text: options.description ?? '', isPackage: true },
});

/**
 * Renders the Open Graph image of every page that has one in its `og`, and a default image for the other pages.
 * A build only gives its pages an `og` if its config has `openGraph`.
 * Run it after the docs compiler has written the docs, because it reads them from the output folder.
 *
 * @param options the `openGraph` options of the config. A `card` that is a module name must be loaded first,
 * which {@link daffDocsLoadConfig} does.
 * @param root the folder that the paths of the options are relative to.
 * @param outDir the absolute output folder of the docs build, such as `/repo/dist/docs-assets`.
 * @param routesFile the file that lists the URL path of every page, relative to the output folder.
 */
export async function daffDocsRenderOgImages(
  options: DaffDocsOpenGraphOptions,
  root: string,
  outDir: string,
  routesFile: string,
): Promise<void> {
  if (typeof options.card === 'string') {
    throw new Error(`The card ${options.card} was not loaded. Load the config with daffDocsLoadConfig.`);
  }
  const template: DaffOgImageTemplate = options.card ?? daffDocsOgDefaultTemplate;
  const render = createOgImageRenderer({ root, fonts: options.fonts, logo: options.logo, template });
  const cards: Array<[string, DaffOgImageCard]> = [
    [DAFF_DOCS_OG_IMAGE_DEFAULT_PATH, daffDocsOgDefaultCard(options)],
    ...readOgImageDocs(outDir, routesFile).map((doc): [string, DaffOgImageCard] => [
      doc.image,
      getOgImageCardText(doc),
    ]),
  ];

  fs.rmSync(path.resolve(outDir, OG_IMAGE_FOLDER), { recursive: true, force: true });

  for (const [imagePath, card] of cards) {
    const file = path.resolve(outDir, imagePath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, await render(card));
  }
}
