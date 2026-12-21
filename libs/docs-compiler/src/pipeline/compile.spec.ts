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

import { daffDocsCreateCompiler } from './compile';
import { daffDocsImageBases } from '../plugins/image-bases';

describe('daffDocsCreateCompiler', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-compile-'));
    fs.mkdirSync(path.join(root, 'docs/guides'), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should write a JSON file for each markdown file', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nText.\n');

    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8'))).toEqual({
      id: '/guides/drivers',
      type: 'article',
      title: 'Drivers',
      path: '/guides/drivers',
      sourcePath: '/docs/guides/drivers.md',
      breadcrumbs: [],
      tableOfContents: [{ content: 'Drivers', slug: 'drivers', lvl: 1 }],
      contents: '<h1 id="drivers">Drivers</h1><p>Text.</p>\n',
      meta: { description: 'Text.' },
    });
  });

  it('should write the fields of a collection next to the fields of the page, which they cannot replace', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{
        name: 'guides',
        base: 'docs/guides',
        include: ['**/*.md'],
        fields: (record) => ({ kind: 'GUIDE', title: 'Not the title', section: record.collection }),
      }],
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8'))).toEqual({
      kind: 'GUIDE',
      section: 'guides',
      id: '/guides/drivers',
      type: 'article',
      title: 'Drivers',
      path: '/guides/drivers',
      sourcePath: '/docs/guides/drivers.md',
      breadcrumbs: [],
      tableOfContents: [{ content: 'Drivers', slug: 'drivers', lvl: 1 }],
      contents: '<h1 id="drivers">Drivers</h1>',
    });
  });

  it('should fail to write a record that has an output path but no path', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

    await expect(daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{
        name: 'guides',
        base: 'docs/guides',
        include: ['**/*.md'],
        transform: ({ path: _path, ...record }) => record,
      }],
    }).build()).rejects.toThrowError('/docs/guides/drivers.md');
  });

  it('should resolve links between docs, across collections', async () => {
    fs.mkdirSync(path.join(root, 'libs/cart'), { recursive: true });
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nSee [cart](/libs/cart/README.md#usage).\n');
    fs.writeFileSync(path.join(root, 'libs/cart/README.md'), '# Cart\n');

    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [
        { name: 'guides', base: 'docs/guides', include: ['**/*.md']},
        { name: 'packages', base: 'libs', include: ['*/README.md']},
      ],
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8')).contents)
      .toContain('<a href="/packages/cart#usage">cart</a>');
  });

  describe('when a link does not resolve to a doc', () => {
    beforeEach(() => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nSee [cart](/libs/cart/README.md).\n');
    });

    it('should fail the build by default', async () => {
      await expect(daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      }).build()).rejects.toThrowError('/docs/guides/drivers.md: /libs/cart/README.md');
    });

    it('should warn if the config says so', async () => {
      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        deadLinks: 'warn',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      }).build();

      expect(result.warnings).toEqual(['Links that don\'t resolve to a doc:\n  /docs/guides/drivers.md: /libs/cart/README.md']);
    });

    it('should keep the link as it is written', async () => {
      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        deadLinks: 'warn',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      }).build();

      expect(result.graph.records[0].contents).toContain('<a href="/libs/cart/README.md">cart</a>');
    });

    it('should list a link once for a file that has it more than once', async () => {
      fs.writeFileSync(
        path.join(root, 'docs/guides/drivers.md'),
        '# Drivers\n\nSee [cart](/libs/cart/README.md), [the cart](/libs/cart/README.md#usage) and [order](/libs/order/README.md).\n',
      );

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        deadLinks: 'warn',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      }).build();

      expect(result.warnings).toEqual([
        'Links that don\'t resolve to a doc:\n  /docs/guides/drivers.md: /libs/cart/README.md\n  /docs/guides/drivers.md: /libs/order/README.md',
      ]);
    });

    it('should list the dead links that a link hook reports', async () => {
      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        deadLinks: 'warn',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{
          name: 'api',
          link: (graph, context) => {
            context.deadLink('/libs/cart/src/facade.ts', '/libs/cart/guides/state.md');
            return graph;
          },
        }],
      }).build();

      expect(result.warnings).toEqual([
        'Links that don\'t resolve to a doc:\n  /docs/guides/drivers.md: /libs/cart/README.md\n  /libs/cart/src/facade.ts: /libs/cart/guides/state.md',
      ]);
    });

    it('should use a link that a plugin resolves', async () => {
      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{
          name: 'packages',
          resolve: { link: (href) => href === '/libs/cart/README.md' ? '/packages/cart' : undefined },
        }],
      }).build();

      expect(result.graph.records[0].contents).toContain('<a href="/packages/cart">cart</a>');
    });
  });

  it('should give a resolver the source file of the record that has the link', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nSee [the docs](/docs/apps#data).\n');

    const result = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      plugins: [{
        name: 'by-source',
        resolve: { link: (href, _from, source) => source === '/docs/guides/drivers.md' ? `https://example.com${href}` : undefined },
      }],
    }).build();

    expect(result.graph.records[0].contents).toContain('<a href="https://example.com/docs/apps#data">the docs</a>');
  });

  it('should fail if two records are written to the same file', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

    await expect(daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [
        { name: 'guides', base: 'docs/guides', include: ['**/*.md'], transform: (record) => ({ ...record, aliases: []}) },
        { name: 'guides', base: 'docs/guides', include: ['**/*.md'], transform: (record) => ({ ...record, aliases: []}) },
      ],
    }).build()).rejects.toThrowError('are both written to guides/drivers.json');
  });

  it('should write a page whose path has capital letters to the file that a site fetches it from', async () => {
    fs.mkdirSync(path.join(root, 'docs/guides/cart'), { recursive: true });
    fs.writeFileSync(path.join(root, 'docs/guides/cart/README.md'), '# Cart\n');

    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{
        name: 'guides',
        base: 'docs/guides',
        include: ['**/*.md'],
        transform: (record) => ({ ...record, path: '/guides/cart/README', outputPath: 'guides/cart/r_e_a_d_m_e_.json' }),
      }],
    }).build();

    expect(fs.existsSync(path.join(root, 'dist/guides/cart/r_e_a_d_m_e_.json'))).toBe(true);
  });

  it('should fail if a page is written to another file than the one a site fetches it from', async () => {
    fs.mkdirSync(path.join(root, 'docs/guides/cart'), { recursive: true });
    fs.writeFileSync(path.join(root, 'docs/guides/cart/README.md'), '# Cart\n');

    await expect(daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{
        name: 'guides',
        base: 'docs/guides',
        include: ['**/*.md'],
        transform: (record) => ({ ...record, path: '/guides/cart/README', outputPath: 'guides/cart/README.json' }),
      }],
    }).build()).rejects.toThrowError('/docs/guides/cart/README.md is written to guides/cart/README.json, but its page /guides/cart/README is read from guides/cart/r_e_a_d_m_e_.json');
  });

  describe('building again', () => {
    it('should not read, render, or write anything if nothing changed', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      });

      const first = await compiler.build();
      const second = await compiler.build();

      expect(first.written).toEqual(['guides/drivers.json', 'guides/state.json']);
      expect(first.stats.extracted).toEqual(2);
      expect(first.stats.rendered).toEqual(2);
      expect(second.written).toEqual([]);
      expect(second.stats.extracted).toEqual(0);
      expect(second.stats.rendered).toEqual(0);
    });

    it('should only handle the file that changed', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      });
      await compiler.build();

      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n\nMore text.\n');
      const result = await compiler.build();

      expect(result.written).toEqual(['guides/state.json']);
      expect(result.stats.extracted).toEqual(1);
      expect(result.stats.rendered).toEqual(1);
    });

    it('should render every doc again when a doc is added, since links may resolve differently', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      });
      await compiler.build();

      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      const result = await compiler.build();

      expect(result.written).toEqual(['guides/state.json']);
      expect(result.stats.rendered).toEqual(2);
    });

    it('should remove the output of a file that was deleted', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      });
      await compiler.build();

      fs.rmSync(path.join(root, 'docs/guides/state.md'));
      const result = await compiler.build();

      expect(result.removed).toEqual(['guides/state.json']);
      expect(fs.existsSync(path.join(root, 'dist/guides/state.json'))).toBe(false);
    });

    it('should render every doc in every build if a resolver has no key', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{ name: 'symbols', resolve: { symbol: () => undefined }}],
      });
      await compiler.build();

      const result = await compiler.build();

      expect(result.stats.rendered).toEqual(1);
    });

    it('should render again when the key of a resolver changes', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\n`DaffCart`\n');
      let symbols: Record<string, string> = {};
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{
          name: 'symbols',
          resolve: { symbol: (name) => symbols[name], key: () => JSON.stringify(symbols) },
        }],
      });
      await compiler.build();
      const unchanged = await compiler.build();

      symbols = { DaffCart: '/api/DaffCart' };
      const changed = await compiler.build();

      expect(unchanged.stats.rendered).toEqual(0);
      expect(changed.written).toEqual(['guides/drivers.json']);
      expect(changed.graph.records[0].contents).toContain('<a href="/api/DaffCart">DaffCart</a>');
    });
  });

  describe('plugins', () => {
    it('should run transforms in order, after the transform of the collection', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{
          name: 'guides',
          base: 'docs/guides',
          include: ['**/*.md'],
          transform: (record) => ({ ...record, title: `${record.title} collection` }),
        }],
        plugins: [
          { name: 'first', transform: (record) => ({ ...record, title: `${record.title} first` }) },
          { name: 'second', transform: (record) => ({ ...record, title: `${record.title} second` }) },
        ],
      }).build();

      expect(result.graph.records[0].title).toEqual('Drivers collection first second');
    });

    it('should drop a record when a transform returns null', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{ name: 'drop', transform: () => null }],
      }).build();

      expect(result.graph.records).toEqual([]);
      expect(result.written).toEqual([]);
    });

    it('should use the extractors of a plugin', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/order.json'), '["drivers"]');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.json']}],
        plugins: [{
          name: 'order',
          extractors: [{
            name: 'order',
            test: (file) => file.endsWith('order.json'),
            extract: (file) => [{ collection: file.collection, type: 'order', id: 'order', title: 'Order', order: JSON.parse(file.content) }],
          }],
        }],
      }).build();

      expect(result.graph.records).toEqual([{ collection: 'guides', type: 'order', id: 'order', title: 'Order', order: ['drivers']}]);
    });

    it('should fail for a file that no extractor handles', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/order.json'), '["drivers"]');

      await expect(daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.json']}],
      }).build()).rejects.toThrowError('No extractor for /docs/guides/order.json in collection guides');
    });

    it('should treat a derived record like any other record', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [
          {
            name: 'summary',
            derive: (records) => [{
              collection: 'guides',
              type: 'article',
              id: 'summary',
              title: 'Summary',
              path: '/guides/summary',
              outputPath: 'guides/summary.json',
              markdown: `# Summary\n\n${records.map((record) => `- [${record.title}](${record.sourcePath})`).join('\n')}\n`,
            }],
          },
          {
            name: 'downstream',
            transform: (record) => ({ ...record, transformed: true }),
            derive: (records) => [{ collection: 'guides', type: 'count', id: 'count', title: `${records.length} records` }],
            link: (graph) => ({ records: graph.records.map((record) => ({ ...record, linked: true })) }),
          },
        ],
      }).build();

      const summary = result.graph.records.find((record) => record.id === 'summary');
      expect(summary?.contents).toContain('<a href="/guides/drivers">Drivers</a>');
      expect(summary?.transformed).toBe(true);
      expect(summary?.linked).toBe(true);
      expect(result.graph.records.find((record) => record.id === 'count')?.title).toEqual('2 records');
      expect(fs.existsSync(path.join(root, 'dist/guides/summary.json'))).toBe(true);
    });

    it('should let a link hook render markdown', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{
          name: 'summary',
          link: (graph, context) => ({
            records: graph.records.map((record) => ({
              ...record,
              summary: context.renderMarkdown('See [state](/docs/guides/state.md).', record),
            })),
          }),
        }],
      }).build();

      expect(result.graph.records[0].summary).toEqual('<p>See <a href="/guides/state">state</a>.</p>\n');
    });

    it('should let a link hook resolve a link the way the markdown links are', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [
          {
            name: 'packages',
            resolve: { link: (href) => href === '/libs/cart/README.md' ? '/packages/cart' : undefined },
          },
          {
            name: 'summary',
            link: (graph, context) => ({
              records: graph.records.map((record) => ({
                ...record,
                links: ['/docs/guides/state.md', '/libs/cart/README.md', '/libs/order/README.md'].map((href) => context.resolveLink(href, record)),
              })),
            }),
          },
        ],
      }).build();

      expect(result.graph.records[0].links).toEqual(['/guides/state', '/packages/cart', undefined]);
    });

    it('should write the files that emit hooks return', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [{
          name: 'routes',
          emit: (graph) => [{ path: 'routes.txt', content: graph.records.map((record) => record.path).join('\n') }],
        }],
      }).build();

      expect(result.written).toEqual(['guides/drivers.json', 'routes.txt']);
      expect(fs.readFileSync(path.join(root, 'dist/routes.txt'), 'utf8')).toEqual('/guides/drivers');
    });

    it('should run setup before each build and list the files that plugins watch', async () => {
      let setups = 0;
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [],
        plugins: [{
          name: 'state',
          setup: () => {
            setups++;
          },
          watch: () => ['symbols.json'],
        }],
      });

      await compiler.build();
      const result = await compiler.build();

      expect(setups).toEqual(2);
      expect(result.files).toEqual([path.join(root, 'symbols.json')]);
    });
  });

  it('should use the serializer of a collection', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{
        name: 'guides',
        base: 'docs/guides',
        include: ['**/*.md'],
        serialize: (record) => ({ title: record.title }),
      }],
    }).build();

    expect(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8')).toEqual('{\n  "title": "Drivers"\n}');
  });

  describe('images', () => {
    beforeEach(() => {
      fs.mkdirSync(path.join(root, 'src/assets/docs'), { recursive: true });
      // a lossless WebP that is 708 pixels wide and 562 pixels high
      fs.writeFileSync(path.join(root, 'src/assets/docs/menu.webp'), Buffer.from('524946461a000000574542505650384c0d0000002fc3428c000000000000', 'hex'));
    });

    it('should write the URL and the size of an image in a folder of the image bases', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/deploy.md'), '# Deploy\n\n![The Create menu](/src/assets/docs/menu.webp)\n');

      const result = await daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }])],
      }).build();

      expect(result.graph.records[0].contents)
        .toContain('<img src="/assets/docs/menu.webp" alt="The Create menu" width="708" height="562" class="daff-article-image" loading="lazy" decoding="async">');
    });

    it('should fail for an image that is missing from its folder', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/deploy.md'), '# Deploy\n\n![The Create menu](/src/assets/docs/gone.webp)\n');

      await expect(daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }])],
      }).build()).rejects.toThrowError('/docs/guides/deploy.md: /src/assets/docs/gone.webp');
    });

    it('should render a doc again when its image changes', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/deploy.md'), '# Deploy\n\n![The Create menu](/src/assets/docs/menu.webp)\n');
      const compiler = daffDocsCreateCompiler({
        root,
        outDir: 'dist',
        collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
        plugins: [daffDocsImageBases([{ folder: 'src/assets/docs', url: '/assets/docs' }])],
      });
      await compiler.build();

      // a lossless WebP that is 300 pixels wide and 144 pixels high
      fs.writeFileSync(path.join(root, 'src/assets/docs/menu.webp'), Buffer.from('524946461b000000574542505650384c0e0000002f2bc12300000000000000', 'hex'));
      const result = await compiler.build();

      expect(result.graph.records[0].contents).toContain('width="300" height="144"');
    });
  });
});
