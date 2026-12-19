import * as fs from 'node:fs';
import * as path from 'node:path';

import { daffDocsReadColorPalettes } from '@daffodil/docs-compiler/color-palettes';

const ROOT = path.resolve(__dirname, '../..');
const OUTPUT = path.join(ROOT, 'dist/docs-assets/sassdoc/color-palettes.json');

/**
 * Writes the color palettes of the design library, which daff.io's color palettes page reads.
 *
 * It writes the same file as the color palettes output of daff.io's docs config.
 * daff.io's docs are built by dgeni until the docs compiler builds them, so this script writes the file until then.
 */
const run = async (): Promise<void> => {
  const palettes = await daffDocsReadColorPalettes('libs/design/scss', ROOT);

  fs.rmSync(path.dirname(OUTPUT), { recursive: true, force: true });
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, JSON.stringify(palettes, null, 2), 'utf8');
  // eslint-disable-next-line no-console
  console.log('Wrote', path.relative(ROOT, OUTPUT));
};

run().catch((error) => {
  console.error('The Sass docs failed to build:', error);
  process.exit(1);
});
