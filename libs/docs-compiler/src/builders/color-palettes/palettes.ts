import * as path from 'node:path';

import type { DaffDocsColorPalette } from './contract';
import {
  daffDocsReadSass,
  daffDocsSassFiles,
  type DaffDocsSassItem,
  DaffDocsSassType,
} from '../../shared/sass/public_api';

/**
 * The `@group` of the Sass variables that are color palettes.
 */
export const DAFF_DOCS_COLOR_PALETTES_GROUP = 'color-palettes';

/**
 * Returns the color palettes of Sass items: the maps of the `color-palettes` group, in the order of the items.
 * Other items, like a single color in the group, are left out.
 */
export const daffDocsColorPalettes = (items: ReadonlyArray<DaffDocsSassItem>): Array<DaffDocsColorPalette> =>
  items.flatMap((item) => {
    const value = item.context.parsedValue;
    if (!item.group.includes(DAFF_DOCS_COLOR_PALETTES_GROUP) || value?.type !== DaffDocsSassType.MAP) {
      return [];
    }
    return [{
      name: item.context.name,
      shades: Object.entries(value.parsed)
        .map(([step, color]) => ({ step: Number(step), color: String(color) }))
        .sort((a, b) => a.step - b.step),
    }];
  });

/**
 * The `.scss` files of a folder, relative to the root.
 */
const scssFiles = (folder: string) => ({ folder, include: ['**/*.scss'], exclude: []});

/**
 * Reads the color palettes of the `.scss` files in a folder.
 * The files are read with the compiler's helpers, so that they are inputs of the build.
 *
 * @param folder the folder, relative to `root`.
 * @param root the absolute path of the root.
 */
export const daffDocsReadColorPalettes = async (folder: string, root: string): Promise<Array<DaffDocsColorPalette>> =>
  daffDocsColorPalettes(await daffDocsReadSass(scssFiles(folder), root));

/**
 * Lists the `.scss` files in a folder that {@link daffDocsReadColorPalettes} reads, relative to `root`.
 */
export const daffDocsColorPaletteFiles = (folder: string, root: string): Array<string> =>
  daffDocsSassFiles(scssFiles(folder), root).map((file) => path.join(folder, file));
