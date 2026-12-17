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

import { daffDocsNavIndex } from './nav-index';
import type { DaffDocsContext } from '../model/public_api';
import { daffDocsCreateCompiler } from '../pipeline/compile';

const context: DaffDocsContext = {
  config: { outDir: 'dist', collections: []},
  root: '/',
  outDir: '/dist',
  warn: () => {},
};

describe('daffDocsNavIndex', () => {
  describe('the index.json extractor', () => {
    const [extractor] = daffDocsNavIndex({ collections: ['guides'], output: 'guides/index.json' }).extractors ?? [];

    it('should handle index.json files only', () => {
      expect(extractor.test('/docs/guides/index.json')).toBe(true);
      expect(extractor.test('/docs/guides/essentials/index.json')).toBe(true);
      expect(extractor.test('/docs/guides/index.md')).toBe(false);
      expect(extractor.test('/docs/guides/myindex.json')).toBe(false);
    });

    it('should give a file in a folder the id of the folder', () => {
      expect(extractor.extract({
        collection: 'guides',
        type: 'article',
        path: '/docs/guides/essentials/index.json',
        relativePath: 'essentials/index.json',
        content: '["overview", "drivers"]',
      })).toEqual([{
        collection: 'guides',
        type: 'nav-order',
        id: 'essentials',
        title: '',
        sourcePath: '/docs/guides/essentials/index.json',
        relativePath: 'essentials/index.json',
        order: ['overview', 'drivers'],
      }]);
    });

    it('should give a file at the base an empty id', () => {
      expect(extractor.extract({
        collection: 'guides',
        type: 'article',
        path: '/docs/guides/index.json',
        relativePath: 'index.json',
        content: '["introduction"]',
      })[0].id).toEqual('');
    });
  });

  describe('emit', () => {
    it('should write the records of the collections as a sorted trie', () => {
      const plugin = daffDocsNavIndex({ collections: ['guides'], output: 'docs/guides/index.json' });

      const files = plugin.emit?.({
        records: [
          { collection: 'guides', type: 'nav-order', id: '', title: '', order: ['introduction', 'essentials']},
          { collection: 'guides', type: 'nav-order', id: 'essentials', title: '', order: ['overview', 'drivers']},
          { collection: 'guides', type: 'article', id: 'essentials/drivers', title: 'Drivers', path: '/docs/guides/essentials/drivers' },
          { collection: 'guides', type: 'article', id: 'essentials/overview', title: 'Overview', path: '/docs/guides/essentials/overview' },
          { collection: 'guides', type: 'article', id: 'introduction', title: 'What is Daffodil?', path: '/docs/guides/introduction' },
          { collection: 'packages', type: 'article', id: 'cart', title: 'Cart', path: '/docs/packages/cart' },
        ],
      }, context);

      expect(files).toEqual([{
        path: 'docs/guides/index.json',
        content: JSON.stringify({
          children: [
            { id: 'introduction', title: 'What is Daffodil?', path: '/docs/guides/introduction', children: []},
            {
              id: 'essentials',
              title: 'Essentials',
              children: [
                { id: 'overview', title: 'Overview', path: '/docs/guides/essentials/overview', children: []},
                { id: 'drivers', title: 'Drivers', path: '/docs/guides/essentials/drivers', children: []},
              ],
            },
          ],
        }, null, 2),
      }]);
    });

    it('should map records with the item option and leave out null items', () => {
      const plugin = daffDocsNavIndex({
        collections: ['design'],
        output: 'docs/design/index.json',
        item: (record) => record.id === 'hidden' ? null : { id: record.id, title: record.title.toUpperCase(), path: record.path },
      });

      const files = plugin.emit?.({
        records: [
          { collection: 'design', type: 'article', id: 'hidden', title: 'Hidden', path: '/docs/design/hidden' },
          { collection: 'design', type: 'article', id: 'button', title: 'Button', path: '/docs/design/button' },
        ],
      }, context);

      expect(JSON.parse(files?.[0].content ?? '')).toEqual({
        children: [{ id: 'button', title: 'BUTTON', path: '/docs/design/button', children: []}],
      });
    });

    it('should insert the roots before the records', () => {
      const plugin = daffDocsNavIndex({
        collections: ['design'],
        output: 'docs/design/index.json',
        roots: [{ id: 'components', title: 'Components', path: '/docs/design/components' }],
      });

      const files = plugin.emit?.({
        records: [
          { collection: 'design', type: 'article', id: 'components/button', title: 'Button', path: '/docs/design/components/button' },
        ],
      }, context);

      expect(JSON.parse(files?.[0].content ?? '')).toEqual({
        children: [{
          id: 'components',
          title: 'Components',
          children: [
            { id: '', title: 'Overview', path: '/docs/design/components', children: []},
            { id: 'button', title: 'Button', path: '/docs/design/components/button', children: []},
          ],
        }],
      });
    });

    it('should fail when an index.json does not list an item of its folder', () => {
      const plugin = daffDocsNavIndex({ collections: ['guides'], output: 'docs/guides/index.json' });

      expect(() => plugin.emit?.({
        records: [
          { collection: 'guides', type: 'nav-order', id: '', title: '', order: ['introduction']},
          { collection: 'guides', type: 'article', id: 'introduction', title: 'Introduction', path: '/docs/guides/introduction' },
          { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers', path: '/docs/guides/drivers' },
        ],
      }, context)).toThrowError('Sort data does not contain a reference to drivers');
    });
  });

  describe('in a build', () => {
    let root: string;

    beforeEach(() => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-nav-index-'));
    });

    afterEach(() => {
      fs.rmSync(root, { recursive: true, force: true });
    });

    it('should write the nav index of the collection', async () => {
      fs.mkdirSync(path.join(root, 'docs/guides/essentials'), { recursive: true });
      fs.writeFileSync(path.join(root, 'docs/guides/index.json'), '["introduction", "essentials"]');
      fs.writeFileSync(path.join(root, 'docs/guides/introduction.md'), '# What is Daffodil?\n');
      fs.writeFileSync(path.join(root, 'docs/guides/essentials/index.json'), '["overview", "drivers"]');
      fs.writeFileSync(path.join(root, 'docs/guides/essentials/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/essentials/overview.md'), '# Overview\n');

      await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md', '**/index.json']}],
        plugins: [daffDocsNavIndex({ collections: ['guides'], output: 'guides/index.json' })],
      }).build();

      expect(fs.readFileSync(path.join(root, 'dist/guides/index.json'), 'utf8')).toEqual(JSON.stringify({
        children: [
          { id: 'introduction', title: 'What is Daffodil?', path: '/guides/introduction', children: []},
          {
            id: 'essentials',
            title: 'Essentials',
            children: [
              { id: 'overview', title: 'Overview', path: '/guides/essentials/overview', children: []},
              { id: 'drivers', title: 'Drivers', path: '/guides/essentials/drivers', children: []},
            ],
          },
        ],
      }, null, 2));
    });
  });
});
