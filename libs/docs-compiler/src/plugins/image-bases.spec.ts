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

import { daffDocsImageBases } from './image-bases';
import {
  daffDocsCreateInputLog,
  daffDocsHash,
  daffDocsLogInputs,
} from '../inputs/inputs';
import type { DaffDocsContext } from '../model/public_api';

describe('daffDocsImageBases', () => {
  const from = { collection: 'guides', type: 'article', id: 'deploy', title: 'Deploy', path: '/docs/guides/deploy' };
  // a lossless WebP that is 708 pixels wide and 562 pixels high
  const webp = Buffer.from('524946461a000000574542505650384c0d0000002fc3428c000000000000', 'hex');
  let root: string;
  let context: DaffDocsContext;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-image-bases-'));
    context = { config: { outDir: 'dist', collections: []}, root, outDir: path.join(root, 'dist'), warn: () => {} };
    fs.mkdirSync(path.join(root, 'src/assets/docs/deploy'), { recursive: true });
    fs.writeFileSync(path.join(root, 'src/assets/docs/deploy/menu.webp'), webp);
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should resolve an image in a folder to the URL of the folder, with its size', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    expect(plugin.resolve?.image?.('/src/assets/docs/deploy/menu.webp', from, '/docs/deploy.md'))
      .toEqual({ src: '/assets/docs/deploy/menu.webp', width: 708, height: 562 });
  });

  it('should not add a second slash for a folder or a URL that ends with one', () => {
    const plugin = daffDocsImageBases([{ folder: '/src/assets/docs/', url: 'https://cdn.example.com/docs/' }]);
    plugin.setup?.(context);

    expect(plugin.resolve?.image?.('/src/assets/docs/deploy/menu.webp', from, '/docs/deploy.md')?.src)
      .toEqual('https://cdn.example.com/docs/deploy/menu.webp');
  });

  it('should fail for an image in a folder that is not a WebP', () => {
    fs.writeFileSync(path.join(root, 'src/assets/docs/logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    expect(() => plugin.resolve?.image?.('/src/assets/docs/logo.svg', from, '/docs/deploy.md'))
      .toThrowError('/docs/deploy.md: /src/assets/docs/logo.svg is not a WebP image. Only WebP images are supported.');
  });

  it('should fail for a .webp file that is not a WebP image', () => {
    // a PNG
    fs.writeFileSync(path.join(root, 'src/assets/docs/menu.webp'), Buffer.from('89504e470d0a1a0a0000000d49484452000002c4000002320806000000000000', 'hex'));
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    expect(() => plugin.resolve?.image?.('/src/assets/docs/menu.webp', from, '/docs/deploy.md'))
      .toThrowError('/docs/deploy.md: /src/assets/docs/menu.webp is not a valid WebP image.');
  });

  it('should use the first folder that has the image', () => {
    const plugin = daffDocsImageBases([
      { folder: 'src/assets/docs/deploy', url: '/deploy' },
      { folder: 'src/assets/docs', url: '/assets/docs' },
    ]);
    plugin.setup?.(context);

    expect(plugin.resolve?.image?.('/src/assets/docs/deploy/menu.webp', from, '/docs/deploy.md')?.src).toEqual('/deploy/menu.webp');
  });

  it('should say that an image that is missing from its folder is missing', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    expect(plugin.resolve?.image?.('/src/assets/docs/deploy/gone.webp', from, '/docs/deploy.md')).toBeNull();
  });

  it('should not answer for an image outside of its folders, or one that is not a path from the root', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    expect(plugin.resolve?.image?.('/src/assets/logo.webp', from, '/docs/deploy.md')).toBeUndefined();
    expect(plugin.resolve?.image?.('/src/assets/docs-old/menu.webp', from, '/docs/deploy.md')).toBeUndefined();
    expect(plugin.resolve?.image?.('./menu.webp', from, '/docs/deploy.md')).toBeUndefined();
    expect(plugin.resolve?.image?.('//cdn.example.com/src/assets/docs/menu.webp', from, '/docs/deploy.md')).toBeUndefined();
  });

  it('should log the images that it reads as inputs of the build', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);
    const log = daffDocsCreateInputLog();

    daffDocsLogInputs(log, () => {
      plugin.resolve?.image?.('/src/assets/docs/deploy/menu.webp', from, '/docs/deploy.md');
      plugin.resolve?.image?.('/src/assets/docs/deploy/gone.webp', from, '/docs/deploy.md');
    });

    expect(Array.from(log.files)).toEqual([
      [path.join(root, 'src/assets/docs/deploy/menu.webp'), daffDocsHash(webp)],
      [path.join(root, 'src/assets/docs/deploy/gone.webp'), null],
    ]);
  });

  it('should have another key when an image of a folder changes', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);
    const before = plugin.resolve?.key?.();

    expect(plugin.resolve?.key?.()).toEqual(before);

    fs.writeFileSync(path.join(root, 'src/assets/docs/deploy/menu.webp'), Buffer.from('524946461b000000574542505650384c0e0000002f2bc12300000000000000', 'hex'));

    expect(plugin.resolve?.key?.()).not.toEqual(before);
  });

  it('should watch the images that a doc asked for, and the ones that are missing', () => {
    const plugin = daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }]);
    plugin.setup?.(context);

    plugin.resolve?.image?.('/src/assets/docs/deploy/menu.webp', from, '/docs/deploy.md');
    plugin.resolve?.image?.('/src/assets/docs/deploy/gone.webp', from, '/docs/deploy.md');
    plugin.resolve?.image?.('/src/assets/logo.webp', from, '/docs/deploy.md');

    expect(plugin.watch?.(context)).toEqual(['src/assets/docs/deploy/menu.webp', 'src/assets/docs/deploy/gone.webp']);
  });
});
