import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  daffDocsHash,
  daffDocsReadInputBytes,
} from '../inputs/inputs';
import type { DaffDocsPlugin } from '../model/public_api';
import { daffDocsWebpSize } from '../render/image-size';

/**
 * A folder of images that a site serves.
 */
export interface DaffDocsImageBase {
  /**
   * The folder of the images, relative to `root`, such as `src/assets/docs`.
   */
  folder: string;
  /**
   * The URL that the site serves the folder at, such as `/assets/docs`.
   */
  url: string;
}

const trimSlashes = (value: string): string => value.replace(/^\/+|\/+$/g, '');

/**
 * Lists what is known of every file below a folder without reading it, so that a changed image is noticed.
 */
const folderState = (folder: string): string => {
  let entries: Array<fs.Dirent>;
  try {
    entries = fs.readdirSync(folder, { withFileTypes: true, recursive: true });
  } catch {
    return '';
  }
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      const stat = fs.statSync(file, { throwIfNoEntry: false });
      return `${file}:${stat?.size}:${stat?.mtimeMs}`;
    })
    .sort()
    .join('\n');
};

/**
 * Resolves the images of markdown that are written as the path of a file in one of the folders, relative to the root
 * and with a leading slash, like `/src/assets/docs/menu.webp`. Such a path also shows the image where the markdown is
 * read as a file, like on GitHub.
 *
 * The image is served from the `url` of its folder and is written with its width and height.
 * A path into a folder that has no such file is a dead link.
 * Only WebP images are supported: a path into a folder to any other file fails the build.
 * The plugin does not copy the images: the site serves the folders.
 *
 * @param bases the folders, in the order they are tried.
 */
export const daffDocsImageBases = (bases: ReadonlyArray<DaffDocsImageBase>): DaffDocsPlugin => {
  const folders = bases.map((base) => ({ folder: trimSlashes(base.folder), url: base.url.replace(/\/+$/, '') }));
  let root = process.cwd();
  // the images that a doc asked for, in this build or an earlier one whose rendered docs are reused
  const images = new Set<string>();

  return {
    name: 'image-bases',
    cacheable: true,
    setup: (context) => {
      root = context.root;
    },
    watch: () => Array.from(images),
    resolve: {
      image: (href, from, source) => {
        if (!href.startsWith('/') || href.startsWith('//')) {
          return undefined;
        }
        const file = trimSlashes(href);
        const base = folders.find((candidate) => file.startsWith(`${candidate.folder}/`));
        if (!base) {
          return undefined;
        }
        const doc = source ?? from.sourcePath ?? from.id;
        if (path.posix.extname(file).toLowerCase() !== '.webp') {
          throw new Error(`${doc}: ${href} is not a WebP image. Only WebP images are supported.`);
        }
        images.add(file);
        const bytes = daffDocsReadInputBytes(path.join(root, file));
        if (!bytes) {
          return null;
        }
        const size = daffDocsWebpSize(bytes);
        if (!size) {
          throw new Error(`${doc}: ${href} is not a valid WebP image.`);
        }
        return { src: `${base.url}/${file.slice(base.folder.length + 1)}`, ...size };
      },
      key: () => daffDocsHash([
        JSON.stringify(folders),
        ...folders.map((base) => folderState(path.join(root, base.folder))),
      ].join('\0')),
    },
  };
};
