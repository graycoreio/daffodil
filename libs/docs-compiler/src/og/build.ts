import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import sharp from 'sharp';

import { DAFF_DOCS_OG_IMAGE_DEFAULT_PATH } from '../contract';
import { getOgImageCardText } from './card-text';
import { daffDocsOgDefaultTemplate } from './default-card';
import { OG_IMAGE_FOLDER } from './image-path';
import { readOgImageDocs } from './read-docs';
import {
  createOgImageRenderer,
  OG_IMAGE_QUALITY,
} from './render';
import {
  DaffDocsOpenGraphOptions,
  DaffOgImageCard,
  DaffOgImageTemplate,
} from './type';
import { daffDocsHash } from '../inputs/inputs';

/**
 * The card of the image of the pages that have no image of their own.
 */
export const daffDocsOgDefaultCard = (options: Pick<DaffDocsOpenGraphOptions, 'title' | 'description'>): DaffOgImageCard => ({
  title: options.title,
  context: { text: options.description ?? '', isPackage: true },
});

/**
 * The file that lists the hash of what each Open Graph image was rendered from, relative to the output folder.
 * A site doesn't serve it.
 */
export const DAFF_DOCS_OG_IMAGES_FILE = '.docs-compiler-og.json';

/**
 * What {@link daffDocsRenderOgImages} did.
 */
export interface DaffDocsOgImagesResult {
  /**
   * The images that were rendered, relative to the output folder.
   */
  rendered: Array<string>;
  /**
   * The number of images that were kept from the last render, because what they are rendered from did not change.
   */
  reused: number;
  /**
   * The images of pages that are gone, which were deleted.
   */
  removed: Array<string>;
}

/**
 * Reads the hashes of the images of the last render, by image.
 * Returns `undefined` if the file is missing or broken, since then it is not known which images are there.
 */
const readImageHashes = (outDir: string): Record<string, string> | undefined => {
  try {
    const json = JSON.parse(fs.readFileSync(path.resolve(outDir, DAFF_DOCS_OG_IMAGES_FILE), 'utf8'));
    return json && typeof json.images === 'object' && json.images !== null ? json.images : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Runs the tasks with at most `limit` of them at a time.
 */
const runLimited = async (tasks: ReadonlyArray<() => Promise<void>>, limit: number): Promise<void> => {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (next < tasks.length) {
      await tasks[next++]();
    }
  }));
};

/**
 * Renders the Open Graph image of every page that has one in its `og`, and a default image for the other pages.
 * A build only gives its pages an `og` if its config has `openGraph`.
 * Run it after the docs compiler has written the docs, because it reads them from the output folder.
 *
 * An image is only rendered again if what it is rendered from changed: its SVG, which has its text, the template,
 * the fonts and the logo, or the encoder. The hash of each is kept in {@link DAFF_DOCS_OG_IMAGES_FILE}.
 * The images of pages that are gone are deleted. Without the file of hashes, the folder of the images is emptied first.
 *
 * The images are encoded on the thread pool of Node.js, as many at a time as there are CPUs.
 * The pool has 4 threads unless `UV_THREADPOOL_SIZE` is set before it starts. The CLI sets it to the number of CPUs.
 *
 * @param options the `openGraph` options of the config.
 * @param root the folder that the paths of the options are relative to.
 * @param outDir the absolute output folder of the docs build, such as `/repo/dist/docs-assets`.
 * @param routesFile the file that lists the URL path of every page, relative to the output folder.
 */
export async function daffDocsRenderOgImages(
  options: DaffDocsOpenGraphOptions,
  root: string,
  outDir: string,
  routesFile: string,
): Promise<DaffDocsOgImagesResult> {
  const template: DaffOgImageTemplate = options.card ?? daffDocsOgDefaultTemplate;
  const renderer = createOgImageRenderer({ root, fonts: options.fonts, logo: options.logo, template });
  const cards: Array<[string, DaffOgImageCard]> = [
    [DAFF_DOCS_OG_IMAGE_DEFAULT_PATH, daffDocsOgDefaultCard(options)],
    ...readOgImageDocs(outDir, routesFile).map((doc): [string, DaffOgImageCard] => [
      doc.image,
      getOgImageCardText(doc),
    ]),
  ];

  const last = readImageHashes(outDir) ?? {};
  if (!Object.keys(last).length) {
    fs.rmSync(path.resolve(outDir, OG_IMAGE_FOLDER), { recursive: true, force: true });
  }

  const hashes: Record<string, string> = {};
  const isRendered = cards.map(() => false);
  // the SVG of the next card is made while the images of the cards before it are encoded
  await runLimited(cards.map(([imagePath, card], i) => async () => {
    const svg = await renderer.svg(card);
    const hash = daffDocsHash(`${sharp.versions.sharp}\n${OG_IMAGE_QUALITY}\n${svg}`);
    hashes[imagePath] = hash;
    const file = path.resolve(outDir, imagePath);
    if (last[imagePath] === hash && fs.existsSync(file)) {
      return;
    }
    isRendered[i] = true;
    const image = await renderer.encode(svg);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, image);
  }), os.availableParallelism());
  const rendered = cards.filter((_, i) => isRendered[i]).map(([imagePath]) => imagePath);

  const removed = Object.keys(last).filter((imagePath) => !Object.hasOwn(hashes, imagePath));
  removed.forEach((imagePath) => fs.rmSync(path.resolve(outDir, imagePath), { force: true }));
  fs.writeFileSync(path.resolve(outDir, DAFF_DOCS_OG_IMAGES_FILE), `${JSON.stringify({ images: hashes }, null, 2)}\n`);
  return { rendered, reused: cards.length - rendered.length, removed };
}
