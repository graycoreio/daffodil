import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as ts from 'typescript';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import type {
  ApiPipelineConfig,
  ComponentLibrary,
} from './config';
import {
  type ApiDocsResult,
  listEntryPoints,
  runApiPipelines,
} from './run';
import { ANGULAR_COMPONENTS_ENTRY_POINTS } from '../../../builders/angular-components/builder';

/**
 * What the build takes from a result, to compare the results of two runs.
 */
const output = ({ groups, links, embedded }: ApiDocsResult) => ({
  files: groups.flatMap((group) => group.files.map(({ path: file, content }) => [file, content])),
  symbols: Array.from(links.symbols),
  canonical: Array.from(links.canonical),
  routes: links.routes,
  unresolvedLinks: Array.from(links.unresolvedLinks),
  unresolvedSymbols: Array.from(links.unresolvedSymbols),
  embedded: Array.from(embedded),
});

describe('runApiPipelines', () => {
  let root: string;
  let configs: Array<ApiPipelineConfig>;
  let libraries: Array<ComponentLibrary>;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-api-'));
    fs.mkdirSync(path.join(root, 'libs/cart/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/button/src'), { recursive: true });
    configs = [
      {
        name: 'design',
        basePath: `${root}/libs/design`,
        libsPath: `${root}/libs`,
        scope: '@daffodil',
        include: ['*/src/index.ts'],
        apiPath: '/docs/design/api',
        removeDuplicates: true,
        packageName: (id) => `@daffodil/design/${id}`,
        breadcrumbs: () => [],
        pages: false,
      },
      {
        name: 'packages',
        basePath: `${root}/libs`,
        libsPath: `${root}/libs`,
        scope: '@daffodil',
        include: ['cart/**/src/index.ts'],
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [{ label: 'API', path: '/docs/api' }],
        pages: true,
      },
    ];
    libraries = [{ folder: `${root}/libs/design`, path: '/docs/design', groups: [{ path: 'components', source: '*' }]}];
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should only run the pipelines again whose sources changed', () => {
    const cart = path.join(root, 'libs/cart/src/index.ts');
    const button = path.join(root, 'libs/design/button/src/index.ts');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(cart, '/**\n * A cart.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    fs.writeFileSync(button, '/**\n * A button for a `DaffCart`.\n */\nexport interface DaffButton {\n  size: string;\n}\n');

    const first = runApiPipelines(ts, configs, libraries, root);
    const unchanged = runApiPipelines(ts, configs, libraries, root, first.groups);
    fs.writeFileSync(button, '/**\n * A round button for a `DaffCart`.\n */\nexport interface DaffButton {\n  size: string;\n}\n');
    const buttonEdited = runApiPipelines(ts, configs, libraries, root, unchanged.groups);
    fs.writeFileSync(cart, '/**\n * A trolley.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    const cartEdited = runApiPipelines(ts, configs, libraries, root, buttonEdited.groups);

    expect(first.groups.map((group) => Array.from(group.programs.keys()))).toEqual([['packages'], ['design']]);
    expect(unchanged.groups[0]).toBe(first.groups[0]);
    expect(unchanged.groups[1]).toBe(first.groups[1]);
    expect(output(unchanged)).toEqual(output(first));
    expect(buttonEdited.groups[0]).toBe(first.groups[0]);
    expect(buttonEdited.groups[1]).not.toBe(first.groups[1]);
    expect(buttonEdited.embedded.get('/docs/design:button')?.[0].description).toContain('A round button');
    expect(cartEdited.groups[0]).not.toBe(first.groups[0]);
    expect(cartEdited.groups[1]).toBe(buttonEdited.groups[1]);
    expect(output(cartEdited)).toEqual(output(runApiPipelines(ts, configs, libraries, root)));
  });

  it('should describe the page of a symbol by the first paragraph of its JSDoc, and not the docs that a component page embeds', () => {
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(path.join(root, 'libs/cart/package.json'), JSON.stringify({ name: '@daffodil/cart', description: `Cart state and drivers. ${'Part of the Daffodil ecommerce framework. '.repeat(4).trim()}` }));
    fs.writeFileSync(path.join(root, 'libs/cart/src/index.ts'), '/**\n * A cart with `items`.\n *\n * More about carts.\n */\nexport interface DaffCart {\n  id: string;\n}\n\nexport interface DaffCoupon {\n  code: string;\n}\n');
    fs.writeFileSync(path.join(root, 'libs/design/button/src/index.ts'), '/**\n * A button.\n */\nexport interface DaffButton {\n  size: string;\n}\n');

    const result = runApiPipelines(ts, configs, libraries, root);
    const files = new Map(result.groups.flatMap((group) => group.files.map(({ path: file, content }) => [file, JSON.parse(content)])));

    expect(files.get('docs/api/cart/d_affc_art.json').meta).toEqual({ description: 'A cart with items.' });
    expect(files.get('docs/api/cart/d_affc_oupon.json')).not.toHaveProperty('meta');
    expect(files.get('docs/api/cart.json').meta).toEqual({ description: 'Cart state and drivers. Part of the Daffodil ecommerce framework. Part of the Daffodil ecommerce framework. Part of the Daffodil ecommerce framework.' });
    expect(result.embedded.get('/docs/design:button')?.[0]).not.toHaveProperty('meta');
  });

  it('should generate the docs of a clean run after a base class of another pipeline changes', () => {
    const base = path.join(root, 'libs/cart/src/base.ts');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(path.join(root, 'libs/cart/src/index.ts'), 'export * from \'./base\';\n');
    fs.writeFileSync(base, '/**\n * A base.\n */\nexport class DaffBase {\n  /**\n   * The id.\n   */\n  id: string;\n}\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/button/src/index.ts'),
      'import { DaffBase } from \'@daffodil/cart\';\n\n/**\n * A button.\n */\nexport class DaffButton extends DaffBase {\n  size: string;\n}\n',
    );

    const first = runApiPipelines(ts, configs, libraries, root);
    fs.writeFileSync(base, '/**\n * A base.\n */\nexport class DaffBase {\n  /**\n   * The key.\n   */\n  id: number;\n  label: string;\n}\n');
    const second = runApiPipelines(ts, configs, libraries, root, first.groups);

    expect(output(second)).toEqual(output(runApiPipelines(ts, configs, libraries, root)));
    const props = (<any>second.embedded.get('/docs/design:button')?.[0]).props;
    expect(props.map(({ name, type }: { name: string; type: string }) => [name, type])).toEqual([['size', 'string'], ['id', 'number'], ['label', 'string']]);
  });

  it('should generate the docs of a clean run after a symbol that other docs link to is renamed', () => {
    const cart = path.join(root, 'libs/cart/src/index.ts');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(cart, '/**\n * A cart.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/button/src/index.ts'),
      '/**\n * A button for a `DaffCart` or a `DaffTrolley`.\n */\nexport interface DaffButton {\n  size: string;\n}\n',
    );

    const first = runApiPipelines(ts, configs, libraries, root);
    fs.writeFileSync(cart, '/**\n * A cart.\n */\nexport interface DaffTrolley {\n  id: string;\n}\n');
    const second = runApiPipelines(ts, configs, libraries, root, first.groups);

    expect(output(second)).toEqual(output(runApiPipelines(ts, configs, libraries, root)));
    expect(first.embedded.get('/docs/design:button')?.[0].description).toContain('href="/docs/api/cart/DaffCart"');
    expect(second.embedded.get('/docs/design:button')?.[0].description).not.toContain('href="/docs/api/cart/DaffCart"');
    expect(second.embedded.get('/docs/design:button')?.[0].description).toContain('href="/docs/api/cart/DaffTrolley"');
  });

  it('should generate the docs of a clean run after an export is added and removed', () => {
    const index = path.join(root, 'libs/cart/src/index.ts');
    const coupon = path.join(root, 'libs/cart/src/coupon.ts');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(index, 'export * from \'./cart\';\n');
    fs.writeFileSync(path.join(root, 'libs/cart/src/cart.ts'), '/**\n * A cart.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/button/src/index.ts'),
      '/**\n * A button for a `DaffCoupon`.\n */\nexport interface DaffButton {\n  size: string;\n}\n',
    );

    const first = runApiPipelines(ts, configs, libraries, root);
    fs.writeFileSync(index, 'export * from \'./cart\';\nexport * from \'./coupon\';\n');
    fs.writeFileSync(coupon, '/**\n * A coupon.\n */\nexport interface DaffCoupon {\n  code: string;\n}\n');
    const added = runApiPipelines(ts, configs, libraries, root, first.groups);
    const addedClean = runApiPipelines(ts, configs, libraries, root);
    fs.writeFileSync(index, 'export * from \'./cart\';\n');
    fs.rmSync(coupon);
    const removed = runApiPipelines(ts, configs, libraries, root, added.groups);

    expect(output(added)).toEqual(output(addedClean));
    expect(added.links.routes).toContain('/docs/api/cart/DaffCoupon');
    expect(added.embedded.get('/docs/design:button')?.[0].description).toContain('href="/docs/api/cart/DaffCoupon"');
    expect(output(removed)).toEqual(output(first));
  });

  it('should generate the docs of a clean run after an entry point is added', () => {
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n');
    fs.writeFileSync(path.join(root, 'libs/cart/src/index.ts'), '/**\n * A cart.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/button/src/index.ts'),
      '/**\n * A button.\n */\nexport interface DaffButton {\n  size: string;\n}\n',
    );

    const first = runApiPipelines(ts, configs, libraries, root);
    fs.mkdirSync(path.join(root, 'libs/cart/state/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/cart/state/src/index.ts'), '/**\n * A state.\n */\nexport interface DaffCartState {\n  id: string;\n}\n');
    const second = runApiPipelines(ts, configs, libraries, root, first.groups);

    expect(output(second)).toEqual(output(runApiPipelines(ts, configs, libraries, root)));
    expect(second.links.routes).toContain('/docs/api/cart/state/DaffCartState');
  });

  it('should show the docs of the entry points nested at any depth in a component folder on the page of the component', () => {
    configs[0].include = [...ANGULAR_COMPONENTS_ENTRY_POINTS];
    fs.mkdirSync(path.join(root, 'libs/design/article/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/article/mermaid/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/article/mermaid/theme/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/article/node_modules/mermaid/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/design/article/README.md'), '# Article\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/article/src/index.ts'),
      '/**\n * An article.\n */\nexport interface DaffArticle {\n  title: string;\n}\n',
    );
    fs.writeFileSync(
      path.join(root, 'libs/design/article/mermaid/src/index.ts'),
      '/**\n * Renders diagrams.\n */\nexport function withMermaid(): string {\n  return \'mermaid\';\n}\n',
    );
    fs.writeFileSync(
      path.join(root, 'libs/design/article/mermaid/theme/src/index.ts'),
      '/**\n * Themes diagrams.\n */\nexport function withMermaidTheme(): string {\n  return \'theme\';\n}\n',
    );
    fs.writeFileSync(
      path.join(root, 'libs/design/article/node_modules/mermaid/src/index.ts'),
      '/**\n * A dependency.\n */\nexport function render(): string {\n  return \'svg\';\n}\n',
    );

    const result = runApiPipelines(ts, configs, libraries, root);

    expect(result.embedded.get('/docs/design:article')?.map((doc) => doc.name).sort()).toEqual(['DaffArticle', 'withMermaid', 'withMermaidTheme']);
  });

  it('should generate the docs of a clean run after a component README appears and goes away', () => {
    const readme = path.join(root, 'libs/design/button/README.md');
    fs.writeFileSync(path.join(root, 'libs/cart/src/index.ts'), '/**\n * A cart.\n */\nexport interface DaffCart {\n  id: string;\n}\n');
    fs.writeFileSync(
      path.join(root, 'libs/design/button/src/index.ts'),
      '/**\n * A button.\n */\nexport interface DaffButton {\n  size: string;\n}\n',
    );

    const first = runApiPipelines(ts, configs, libraries, root);
    fs.writeFileSync(readme, '# Button\n');
    const added = runApiPipelines(ts, configs, libraries, root, first.groups);
    const addedClean = runApiPipelines(ts, configs, libraries, root);
    fs.rmSync(readme);
    const removed = runApiPipelines(ts, configs, libraries, root, added.groups);

    expect(first.links.canonical.size).toBe(0);
    expect(added.groups[0]).toBe(first.groups[0]);
    expect(Array.from(added.links.canonical)).toEqual([['DaffButton', '/docs/design/components/button?tab=api-tab#daffbutton']]);
    expect(output(added)).toEqual(output(addedClean));
    expect(output(removed)).toEqual(output(first));
  });
});

describe('listEntryPoints', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-entry-points-'));
    fs.mkdirSync(path.join(root, 'driver/shopify/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'driver/shopify/types/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'driver/shopify/src/index.ts'), '');
    fs.writeFileSync(path.join(root, 'driver/shopify/types/src/index.ts'), '');
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const config = (exclude?: Array<string>): ApiPipelineConfig => ({
    name: 'packages',
    basePath: root,
    libsPath: root,
    scope: '@daffodil',
    include: ['driver/**/src/index.ts'],
    exclude,
    apiPath: '/docs/api',
    removeDuplicates: false,
    packageName: (id) => `@daffodil/${id}`,
    breadcrumbs: () => [],
    pages: true,
  });

  it('lists every entry point that include matches', () => {
    expect(listEntryPoints(config())).toEqual([
      'driver/shopify/src/index.ts',
      'driver/shopify/types/src/index.ts',
    ]);
  });

  it('leaves out the entry points that exclude matches', () => {
    expect(listEntryPoints(config(['**/types/src/index.ts']))).toEqual([
      'driver/shopify/src/index.ts',
    ]);
  });
});
