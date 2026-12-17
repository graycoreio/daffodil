import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  daffDocsOgDefaultCard,
  daffDocsRenderOgImages,
} from './build';
import { daffDocsOgDefaultTemplate } from './default-card';

/**
 * Strings that would make an image look like one of daff.io's.
 */
const DAFFODIL_VALUES = [
  'daff',
  'branding',
  'flower',
  'Noto',
  'ecommerce',
  '#070707',
  '#c4d8ff',
  '#79a7ff',
  '#1f66ff',
  '#000033',
  '#a19bff',
  '#6a57ff',
  '#3c13bd',
];

describe('the default Open Graph card', () => {
  it('should only show what the required options give it', () => {
    const card = daffDocsOgDefaultCard({ title: 'Acme Docs' });
    const element = daffDocsOgDefaultTemplate(card, { fonts: ['Test Sans'], width: 1200, height: 630 });
    const json = JSON.stringify(element);

    expect(card).toEqual({ title: 'Acme Docs', context: { text: '', isPackage: true }});
    expect(json).toContain('Acme Docs');
    expect(json).toContain('Test Sans');
    DAFFODIL_VALUES.forEach((value) => expect(json.toLowerCase()).not.toContain(value.toLowerCase()));
  });

  it('should show the logo and the context when there are some', () => {
    const element = daffDocsOgDefaultTemplate(
      { title: 'Drivers', context: { text: '@acme/cart', isPackage: true }},
      { logo: 'data:image/svg+xml;base64,PHN2Zy8+', fonts: ['Test Sans'], width: 1200, height: 630 },
    );
    const json = JSON.stringify(element);

    expect(json).toContain('data:image/svg+xml;base64,PHN2Zy8+');
    expect(json).toContain('@acme/cart');
    expect(json).toContain('Drivers');
  });
});

describe('daffDocsRenderOgImages', () => {
  let outDir: string;
  const root = fileURLToPath(new URL('../../../..', import.meta.url));

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-og-'));
    fs.mkdirSync(path.join(outDir, 'docs', 'guides'), { recursive: true });
    fs.writeFileSync(path.join(outDir, 'docs', 'guides', 'install.json'), JSON.stringify({
      id: 'install',
      title: 'Install',
      kind: 'GUIDE',
      path: '/docs/guides/install',
      breadcrumbs: [],
      og: { image: 'og/docs/guides/install.webp' },
    }));
    fs.writeFileSync(path.join(outDir, 'routes.txt'), '/docs/guides/install\n');
  });

  afterEach(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should render the default image and an image per page with only the required options', async () => {
    await daffDocsRenderOgImages({
      title: 'Acme Docs',
      fonts: [{ name: 'Test Sans', file: 'node_modules/@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff' }],
    }, root, outDir, 'routes.txt');

    const { format, width, height } = await sharp(fs.readFileSync(path.join(outDir, 'og', 'default.webp'))).metadata();
    expect({ format, width, height }).toEqual({ format: 'webp', width: 1200, height: 630 });
    expect(fs.existsSync(path.join(outDir, 'og', 'docs', 'guides', 'install.webp'))).toBe(true);
  });

  it('should render the images of the pages of the routes file, and no others', async () => {
    fs.writeFileSync(path.join(outDir, 'routes.txt'), '/docs/guides/install\n/handbook/welcome\n');
    fs.mkdirSync(path.join(outDir, 'handbook'), { recursive: true });
    fs.writeFileSync(path.join(outDir, 'handbook', 'welcome.json'), JSON.stringify({
      id: 'welcome',
      title: 'Welcome',
      kind: 'GUIDE',
      path: '/handbook/welcome',
      breadcrumbs: [],
      og: { image: 'og/handbook/welcome.webp' },
    }));
    fs.mkdirSync(path.join(outDir, 'notes'), { recursive: true });
    fs.writeFileSync(path.join(outDir, 'notes', 'todo.json'), JSON.stringify({
      id: 'todo',
      title: 'Todo',
      kind: 'GUIDE',
      path: '/notes/todo',
      breadcrumbs: [],
      og: { image: 'og/notes/todo.webp' },
    }));

    await daffDocsRenderOgImages({
      title: 'Acme Docs',
      fonts: [{ name: 'Test Sans', file: 'node_modules/@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff' }],
    }, root, outDir, 'routes.txt');

    expect(fs.existsSync(path.join(outDir, 'og', 'docs', 'guides', 'install.webp'))).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'og', 'handbook', 'welcome.webp'))).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'og', 'notes', 'todo.webp'))).toBe(false);
  });

  it('should fail without a font', async () => {
    await expect(daffDocsRenderOgImages({ title: 'Acme Docs', fonts: []}, root, outDir, 'routes.txt')).rejects.toThrowError('at least one font');
  });
});
