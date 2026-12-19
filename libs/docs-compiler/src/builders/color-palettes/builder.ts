import type { DaffDocsColorPalette } from './contract';
import { colorPalettes } from './plugin';
import type { DaffDocsBuilder } from '../../config/builder';
import { requireSources } from '../../shared/require-sources';

/**
 * Writes the color palettes of a folder of `.scss` files to one JSON file.
 * A palette is a Sass map of steps to colors, documented with a `///` comment that has `@group color-palettes`.
 * Use it as an output, whose path is the path of the file, such as `/color-palettes.json`.
 */
export const daffDocsColorPalettesBuilder: DaffDocsBuilder<object, Array<DaffDocsColorPalette>> = {
  name: 'color-palettes',
  cacheable: true,
  setup: (input, context) => {
    if (typeof input.source !== 'string') {
      throw new Error(`The color palettes source of ${input.path} needs one folder as its source`);
    }
    requireSources(input, context.root, '.scss files', { include: ['**/*.scss'], cwd: input.source });

    return {
      plugins: [colorPalettes({ folder: input.source, output: context.outputFolder })],
    };
  },
};
