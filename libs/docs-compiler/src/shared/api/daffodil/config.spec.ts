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

import {
  componentPageId,
  createComponentPageLookup,
} from './config';

describe('componentPageId', () => {
  const groups = [
    { path: 'components', source: '*' },
    { path: 'behaviors', source: 'src/core/*' },
  ];

  it('should place a folder in the first group whose glob matches it, without the part of the glob before its wildcards', () => {
    expect(componentPageId(groups, 'button')).toEqual('components/button');
    expect(componentPageId(groups, 'src/core/sticky')).toEqual('behaviors/sticky');
  });

  it('should place a folder at its path in a group without a path', () => {
    expect(componentPageId([{ path: '', source: '**' }], 'forms/input')).toEqual('forms/input');
  });

  it('should place no folder that no group matches, and not the base', () => {
    expect(componentPageId(groups, 'src/other/thing')).toBeUndefined();
    expect(componentPageId(groups, '')).toBeUndefined();
  });
});

describe('createComponentPageLookup', () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), 'component-pages-')).replaceAll('\\', '/');
    fs.mkdirSync(path.join(folder, 'ui/button/src'), { recursive: true });
    fs.writeFileSync(path.join(folder, 'ui/button/README.md'), '# Button\n');
    fs.mkdirSync(path.join(folder, 'ui/src/core/sticky'), { recursive: true });
    fs.writeFileSync(path.join(folder, 'ui/src/core/sticky/README.md'), '# Sticky\n');
    fs.mkdirSync(path.join(folder, 'ui/theming/src'), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it('should return the page of the nearest component folder above a file, and remember the READMEs it looked for', () => {
    const lookup = createComponentPageLookup([{
      folder: `${folder}/ui`,
      path: '/docs/ui',
      groups: [
        { path: 'components', source: '*' },
        { path: 'behaviors', source: 'src/core/*' },
      ],
    }]);

    expect(lookup(`${folder}/ui/button/src/button.component.ts`)).toEqual({ key: '/docs/ui:button', path: '/docs/ui/components/button' });
    expect(lookup(`${folder}/ui/src/core/sticky/sticky.directive.ts`)).toEqual({ key: '/docs/ui:src/core/sticky', path: '/docs/ui/behaviors/sticky' });
    expect(lookup(`${folder}/ui/theming/src/theme.ts`)).toBeUndefined();
    expect(lookup(`${folder}/other/src/thing.ts`)).toBeUndefined();
    expect(lookup.files()).toEqual([
      `${folder}/ui/button/README.md`,
      `${folder}/ui/src/core/sticky/README.md`,
      `${folder}/ui/theming/README.md`,
    ]);
  });
});
