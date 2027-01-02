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

import { type DaffDocsBuilder } from './builder';
import {
  daffDocsFindRoot,
  daffDocsResolveConfig,
} from './resolve';
import {
  daffDocsAngularComponents,
  daffDocsSource,
} from './source';
import { daffDocsAngularComponentsBuilder } from '../builders/angular-components/builder';
import { daffDocsMarkdownBuilder } from '../builders/markdown/builder';
import { daffDocsPackagesBuilder } from '../builders/packages/builder';
import { daffDocsTypeScriptApiBuilder } from '../builders/typescript-api/builder';
import { daffDocsGlob } from '../fs/glob';
import type { DaffDocsPlugin } from '../model/public_api';

describe('daffDocsResolveConfig', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'resolve-config-'));
    fs.writeFileSync(path.join(root, 'nx.json'), '{}');
    fs.mkdirSync(path.join(root, 'apps/site'), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should find the root above the config file', async () => {
    const config = await daffDocsResolveConfig({ outDir: 'dist', trees: []}, path.join(root, 'apps/site/docs.config.ts'));

    expect(config.root).toEqual(root);
    expect(config.deadLinks).toEqual('warn');
  });

  it('should add the collections of every source, and a plugin that two sources share once', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source, context) => ({
        collections: [{ name: source.path, base: <string>source.source, include: ['**/*.md']}],
        plugins: [context.shared<DaffDocsPlugin>('shared', () => ({ name: 'shared' }))],
        nav: { collections: [source.path]},
      }),
    };

    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [
        { path: '/docs/guides', sources: [{ builder, source: 'docs/guides' }]},
        { path: '/docs/explanations', sources: [{ builder, source: 'docs/explanations' }]},
      ],
    }, path.join(root, 'apps/site/docs.config.ts'));

    expect(config.collections.map((collection) => collection.name)).toEqual(['/docs/guides', '/docs/explanations']);
    expect(config.plugins?.map((plugin) => plugin.name)).toEqual(['shared', 'nav-index', 'nav-index', 'search-index', 'routes', 'index-paths']);
  });

  it('should give the sources of a tree different names, and one nav index that lists all of them', async () => {
    const names: Array<string> = [];
    const builder = (title: string): DaffDocsBuilder => ({
      name: 'test',
      setup: (source, context) => {
        names.push(context.name);
        return {
          collections: [{ name: context.name, base: <string>source.source, include: ['**/*.md']}],
          nav: {
            collections: [context.name],
            item: (record) => ({ id: record.id, title: `${title} ${record.title}`, path: record.path }),
            roots: [{ id: title.toLowerCase(), title, path: `${source.path}/${title.toLowerCase()}` }],
          },
        };
      },
    });
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/ui',
        sources: [
          { builder: builder('Guides'), source: 'lib/guides' },
          { builder: builder('Components'), source: 'lib' },
        ],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const navIndexes = config.plugins?.filter((plugin) => plugin.name === 'nav-index') ?? [];
    const [file] = navIndexes[0].emit?.({
      records: [
        { collection: '/ui', type: 'article', id: 'intro', title: 'Intro', path: '/ui/intro' },
        { collection: '/ui#2', type: 'article', id: 'components/button', title: 'Button', path: '/ui/components/button' },
      ],
    }, { config, root, outDir: root, warn: () => {} }) ?? [];

    expect(names).toEqual(['/ui', '/ui#2']);
    expect(navIndexes.length).toEqual(1);
    expect(file.path).toEqual('ui/index.json');
    expect(JSON.parse(String(file.content)).children.map((child: { id: string; title: string }) => [child.id, child.title])).toEqual([
      ['components', 'Components'],
      ['guides', 'Guides'],
      ['intro', 'Guides Intro'],
    ]);
    expect(JSON.parse(String(file.content)).children[0].children.map((child: { title: string }) => child.title)).toEqual([
      'Overview',
      'Components Button',
    ]);
  });

  it('should split the nav index of a tree when one of its sources asks for it, with its pages and other sources', async () => {
    const builder = (split: boolean): DaffDocsBuilder => ({
      name: 'test',
      setup: (source, context) => ({ nav: { collections: [context.name], split }}),
    });
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/docs/packages',
        pages: [{ id: 'all', title: 'All packages', path: '/docs/packages' }],
        sources: [
          { builder: builder(false), source: 'tools' },
          { builder: builder(true), source: 'libs' },
        ],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const navIndex = config.plugins?.find((plugin) => plugin.name === 'nav-index');
    const files = navIndex?.emit?.({
      records: [
        { collection: '/docs/packages', type: 'article', id: 'builders', title: 'Builders', path: '/docs/packages/builders' },
        { collection: '/docs/packages#2', type: 'article', id: 'cart', title: 'Cart', path: '/docs/packages/cart' },
      ],
    }, { config, root, outDir: root, warn: () => {} }) ?? [];

    expect(files.map((file) => file.path)).toEqual([
      'docs/packages/index.json',
      'docs/packages/all/index.json',
      'docs/packages/builders/index.json',
      'docs/packages/cart/index.json',
    ]);
  });

  it('should write the nav index of a tree to its folder', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source) => ({ nav: { collections: [source.path]}}),
    };
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', trees: [{ path: '/docs/guides', sources: [{ builder, source: 'docs/guides' }]}]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const navIndex = config.plugins?.find((plugin) => plugin.name === 'nav-index');

    expect(navIndex?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('docs/guides/index.json');
  });

  it('should resolve links to the path of a tree and to the folders that its navigation lists', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source) => ({
        nav: { collections: [source.path], roots: [{ id: 'components', title: 'Components', path: '/ui/components' }]},
      }),
    };
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', trees: [{ path: '/ui', sources: [{ builder, source: 'ui' }]}]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const indexPaths = config.plugins?.find((plugin) => plugin.name === 'index-paths');
    const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/guides/intro' };

    expect(indexPaths?.resolve?.link?.('/ui', from)).toEqual('/ui');
    expect(indexPaths?.resolve?.link?.('/ui/components', from)).toEqual('/ui/components');
    expect(indexPaths?.resolve?.link?.('/ui/widgets', from)).toBeUndefined();
  });

  it('should list the pages of a tree in its nav index, in the order of its index.json', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source, context) => ({ nav: { collections: [context.name]}}),
    };
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/ui',
        pages: [{ id: 'overview', title: 'Overview', path: '/ui' }],
        sources: [{ builder, source: 'ui/guides' }],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const navIndex = config.plugins?.find((plugin) => plugin.name === 'nav-index');
    const [file] = navIndex?.emit?.({
      records: [
        { collection: '/ui', type: 'nav-order', id: '', title: '', order: ['overview', 'intro']},
        { collection: '/ui', type: 'article', id: 'intro', title: 'Intro', path: '/ui/intro' },
      ],
    }, { config, root, outDir: root, warn: () => {} }) ?? [];

    expect(JSON.parse(String(file.content)).children.map((child: { id: string; path: string }) => [child.id, child.path])).toEqual([
      ['overview', '/ui'],
      ['intro', '/ui/intro'],
    ]);
  });

  it('should resolve links to the pages of a tree', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source) => ({ nav: { collections: [source.path]}}),
    };
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/ui',
        pages: [{ id: 'showcase', title: 'Showcase', path: '/showcase' }],
        sources: [{ builder, source: 'ui' }],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const indexPaths = config.plugins?.find((plugin) => plugin.name === 'index-paths');
    const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/guides/intro' };

    expect(indexPaths?.resolve?.link?.('/showcase', from)).toEqual('/showcase');
  });

  it('should fail for the pages of a tree whose sources have no nav index', async () => {
    const builder: DaffDocsBuilder = { name: 'test', setup: () => ({}) };

    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/ui',
        pages: [{ id: 'overview', title: 'Overview', path: '/ui' }],
        sources: [{ builder, source: 'ui' }],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(
      'The pages of the tree /ui have no navigation index to be listed in: none of its sources has one',
    );
  });

  it('should not read the README at the base of an angular-components source', async () => {
    fs.mkdirSync(path.join(root, 'libs/ui/button'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/ui/README.md'), '# @lib/ui\n');
    fs.writeFileSync(path.join(root, 'libs/ui/button/README.md'), '# Button\n');
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{ path: '/ui', sources: [daffDocsAngularComponents({ source: 'libs/ui' })]}],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const collection = config.collections.find((candidate) => candidate.name === '/ui');

    expect(daffDocsGlob(collection?.include ?? [], collection?.exclude ?? [], path.join(root, 'libs/ui'))).toEqual(['button/README.md']);
  });

  it('should resolve the root-relative links of the files that a link base matches against its URL', async () => {
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', trees: [], linkBases: [{ files: 'libs/shopify/src/*.ts', url: 'https://shopify.dev' }]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const linkBases = config.plugins?.find((plugin) => plugin.name === 'link-bases');
    const from = { collection: 'api', type: 'api', id: 'shop', title: 'Shop', path: '/api/shop' };

    expect(linkBases?.resolve?.link?.('/docs/apps', from, '/libs/shopify/src/types.ts')).toEqual('https://shopify.dev/docs/apps');
  });

  it('should resolve the images in the folders of the image bases to their URLs', async () => {
    fs.mkdirSync(path.join(root, 'apps/site/src/assets/docs'), { recursive: true });
    // a lossless WebP that is 708 pixels wide and 562 pixels high
    fs.writeFileSync(path.join(root, 'apps/site/src/assets/docs/menu.webp'), Buffer.from('524946461a000000574542505650384c0d0000002fc3428c000000000000', 'hex'));
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', trees: [], imageBases: [{ folder: 'apps/site/src/assets/docs', url: '/assets/docs' }]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const imageBases = config.plugins?.find((plugin) => plugin.name === 'image-bases');
    const from = { collection: 'guides', type: 'article', id: 'deploy', title: 'Deploy', path: '/guides/deploy' };
    imageBases?.setup?.({ config, root, outDir: path.join(root, 'dist'), warn: () => {} });

    expect(imageBases?.resolve?.image?.('/apps/site/src/assets/docs/menu.webp', from, '/docs/deploy.md'))
      .toEqual({ src: '/assets/docs/menu.webp', width: 708, height: 562 });
  });

  it('should fail for a source whose builder has no setup function', async () => {
    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{ path: '/docs', sources: [<never>{ builder: '@daffodil/docs-compiler/markdown', source: 'docs' }]}],
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError('The builder of a source of /docs has no setup function');
  });

  it.each(<const>[
    ['markdown', 'src/docs', 'found no .md files in its source, src/docs', daffDocsMarkdownBuilder],
    ['packages', 'src/*', 'found no folders with a package.json that isn\'t private in its source, src/*', daffDocsPackagesBuilder],
    ['packages', 'libs/*', 'found no folders with a package.json that isn\'t private in its source, libs/*', daffDocsPackagesBuilder],
    ['typescript-api', 'src/*', 'found no packages that aren\'t private in its source, src/*', daffDocsTypeScriptApiBuilder],
    ['typescript-api', 'libs/*', 'found no src/index.ts files in its source, libs/*', daffDocsTypeScriptApiBuilder],
    ['angular-components', 'libs', 'found no component folders with a README.md in its source, libs', daffDocsAngularComponentsBuilder],
  ])('should fail for a source of the %s builder that finds nothing in %s', async (_, source, message, builder) => {
    fs.mkdirSync(path.join(root, 'libs/cart/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/cart/src/public-api.ts'), 'export const a = 1;\n');

    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{ path: '/docs', sources: [{ builder, source }]}],
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(`The source of /docs ${message}`);
  });

  it('should give every source of a tree its path and title, without its builder', async () => {
    const inputs: Array<object> = [];
    const builder: DaffDocsBuilder<{ kind?: string }> = {
      name: 'test',
      setup: (source) => {
        inputs.push(source);
        return {};
      },
    };
    await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{
        path: '/ui',
        title: 'UI',
        sources: [
          daffDocsSource(builder, { source: 'ui/guides', kind: 'GUIDE' }),
          { builder, source: 'ui' },
        ],
      }],
    }, path.join(root, 'apps/site/docs.config.ts'));

    expect(inputs).toEqual([
      { source: 'ui/guides', kind: 'GUIDE', path: '/ui', title: 'UI' },
      { source: 'ui', path: '/ui', title: 'UI' },
    ]);
  });

  it.each([
    ['two trees', { trees: [{ path: '/ui', sources: []}, { path: '/ui', sources: []}]}, '/ui'],
    ['a tree and an output', { trees: [{ path: '/data.json', sources: []}], outputs: [{ path: '/data.json', builder: { name: 'test', setup: () => ({}) }, source: 'data' }]}, '/data.json'],
  ])('should fail for %s with the same path', async (_, config, duplicate) => {
    await expect(daffDocsResolveConfig({ outDir: 'dist', ...config }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(
      `Two trees or outputs have the path ${duplicate}. Put the sources of a tree in its sources.`,
    );
  });

  it('should set up an output at its path, after the trees, and resolve links to it', async () => {
    const names: Array<string> = [];
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (source, context) => {
        names.push(context.name);
        return { routes: () => [source.path]};
      },
    };
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      trees: [{ path: '/docs', sources: [{ builder, source: 'docs' }]}],
      outputs: [{ path: '/docs/matrix.json', builder, source: 'libs/*' }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const indexPaths = config.plugins?.find((plugin) => plugin.name === 'index-paths');
    const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/guides/intro' };

    expect(names).toEqual(['/docs', '/docs/matrix.json']);
    expect(config.plugins?.filter((plugin) => plugin.name === 'nav-index')).toEqual([]);
    expect(indexPaths?.resolve?.link?.('/docs/matrix.json', from)).toEqual('/docs/matrix.json');
  });

  it('should fail for an output whose builder adds a nav index', async () => {
    const builder: DaffDocsBuilder = { name: 'test', setup: () => ({ nav: { collections: []}}) };

    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      trees: [],
      outputs: [{ path: '/docs/matrix.json', builder, source: 'libs/*' }],
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(
      'The output /docs/matrix.json has a navigation index. Put its source in a tree.',
    );
  });

  it('should write the routes to docs/renderableRoutes.txt by default', async () => {
    const config = await daffDocsResolveConfig({ outDir: 'dist', trees: []}, path.join(root, 'apps/site/docs.config.ts'));
    const routes = config.plugins?.find((plugin) => plugin.name === 'routes');

    expect(config.routesFile).toEqual('docs/renderableRoutes.txt');
    expect(routes?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('docs/renderableRoutes.txt');
  });

  it('should write the routes to the routesFile of the config', async () => {
    const config = await daffDocsResolveConfig({ outDir: 'dist', routesFile: 'routes.txt', trees: []}, path.join(root, 'apps/site/docs.config.ts'));
    const routes = config.plugins?.find((plugin) => plugin.name === 'routes');

    expect(config.routesFile).toEqual('routes.txt');
    expect(routes?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('routes.txt');
  });
});

describe('daffDocsFindRoot', () => {
  it('should return the folder itself when no folder above it is a workspace', () => {
    expect(daffDocsFindRoot('/')).toEqual('/');
  });
});
