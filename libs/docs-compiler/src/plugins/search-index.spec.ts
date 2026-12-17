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

import { daffDocsSearchIndex } from './search-index';
import type { DaffDocsContext } from '../model/public_api';
import { daffDocsCreateCompiler } from '../pipeline/compile';

const context: DaffDocsContext = {
  config: { outDir: 'dist', collections: []},
  root: '/',
  outDir: '/dist',
  warn: () => {},
};

describe('daffDocsSearchIndex', () => {
  describe('emit', () => {
    it('should write a compact index file for every record with a page', () => {
      const plugin = daffDocsSearchIndex({ output: (record) => `search-index/${record.collection}/${record.id}.json` });

      expect(plugin.emit?.({
        records: [
          { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers', path: '/guides/drivers', outputPath: 'guides/drivers.json', contents: '<p>Text.</p>' },
          { collection: 'guides', type: 'article', id: 'empty', title: 'Empty', path: '/guides/empty', outputPath: 'guides/empty.json' },
          { collection: 'guides', type: 'nav-order', id: '', title: '' },
          { collection: 'guides', type: 'article', id: 'unwritten', title: 'Unwritten', path: '/guides/unwritten' },
        ],
      }, context)).toEqual([
        {
          path: 'search-index/guides/drivers.json',
          content: '{"id":"drivers","title":"Drivers","path":"/guides/drivers","contents":"<p>Text.</p>"}',
        },
        {
          path: 'search-index/guides/empty.json',
          content: '{"id":"empty","title":"Empty","path":"/guides/empty","contents":""}',
        },
      ]);
    });

    it('should only index the given collections', () => {
      const plugin = daffDocsSearchIndex({ collections: ['packages'], output: (record) => `search-index/${record.id}.json` });

      expect(plugin.emit?.({
        records: [
          { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers', path: '/guides/drivers', outputPath: 'guides/drivers.json' },
          { collection: 'packages', type: 'article', id: 'cart', title: 'Cart', path: '/packages/cart', outputPath: 'packages/cart.json' },
        ],
      }, context)?.map((file) => file.path)).toEqual(['search-index/cart.json']);
    });

    it('should write what the index option returns', () => {
      const plugin = daffDocsSearchIndex({
        output: (record) => `search-index/${record.id}.json`,
        index: (record) => ({ title: record.title }),
      });

      expect(plugin.emit?.({
        records: [
          { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers', path: '/guides/drivers', outputPath: 'guides/drivers.json' },
        ],
      }, context)).toEqual([{ path: 'search-index/drivers.json', content: '{"title":"Drivers"}' }]);
    });
  });

  describe('in a build', () => {
    let root: string;

    beforeEach(() => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-search-index-'));
    });

    afterEach(() => {
      fs.rmSync(root, { recursive: true, force: true });
    });

    it('should write the rendered contents of each doc', async () => {
      fs.mkdirSync(path.join(root, 'docs/guides'), { recursive: true });
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nText.\n');

      await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [daffDocsSearchIndex({ output: (record) => `search-index/${record.collection}/${record.id}.json` })],
      }).build();

      expect(fs.readFileSync(path.join(root, 'dist/search-index/guides/drivers.json'), 'utf8')).toEqual(
        '{"id":"drivers","title":"Drivers","path":"/guides/drivers","contents":"<h1 id=\\"drivers\\">Drivers</h1><p>Text.</p>\\n"}',
      );
    });
  });
});
