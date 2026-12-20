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

import { install } from './plugin';
import type { DaffDocsLinkContext } from '../../model/public_api';

describe('install', () => {
  let root: string;
  let context: DaffDocsLinkContext;

  const write = (file: string, content: string | object): void => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), typeof content === 'string' ? content : JSON.stringify(content));
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'install-plugin-'));
    context = <DaffDocsLinkContext><unknown>{ root };
    write('package.json', {});
    write('libs/cart/package.json', { name: '@daffodil/cart' });
    write('libs/cart/ng-package.json', {});
    write('libs/cart/src/public_api.ts', `export const cart = 1;`);
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should embed the install data of the package of each install element', () => {
    const plugin = install();
    plugin.addPackages(root, [{ folder: 'libs/cart', base: 'libs', name: 'cart', packageJson: { name: '@daffodil/cart' }}]);

    const { records } = plugin.link({ records: [
      { collection: 'docs', type: 'article', title: 'Cart', id: 'cart', package: '@daffodil/cart', contents: '<p><install><code>npm install @daffodil/cart</code></install></p>' },
      { collection: 'docs', type: 'article', title: 'Guide', id: 'guide', contents: '<p><install package="@daffodil/cart"><pre><code>npm install @daffodil/cart</code></pre></install></p>' },
      { collection: 'docs', type: 'article', title: 'Other', id: 'other', contents: '<p>No install here</p>' },
    ]}, context);

    expect(records).toEqual([
      expect.objectContaining({
        id: 'cart',
        contents: '<p><install package="@daffodil/cart"><code>npm install @daffodil/cart</code></install></p>',
        installs: { '@daffodil/cart': expect.objectContaining({ name: '@daffodil/cart' }) },
      }),
      expect.objectContaining({ collection: 'docs', type: 'article', title: 'Guide', id: 'guide', installs: { '@daffodil/cart': expect.objectContaining({ name: '@daffodil/cart' }) }}),
      { collection: 'docs', type: 'article', title: 'Other', id: 'other', contents: '<p>No install here</p>' },
    ]);
  });

  it('should throw for an install element without a package outside of a package doc, and for a package that it does not know', () => {
    const plugin = install();
    plugin.addPackages(root, [{ folder: 'libs/cart', base: 'libs', name: 'cart', packageJson: { name: '@daffodil/cart' }}]);

    expect(() => plugin.link({ records: [
      { collection: 'docs', type: 'article', title: 'Guide', id: 'guide', sourcePath: '/docs/guides/guide.md', contents: '<install></install>' },
      { collection: 'docs', type: 'article', title: 'Other', id: 'other', sourcePath: '/docs/guides/other.md', contents: '<install package="@daffodil/nope"></install>' },
      { collection: 'docs', type: 'article', title: 'Select', id: 'select', sourcePath: '/docs/guides/select.md', contents: '<install package="@daffodil/cart" select="state"></install>' },
    ]}, context)).toThrowError([
      'Docs install packages that they can\'t:',
      '  /docs/guides/guide.md has an install element with no package attribute, and isn\'t a package\'s doc',
      '  /docs/guides/other.md installs @daffodil/nope, which isn\'t a package of the docs',
      '  /docs/guides/select.md selects state, which isn\'t a feature or driver of @daffodil/cart. It has none',
    ].join('\n'));
  });

  it('should throw for an install element whose commands are not the npm commands of what it selects', () => {
    write('package.json', { devDependencies: { '@ngrx/store': '^22' }});
    write('libs/cart/state/ng-package.json', {});
    write('libs/cart/state/src/public_api.ts', `import { Store } from '@ngrx/store';`);
    const plugin = install();
    plugin.addPackages(root, [{ folder: 'libs/cart', base: 'libs', name: 'cart', packageJson: { name: '@daffodil/cart' }}]);

    expect(() => plugin.link({ records: [
      { collection: 'docs', type: 'article', title: 'State', id: 'state', sourcePath: '/docs/guides/state.md', contents: '<install package="@daffodil/cart" select="state"><pre><code>npm install @daffodil/cart</code></pre></install>' },
      { collection: 'docs', type: 'article', title: 'Empty', id: 'empty', sourcePath: '/docs/guides/empty.md', contents: '<install package="@daffodil/cart"></install>' },
    ]}, context)).toThrowError([
      'Docs install packages that they can\'t:',
      '  /docs/guides/state.md writes `npm install @daffodil/cart` in its install element of @daffodil/cart, which npm and GitHub show. Write `npm install @daffodil/cart @ngrx/store@^22`',
      '  /docs/guides/empty.md writes no command in its install element of @daffodil/cart, which npm and GitHub show. Write `npm install @daffodil/cart`',
    ].join('\n'));
  });

  it('should read the commands of an install element without their highlighting', () => {
    write('package.json', { devDependencies: { '@ngrx/store': '^22' }});
    write('libs/cart/state/ng-package.json', {});
    write('libs/cart/state/src/public_api.ts', `import { Store } from '@ngrx/store';`);
    const plugin = install();
    plugin.addPackages(root, [{ folder: 'libs/cart', base: 'libs', name: 'cart', packageJson: { name: '@daffodil/cart' }}]);

    expect(() => plugin.link({ records: [
      {
        collection: 'docs',
        type: 'article',
        title: 'State',
        id: 'state',
        sourcePath: '/docs/guides/state.md',
        contents: '<install package="@daffodil/cart" select="state">\n<pre><code class="language-bash"><span class="hljs-built_in">npm</span> install @daffodil/cart @ngrx/store@^22\n</code></pre>\n</install>',
      },
    ]}, context)).not.toThrow();
  });
});
