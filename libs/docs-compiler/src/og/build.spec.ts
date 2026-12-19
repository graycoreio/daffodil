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
  DAFF_DOCS_OG_IMAGES_FILE,
  daffDocsRenderOgImages,
} from './build';
import {
  DaffDocsOpenGraphOptions,
  DaffOgImageTemplate,
} from './type';

describe('daffDocsRenderOgImages', () => {
  let root: string;
  let outDir: string;

  const card: DaffOgImageTemplate = (text) => ({
    type: 'div',
    props: { style: { display: 'flex', fontFamily: 'Noto Sans' }, children: text.title },
  });
  const options: DaffDocsOpenGraphOptions = {
    title: 'Acme',
    fonts: [{ name: 'Noto Sans', file: 'font.woff', weight: 700 }],
    card,
  };

  const write = (file: string, content: string) => {
    const filePath = path.join(outDir, file);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
  };
  const writePage = (pagePath: string, file: string, title: string) =>
    write(file, JSON.stringify({ title, path: pagePath, breadcrumbs: [], og: { image: `og/${file.replace(/\.json$/, '.webp')}` }}));
  const render = () => daffDocsRenderOgImages(options, root, outDir, 'routes.txt');

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-og-build-'));
    outDir = path.join(root, 'dist');
    fs.copyFileSync(
      path.resolve(__dirname, '../../../../node_modules/@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff'),
      path.join(root, 'font.woff'),
    );
    write('routes.txt', '/guides/intro\n/guides/drivers\n');
    writePage('/guides/intro', 'guides/intro.json', 'Intro');
    writePage('/guides/drivers', 'guides/drivers.json', 'Drivers');
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should render every image the first time', async () => {
    const result = await render();

    expect(result).toEqual({ rendered: ['og/default.webp', 'og/guides/drivers.webp', 'og/guides/intro.webp'], reused: 0, removed: []});
    expect(fs.existsSync(path.join(outDir, 'og/guides/intro.webp'))).toBe(true);
  });

  it('should only render the images whose card changed', async () => {
    await render();
    writePage('/guides/intro', 'guides/intro.json', 'Introduction');

    expect(await render()).toEqual({ rendered: ['og/guides/intro.webp'], reused: 2, removed: []});
  });

  it('should render an image again if its file is gone', async () => {
    await render();
    fs.rmSync(path.join(outDir, 'og/guides/drivers.webp'));

    expect(await render()).toEqual({ rendered: ['og/guides/drivers.webp'], reused: 2, removed: []});
    expect(fs.existsSync(path.join(outDir, 'og/guides/drivers.webp'))).toBe(true);
  });

  it('should delete the images of pages that are gone', async () => {
    await render();
    write('routes.txt', '/guides/intro\n');

    expect(await render()).toEqual({ rendered: [], reused: 2, removed: ['og/guides/drivers.webp']});
    expect(fs.existsSync(path.join(outDir, 'og/guides/drivers.webp'))).toBe(false);
  });

  it('should empty the folder of the images and render them all if there is no record of the last render', async () => {
    await render();
    write('og/stale.webp', 'stale');
    fs.rmSync(path.join(outDir, DAFF_DOCS_OG_IMAGES_FILE));

    expect((await render()).rendered.length).toEqual(3);
    expect(fs.existsSync(path.join(outDir, 'og/stale.webp'))).toBe(false);
  });
});
