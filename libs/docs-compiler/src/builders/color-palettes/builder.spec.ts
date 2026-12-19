import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsColorPalettesBuilder } from './builder';
import type {
  DaffDocsContext,
  DaffDocsPlugin,
} from '../../model/public_api';

describe('daffDocsColorPalettesBuilder', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-color-palettes-'));
    fs.mkdirSync(path.join(root, 'scss/theming'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scss/theming/_palettes.scss'), [
      '/// The blue palette.',
      '/// @group color-palettes',
      '$daff-blue: (',
      '  20: #b3d1ff,',
      '  10: #e6f0ff',
      ');',
      '',
      '/// White.',
      '/// @group color-palettes',
      '$white: #ffffff;',
      '',
      '/// The width of the page.',
      '/// @group layout',
      '$width: 1200px;',
      '',
    ].join('\n'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const setup = (source: string) => daffDocsColorPalettesBuilder.setup(
    { source, path: '/color-palettes.json' },
    { root, outputFolder: 'color-palettes.json', name: '/color-palettes.json', shared: (_, create) => create() },
  );

  /**
   * Runs the plugins of a source as a build does, and returns what they write and watch.
   */
  const build = async () => {
    const plugins: Array<DaffDocsPlugin> = setup('scss').plugins ?? [];
    const context = <DaffDocsContext>{ root };
    for (const plugin of plugins) {
      await plugin.setup?.(context);
    }
    return {
      files: plugins.flatMap((plugin) => plugin.emit?.(<never>{}, context) ?? []),
      watched: plugins.flatMap((plugin) => plugin.watch?.(context) ?? []),
    };
  };

  it('should write the maps of the color-palettes group to the output\'s path, with their shades by step', async () => {
    const { files } = await build();

    expect(files.map((file) => file.path)).toEqual(['color-palettes.json']);
    expect(JSON.parse(files[0].content)).toEqual([{
      name: 'daff-blue',
      shades: [
        { step: 10, color: '#e6f0ff' },
        { step: 20, color: '#b3d1ff' },
      ],
    }]);
  });

  it('should watch the .scss files', async () => {
    const { watched } = await build();

    expect(watched).toEqual([path.join('scss', 'theming/_palettes.scss')]);
  });

  it('should throw for a folder without .scss files', () => {
    expect(() => setup('missing')).toThrowError('The source of /color-palettes.json found no .scss files in its source, missing');
  });
});
