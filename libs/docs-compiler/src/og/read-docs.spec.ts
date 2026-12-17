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

import { readOgImageDocs } from './read-docs';

describe('readOgImageDocs', () => {
  let outDir: string;

  const write = (file: string, content: string) => {
    const filePath = path.join(outDir, file);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
  };

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-og-'));
  });

  afterEach(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should read the pages of the routes file, wherever they are, in the order of their image paths', () => {
    write('routes.txt', '/handbook/intro\n/docs/guides/drivers\n');
    write('handbook/intro.json', JSON.stringify({ title: 'Intro', path: '/handbook/intro', breadcrumbs: [], contents: '<h1>Intro</h1>', og: { image: 'og/handbook/intro.webp' }}));
    write('docs/guides/drivers.json', JSON.stringify({ title: 'Drivers', kind: 'GUIDE', path: '/docs/guides/drivers', breadcrumbs: [{ label: 'Guides', path: '/docs/guides' }], og: { image: 'og/docs/guides/drivers.webp' }}));

    expect(readOgImageDocs(outDir, 'routes.txt')).toEqual([
      { image: 'og/docs/guides/drivers.webp', title: 'Drivers', path: '/docs/guides/drivers', breadcrumbs: [{ label: 'Guides', path: '/docs/guides' }]},
      { image: 'og/handbook/intro.webp', title: 'Intro', path: '/handbook/intro', breadcrumbs: []},
    ]);
  });

  it('should leave out pages without an image of their own', () => {
    write('routes.txt', '/docs/api/cart\n');
    write('docs/api/cart.json', JSON.stringify({ title: '@daffodil/cart', kind: 'API', path: '/docs/api/cart', breadcrumbs: []}));

    expect(readOgImageDocs(outDir, 'routes.txt')).toEqual([]);
  });

  it('should leave out files that are not pages', () => {
    write('routes.txt', '/docs/guides/drivers\n');
    write('docs/guides/drivers.json', JSON.stringify({ title: 'Drivers', path: '/docs/guides/drivers', breadcrumbs: [], og: { image: 'og/docs/guides/drivers.webp' }}));
    write('docs/search-index/guides/drivers.json', JSON.stringify({ title: 'Drivers', path: '/docs/guides/drivers', breadcrumbs: []}));
    write('docs/driver-support.json', JSON.stringify({ platforms: []}));

    expect(readOgImageDocs(outDir, 'routes.txt').map((doc) => doc.path)).toEqual(['/docs/guides/drivers']);
  });

  it('should skip a route that has no file', () => {
    write('routes.txt', '/docs/design\n');

    expect(readOgImageDocs(outDir, 'routes.txt')).toEqual([]);
  });
});
