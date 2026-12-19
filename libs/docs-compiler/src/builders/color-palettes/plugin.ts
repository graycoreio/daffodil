import type { DaffDocsColorPalette } from './contract';
import {
  daffDocsColorPaletteFiles,
  daffDocsReadColorPalettes,
} from './palettes';
import type { DaffDocsPlugin } from '../../model/public_api';

/**
 * The options of {@link colorPalettes}.
 */
export interface DaffDocsColorPalettesPluginOptions {
  /**
   * The folder of `.scss` files, relative to the root.
   */
  folder: string;
  /**
   * The path of the file, relative to the output folder.
   */
  output: string;
}

/**
 * Writes the color palettes of `.scss` files to one JSON file.
 * The files are parsed before each build, since the palettes are written in one file and not as records.
 */
export const colorPalettes = (options: DaffDocsColorPalettesPluginOptions): DaffDocsPlugin => {
  let palettes: Array<DaffDocsColorPalette> = [];

  return {
    name: 'color-palettes',
    cacheable: true,
    setup: async (context) => {
      palettes = await daffDocsReadColorPalettes(options.folder, context.root);
    },
    watch: (context) => daffDocsColorPaletteFiles(options.folder, context.root),
    emit: () => [{
      path: options.output,
      content: JSON.stringify(palettes, null, 2),
    }],
  };
};
