import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { readOgImageDocs } from './read-docs';

describe('readOgImageDocs', () => {
  let docsPath: string;

  const write = (file: string, content: unknown) => {
    const filePath = path.join(docsPath, file);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(content));
  };

  beforeEach(() => {
    docsPath = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-og-'));
  });

  afterEach(() => {
    fs.rmSync(docsPath, { recursive: true, force: true });
  });

  it('should read guides in nested folders', () => {
    write('guides/essentials/drivers.json', {
      title: 'Drivers',
      kind: 'GUIDE',
      path: 'docs/guides/essentials/drivers',
      breadcrumbs: [{ label: 'Docs', path: '/docs' }],
      contents: '<h1>Drivers</h1>',
    });

    expect(readOgImageDocs(docsPath)).toEqual([
      {
        title: 'Drivers',
        kind: <any>'GUIDE',
        path: 'docs/guides/essentials/drivers',
        breadcrumbs: [{ label: 'Docs', path: '/docs' }],
      },
    ]);
  });

  it('should leave out API docs', () => {
    write('api/cart.json', { title: '@daffodil/cart', kind: 'API', path: 'docs/api/cart', breadcrumbs: []});

    expect(readOgImageDocs(docsPath)).toEqual([]);
  });

  it('should leave out files that are not docs', () => {
    write('guides/index.json', [{ id: 'drivers', title: 'Drivers' }]);
    write('driver-support.json', { title: 'Driver support', platforms: []});

    expect(readOgImageDocs(docsPath)).toEqual([]);
  });

  it('should leave out the search index', () => {
    write('search-index/guides/drivers.json', { title: 'Drivers', kind: 'GUIDE', path: 'docs/guides/drivers', breadcrumbs: []});

    expect(readOgImageDocs(docsPath)).toEqual([]);
  });

  it('should list docs in the order of their image paths', () => {
    write('packages/cart.json', { title: 'Overview', kind: 'PACKAGE', path: 'docs/packages/cart', breadcrumbs: []});
    write('design/components/button.json', { title: 'Button', kind: 'COMPONENT', path: '/docs/design/components/button', breadcrumbs: []});

    expect(readOgImageDocs(docsPath).map((doc) => doc.title)).toEqual(['Button', 'Overview']);
  });
});
