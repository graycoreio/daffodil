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

import { daffDocsRoutes } from './routes';
import type { DaffDocsContext } from '../model/public_api';
import { daffDocsCreateCompiler } from '../pipeline/compile';

const context: DaffDocsContext = {
  config: { outDir: 'dist', collections: []},
  root: '/',
  outDir: '/dist',
  warn: () => {},
};

describe('daffDocsRoutes', () => {
  describe('emit', () => {
    it('should list the extra routes and then the path of every page, once each', () => {
      const plugin = daffDocsRoutes({ output: 'routes.txt', extra: () => ['/docs', '/guides/drivers']});

      expect(plugin.emit?.({
        records: [
          { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers', path: '/guides/drivers', outputPath: 'guides/drivers.json' },
          { collection: 'guides', type: 'article', id: 'install', title: 'Install', path: '/guides/install', outputPath: 'guides/install.json' },
          { collection: 'guides', type: 'nav-order', id: '', title: '' },
          { collection: 'guides', type: 'article', id: 'unwritten', title: 'Unwritten', path: '/guides/unwritten' },
        ],
      }, context)).toEqual([{ path: 'routes.txt', content: '/docs\n/guides/drivers\n/guides/install\n' }]);
    });
  });

  describe('in a build', () => {
    let root: string;

    beforeEach(() => {
      root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-routes-'));
    });

    afterEach(() => {
      fs.rmSync(root, { recursive: true, force: true });
    });

    it('should write the routes file', async () => {
      fs.mkdirSync(path.join(root, 'docs/guides'), { recursive: true });
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/install.md'), '# Install\n');

      await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [daffDocsRoutes({ output: 'routes.txt' })],
      }).build();

      expect(fs.readFileSync(path.join(root, 'dist/routes.txt'), 'utf8')).toEqual('/guides/drivers\n/guides/install\n');
    });
  });
});
