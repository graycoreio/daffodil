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
  daffDocsFindRoot,
  daffDocsResolveBuilder,
  daffDocsResolveConfig,
} from './resolve';
import type { DaffDocsBuilder } from './section';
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
    const config = await daffDocsResolveConfig({ outDir: 'dist', sections: []}, path.join(root, 'apps/site/docs.config.ts'));

    expect(config.root).toEqual(root);
    expect(config.deadLinks).toEqual('warn');
  });

  it('should add the collections of every section, and a plugin that two sections share once', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (section, context) => ({
        collections: [{ name: section.path, base: <string>section.source, include: ['**/*.md']}],
        plugins: [context.shared<DaffDocsPlugin>('shared', () => ({ name: 'shared' }))],
        nav: { collections: [section.path]},
      }),
    };

    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      sections: [
        { builder, source: 'docs/guides', path: '/docs/guides' },
        { builder, source: 'docs/explanations', path: '/docs/explanations' },
      ],
    }, path.join(root, 'apps/site/docs.config.ts'));

    expect(config.collections.map((collection) => collection.name)).toEqual(['/docs/guides', '/docs/explanations']);
    expect(config.plugins?.map((plugin) => plugin.name)).toEqual(['shared', 'nav-index', 'nav-index', 'search-index', 'routes', 'index-paths']);
  });

  it('should give sections that share a path different names, and one nav index that lists all of them', async () => {
    const names: Array<string> = [];
    const builder = (title: string): DaffDocsBuilder => ({
      name: 'test',
      setup: (section, context) => {
        names.push(context.name);
        return {
          collections: [{ name: context.name, base: <string>section.source, include: ['**/*.md']}],
          nav: {
            collections: [context.name],
            item: (record) => ({ id: record.id, title: `${title} ${record.title}`, path: record.path }),
            roots: [{ id: title.toLowerCase(), title, path: `${section.path}/${title.toLowerCase()}` }],
          },
        };
      },
    });
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      sections: [
        { builder: builder('Guides'), source: 'lib/guides', path: '/ui' },
        { builder: builder('Components'), source: 'lib', path: '/ui' },
      ],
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

  it('should write the nav index of a section to its folder', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (section) => ({ nav: { collections: [section.path]}}),
    };
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', sections: [{ builder, source: 'docs/guides', path: '/docs/guides' }]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const navIndex = config.plugins?.find((plugin) => plugin.name === 'nav-index');

    expect(navIndex?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('docs/guides/index.json');
  });

  it('should resolve links to the path of a section and to the folders that its navigation lists', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (section) => ({
        nav: { collections: [section.path], roots: [{ id: 'components', title: 'Components', path: '/ui/components' }]},
      }),
    };
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', sections: [{ builder, source: 'ui', path: '/ui' }]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const indexPaths = config.plugins?.find((plugin) => plugin.name === 'index-paths');
    const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/guides/intro' };

    expect(indexPaths?.resolve?.link?.('/ui', from)).toEqual('/ui');
    expect(indexPaths?.resolve?.link?.('/ui/components', from)).toEqual('/ui/components');
    expect(indexPaths?.resolve?.link?.('/ui/widgets', from)).toBeUndefined();
  });

  it('should list the app pages of a section path in its nav index, in the order of its index.json', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (section, context) => ({ nav: { collections: [context.name]}}),
    };
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      sections: [{ builder, source: 'ui/guides', path: '/ui' }],
      appPages: {
        '/ui': [{ id: 'overview', title: 'Overview', path: '/ui' }],
      },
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

  it('should resolve links to the app pages', async () => {
    const builder: DaffDocsBuilder = {
      name: 'test',
      setup: (section) => ({ nav: { collections: [section.path]}}),
    };
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      sections: [{ builder, source: 'ui', path: '/ui' }],
      appPages: {
        '/ui': [{ id: 'showcase', title: 'Showcase', path: '/showcase' }],
      },
    }, path.join(root, 'apps/site/docs.config.ts'));
    const indexPaths = config.plugins?.find((plugin) => plugin.name === 'index-paths');
    const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/guides/intro' };

    expect(indexPaths?.resolve?.link?.('/showcase', from)).toEqual('/showcase');
  });

  it('should fail for app pages of a path that no section with a nav index has', async () => {
    const builder: DaffDocsBuilder = { name: 'test', setup: () => ({}) };

    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      sections: [{ builder, source: 'ui', path: '/ui' }],
      appPages: {
        '/ui': [{ id: 'overview', title: 'Overview', path: '/ui' }],
      },
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(
      'The app pages of /ui have no navigation index to be listed in: no section at that path has one',
    );
  });

  it('should not read the README at the base of an angular-components section', async () => {
    fs.mkdirSync(path.join(root, 'libs/ui/button'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/ui/README.md'), '# @lib/ui\n');
    fs.writeFileSync(path.join(root, 'libs/ui/button/README.md'), '# Button\n');
    const config = await daffDocsResolveConfig({
      outDir: 'dist',
      sections: [{ builder: '@daffodil/docs-compiler/angular-components', source: 'libs/ui', path: '/ui' }],
    }, path.join(root, 'apps/site/docs.config.ts'));
    const collection = config.collections.find((candidate) => candidate.name === '/ui');

    expect(daffDocsGlob(collection?.include ?? [], collection?.exclude ?? [], path.join(root, 'libs/ui'))).toEqual(['button/README.md']);
  });

  it('should resolve the root-relative links of the files that a link base matches against its URL', async () => {
    const config = await daffDocsResolveConfig(
      { outDir: 'dist', sections: [], linkBases: [{ files: 'libs/shopify/src/*.ts', url: 'https://shopify.dev' }]},
      path.join(root, 'apps/site/docs.config.ts'),
    );
    const linkBases = config.plugins?.find((plugin) => plugin.name === 'link-bases');
    const from = { collection: 'api', type: 'api', id: 'shop', title: 'Shop', path: '/api/shop' };

    expect(linkBases?.resolve?.link?.('/docs/apps', from, '/libs/shopify/src/types.ts')).toEqual('https://shopify.dev/docs/apps');
  });

  it.each([
    ['markdown', 'src/docs', 'found no .md files in its source, src/docs'],
    ['packages', 'src/*', 'found no packages that aren\'t private in its source, src/*'],
    ['typescript-api', 'src/*', 'found no packages that aren\'t private in its source, src/*'],
    ['typescript-api', 'libs/*', 'found no src/index.ts files in its source, libs/*'],
    ['angular-components', 'libs', 'found no component folders with a README.md in its source, libs'],
  ])('should fail for a section of the %s builder that finds nothing in %s', async (name, source, message) => {
    fs.mkdirSync(path.join(root, 'libs/cart/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/cart/src/public-api.ts'), 'export const a = 1;\n');

    await expect(daffDocsResolveConfig({
      outDir: 'dist',
      sections: [{ builder: `@daffodil/docs-compiler/${name}`, source, path: '/docs' }],
    }, path.join(root, 'apps/site/docs.config.ts'))).rejects.toThrowError(`The section /docs ${message}`);
  });

  it('should write the routes to docs/renderableRoutes.txt by default', async () => {
    const config = await daffDocsResolveConfig({ outDir: 'dist', sections: []}, path.join(root, 'apps/site/docs.config.ts'));
    const routes = config.plugins?.find((plugin) => plugin.name === 'routes');

    expect(config.routesFile).toEqual('docs/renderableRoutes.txt');
    expect(routes?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('docs/renderableRoutes.txt');
  });

  it('should write the routes to the routesFile of the config', async () => {
    const config = await daffDocsResolveConfig({ outDir: 'dist', routesFile: 'routes.txt', sections: []}, path.join(root, 'apps/site/docs.config.ts'));
    const routes = config.plugins?.find((plugin) => plugin.name === 'routes');

    expect(config.routesFile).toEqual('routes.txt');
    expect(routes?.emit?.({ records: []}, { config, root, outDir: root, warn: () => {} })[0].path).toEqual('routes.txt');
  });
});

describe('daffDocsResolveBuilder', () => {
  let folder: string;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resolve-builder-'));
  });

  afterEach(() => {
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it('should resolve a built-in builder by name', async () => {
    const builder = await daffDocsResolveBuilder('@daffodil/docs-compiler/markdown', path.join(folder, 'docs.config.ts'));

    expect(builder.name).toEqual('markdown');
  });

  it('should resolve the angular-components builder by its name', async () => {
    const builder = await daffDocsResolveBuilder('@daffodil/docs-compiler/angular-components', path.join(folder, 'docs.config.ts'));

    expect(builder.name).toEqual('angular-components');
  });

  it('should resolve a relative path from the folder of the config file', async () => {
    fs.mkdirSync(path.join(folder, 'local'));
    fs.writeFileSync(path.join(folder, 'local/index.js'), 'module.exports = { default: { name: \'local\', setup: () => ({}) } };');

    const builder = await daffDocsResolveBuilder('./local', path.join(folder, 'docs.config.ts'));

    expect(builder.name).toEqual('local');
  });

  it('should fail for a module without a builder', async () => {
    fs.writeFileSync(path.join(folder, 'empty.js'), 'module.exports = {};');

    await expect(daffDocsResolveBuilder('./empty', path.join(folder, 'docs.config.ts'))).rejects.toThrow('has no default export');
  });
});

describe('daffDocsFindRoot', () => {
  it('should return the folder itself when no folder above it is a workspace', () => {
    expect(daffDocsFindRoot('/')).toEqual('/');
  });
});
