import * as ts from 'typescript';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ApiLinkState } from './links';
import { createApiPipeline } from './pipeline';
import { daffDocsAngularApiRoles } from '../roles/public_api';
import { createTsProgram } from '../ts/program';

describe('createApiPipeline', () => {
  it('should write the pages, search index entries and package docs of a package', () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': 'export * from \'./cart\';\n',
      '/repo/libs/cart/src/cart.ts': [
        '/**',
        ' * A cart. See {@link DaffCartItem}.',
        ' */',
        'export interface DaffCart {',
        '  id: string;',
        '  total(): number;',
        '}',
        '',
        '/**',
        ' * An item in a `DaffCart`.',
        ' *',
        ' * @docs-private',
        ' */',
        'export interface DaffCartItemInternal {',
        '  qty: number;',
        '}',
        '',
        '/**',
        ' * An item.',
        ' */',
        'export interface DaffCartItem {',
        '  qty: number;',
        '}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const links = new ApiLinkState();
    const pipeline = createApiPipeline({
      config: {
        name: 'main',
        basePath: '/repo/libs',
        libsPath: '/repo/libs',
        include: ['cart/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [{ label: 'Docs', path: '/docs' }, { label: 'API', path: '/docs/api' }],
        pages: true,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['cart/src/index.ts'],
      links,
      readPackageJson: Object.assign(() => ({ description: 'The cart.' }), { files: () => ['/repo/libs/cart/package.json']}),
      componentPage: () => undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    expect(files.map((file) => file.path)).toEqual([
      'docs/api/cart.json',
      'docs/search-index/api/cart/d_affc_art.json',
      'docs/api/cart/d_affc_art.json',
      'docs/search-index/api/cart/d_affc_arti_tem.json',
      'docs/api/cart/d_affc_arti_tem.json',
      'docs/api/index.json',
    ]);
    expect(JSON.parse(files[1].content)).toEqual({
      id: '/docs/api/cart/DaffCart',
      title: 'DaffCart',
      name: 'DaffCart',
      docType: 'interface',
      description: '<p>A cart. See <a href="/docs/api/cart/DaffCartItem"><code>DaffCartItem</code></a>.</p>\n',
      package: '@daffodil/cart',
      role: 'interface',
      slug: 'daffcart',
    });
    const page = JSON.parse(files[2].content);
    expect(page.type).toEqual('api');
    expect(page).not.toHaveProperty('contents');
    expect(page.path).toEqual('/docs/api/cart/DaffCart');
    expect(page.id).toEqual('/docs/api/cart/DaffCart');
    expect(page.symbolId).toEqual('cart/src/DaffCart');
    expect(page.title).toEqual('DaffCart');
    expect(JSON.parse(files[0].content).id).toEqual('/docs/api/cart');
    expect(page.breadcrumbs.map((crumb: { label: string }) => crumb.label)).toEqual(['Docs', 'API', '@daffodil/cart', 'DaffCart']);
    expect(page.props.map((prop: { name: string; type: string }) => [prop.name, prop.type])).toEqual([['id', 'string']]);
    expect(page.props[0].aliases).toEqual(['id', 'DaffCart.id', 'cart/src/DaffCart.id']);
    expect(page.methods.map((method: { name: string }) => method.name)).toEqual(['total']);
    expect(page.methods[0].aliases).toEqual(['total_0()', 'DaffCart.total_0()', 'cart/src/DaffCart.total_0()']);
    expect(Object.keys(page.methods[0])).not.toContain('id');
    expect(Object.keys(page.methods[0])).not.toContain('path');
    expect(Object.keys(page.methods[0])).not.toContain('docType');
    expect(Object.keys(page.methods[0])).not.toContain('sourcePath');
    expect(JSON.parse(files[0].content).description).toEqual('The cart.');
    expect(JSON.parse(files[0].content).sourcePath).toEqual('/libs/cart/src/index.ts');
    expect(files[2].content.endsWith('\n}')).toBe(true);

    expect(links.routes).toEqual(['/docs/api/cart', '/docs/api/cart/DaffCart', '/docs/api/cart/DaffCartItem']);
    expect(Array.from(links.symbols)).toEqual([
      ['@daffodil/cart', '/docs/api/cart'],
      ['DaffCart', '/docs/api/cart/DaffCart'],
      ['DaffCartItem', '/docs/api/cart/DaffCartItem'],
    ]);
    expect(Array.from(links.packages.get('cart') ?? []).map((doc) => doc.path)).toEqual([
      '/docs/api/cart/DaffCart',
      '/docs/api/cart/DaffCartItem',
    ]);
  });

  it('should embed the docs of a pipeline whose docs are not pages and link them to their component page', () => {
    const sources: Record<string, string> = {
      '/repo/libs/design/button/src/index.ts': 'export * from \'./button\';\n',
      '/repo/libs/design/button/src/button.ts': [
        '/**',
        ' * A button. Use a {@link DaffButtonSize#small} one with {@link DaffTheme}.',
        ' */',
        'export interface DaffButton {',
        '  size: DaffButtonSize;',
        '}',
        '',
        '/**',
        ' * The sizes of a button.',
        ' */',
        'export interface DaffButtonSize {',
        '  small: string;',
        '}',
        '',
      ].join('\n'),
      '/repo/libs/design/theming/src/index.ts': [
        '/**',
        ' * A theme.',
        ' */',
        'export interface DaffTheme {',
        '  name: string;',
        '}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['button/src/index.ts', 'theming/src/index.ts'],
      basePath: '/repo/libs/design',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const links = new ApiLinkState();
    const pipeline = createApiPipeline({
      config: {
        name: 'design',
        basePath: '/repo/libs/design',
        libsPath: '/repo/libs',
        include: ['button/src/index.ts', 'theming/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/design/api',
        removeDuplicates: true,
        packageName: (id) => `@daffodil/design/${id}`,
        breadcrumbs: () => [],
        pages: false,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['button/src/index.ts', 'theming/src/index.ts'],
      links,
      readPackageJson: Object.assign(() => undefined, { files: () => []}),
      componentPage: (file) => file.startsWith('/repo/libs/design/button/')
        ? { key: '/docs/design:button', path: '/docs/design/components/button' }
        : undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    expect(files).toEqual([]);
    expect(links.routes).toEqual([]);
    expect(Array.from(links.symbols)).toEqual([]);
    expect(Array.from(links.canonical)).toEqual([
      ['DaffButton', '/docs/design/components/button?tab=api-tab#daffbutton'],
      ['DaffButtonSize', '/docs/design/components/button?tab=api-tab#daffbuttonsize'],
    ]);
    const button = links.packages.get('/docs/design:button') ?? [];
    expect(button.map((doc) => doc.name)).toEqual(['DaffButton', 'DaffButtonSize']);
    expect(Array.from(links.packages.keys())).toEqual(['/docs/design:button']);
    const embedded = button[0].embedded;
    expect(embedded.description).toEqual([
      '<p>A button. Use a <a href="/docs/design/components/button?tab=api-tab#daffbuttonsize"><code>DaffButtonSize</code></a>',
      ' one with <code>DaffTheme</code>.</p>\n',
    ].join(''));
    expect(embedded.symbolId).toEqual('button/src/DaffButton');
    expect(embedded.slug).toEqual('daffbutton');
    ['id', 'type', 'path', 'title', 'breadcrumbs', 'tableOfContents'].forEach((field) => {
      expect(embedded).not.toHaveProperty(field);
    });
  });

  it('should read the descriptions and tags of the comments, which the program does not parse', () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': [
        '/**',
        ' * Adds an item.',
        ' *',
        ' * @param qty How many to add.',
        ' *',
        ' * @deprecated use `DaffCart` instead',
        ' *',
        ' * @example Add two',
        ' * ```ts',
        ' * add(2);',
        ' * ```',
        ' */',
        'export function add(qty: number): void {}',
        '',
        '/**',
        ' * A cart.',
        ' */',
        'export interface DaffCart {',
        '  /**',
        '   * The identifier.',
        '   *',
        '   * @deprecated use the key',
        '   */',
        '  id: string;',
        '  /**',
        '   * Not public.',
        '   *',
        '   * @docs-private',
        '   */',
        '  secret: string;',
        '}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const pipeline = createApiPipeline({
      config: {
        name: 'main',
        basePath: '/repo/libs',
        libsPath: '/repo/libs',
        include: ['cart/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [],
        pages: true,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['cart/src/index.ts'],
      links: new ApiLinkState(),
      readPackageJson: Object.assign(() => undefined, { files: () => []}),
      componentPage: () => undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    expect(ts.getJSDocTags(<ts.Statement>program.getSourceFile('cart/src/index.ts')?.statements[0])).toEqual([]);
    const add = JSON.parse(<string>files.find((file) => file.path === 'docs/api/cart/add.json')?.content);
    expect(add.description).toEqual('<p>Adds an item.</p>\n');
    expect(add.deprecated).toEqual('use `DaffCart` instead');
    expect(add.parameterDocs.map(({ name, description }: { name: string; description: string }) => [name, description])).toEqual([['qty', '<p>How many to add.</p>\n']]);
    expect(add.examples.map(({ caption }: { caption: string }) => caption)).toEqual(['Add two']);
    const cart = JSON.parse(<string>files.find((file) => file.path === 'docs/api/cart/d_affc_art.json')?.content);
    expect(cart.description).toEqual('<p>A cart.</p>\n');
    expect(cart.props.map(({ name, description, deprecated }: { name: string; description: string; deprecated: string }) => [name, description, deprecated]))
      .toEqual([['id', '<p>The identifier.</p>\n', 'use the key']]);
  });

  it('should give each class its own copy of the members it inherits', () => {
    const sources: Record<string, string> = {
      '/repo/libs/core/src/index.ts': [
        '/**',
        ' * Makes carts.',
        ' */',
        'export class DaffCartFactory extends DaffFactory<string> {}',
        '',
        '/**',
        ' * Makes models.',
        ' */',
        'export class DaffFactory<T> {',
        '  /**',
        '   * The last model.',
        '   */',
        '  last: T;',
        '  /**',
        '   * Makes a model.',
        '   *',
        '   * @param qty How many to make.',
        '   */',
        '  create(qty: number): T {',
        '    return null;',
        '  }',
        '}',
        '',
        '/**',
        ' * Makes orders.',
        ' */',
        'export class DaffOrderFactory extends DaffFactory<number> {}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['core/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const pipeline = createApiPipeline({
      config: {
        name: 'main',
        basePath: '/repo/libs',
        libsPath: '/repo/libs',
        include: ['core/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [],
        pages: true,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['core/src/index.ts'],
      links: new ApiLinkState(),
      readPackageJson: Object.assign(() => undefined, { files: () => []}),
      componentPage: () => undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    const members = (file: string) => {
      const page = JSON.parse(<string>files.find((output) => output.path === file)?.content);
      return [...page.props, ...page.methods].map(({ name, type, anchor, inheritedFrom, description, parameterDocs }) =>
        [name, type, anchor, inheritedFrom?.label, description, ...(parameterDocs ?? []).map((param: { description: string }) => param.description)]);
    };
    const last = '<p>The last model.</p>\n';
    const create = ['<p>Makes a model.</p>\n', '<p>How many to make.</p>\n'];
    // the cart factory comes before the class it extends, and the order factory after it
    expect(members('docs/api/core/d_affc_artf_actory.json')).toEqual([
      ['last', 'string', 'DaffFactory.DaffCartFactory.DaffCartFactory.last', 'DaffFactory', last],
      ['create', 'T', 'DaffFactory.DaffCartFactory.DaffCartFactory.create()', 'DaffFactory', ...create],
    ]);
    expect(members('docs/api/core/d_afff_actory.json')).toEqual([
      ['last', 'T', 'DaffFactory.DaffFactory.last', undefined, last],
      ['create', 'T', 'DaffFactory.DaffFactory.create()', undefined, ...create],
    ]);
    expect(members('docs/api/core/d_affo_rderf_actory.json')).toEqual([
      ['last', 'number', 'DaffFactory.DaffOrderFactory.DaffOrderFactory.DaffFactory.last', 'DaffFactory', last],
      ['create', 'T', 'DaffFactory.DaffOrderFactory.DaffOrderFactory.DaffFactory.create()', 'DaffFactory', ...create],
    ]);
  });

  it('should give each directive its own copy of the inputs of its host directives', () => {
    const sources: Record<string, string> = {
      '/repo/libs/design/src/index.ts': [
        'export type DaffSize = \'sm\' | \'md\';',
        '',
        '/**',
        ' * Sets a size.',
        ' */',
        '@Directive({ selector: \'[daffSizable]\' })',
        'export class DaffSizableDirective<T extends DaffSize> {',
        '  /**',
        '   * The size.',
        '   */',
        '  @Input() size: T;',
        '}',
        '',
        '/**',
        ' * Sets the size of a button.',
        ' */',
        '@Directive({ selector: \'[daffButtonSizable]\' })',
        'export class DaffButtonSizableDirective extends DaffSizableDirective<\'sm\'> {}',
        '',
        '/**',
        ' * A button.',
        ' */',
        '@Directive({ selector: \'[daffButton]\', hostDirectives: [{ directive: DaffButtonSizableDirective, inputs: [\'size\'] }] })',
        'export class DaffButtonDirective {}',
        '',
        '/**',
        ' * A beacon.',
        ' */',
        '@Directive({ selector: \'[daffBeacon]\', hostDirectives: [{ directive: DaffSizableDirective, inputs: [\'size\'] }] })',
        'export class DaffBeaconDirective {}',
        '',
        '/**',
        ' * A spinner.',
        ' */',
        '@Directive({ selector: \'[daffSpinner]\', hostDirectives: [{ directive: DaffSizableDirective, inputs: [\'size\'] }] })',
        'export class DaffSpinnerDirective {}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['design/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const pipeline = createApiPipeline({
      config: {
        name: 'main',
        basePath: '/repo/libs',
        libsPath: '/repo/libs',
        include: ['design/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [],
        pages: true,
        roles: daffDocsAngularApiRoles,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['design/src/index.ts'],
      links: new ApiLinkState(),
      readPackageJson: Object.assign(() => undefined, { files: () => []}),
      componentPage: () => undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    const inputs = (file: string) => JSON.parse(<string>files.find((output) => output.path === file)?.content).inputs
      .map(({ name, type, anchor, inheritedFrom, description }: Record<string, any>) => [name, type, anchor, inheritedFrom?.label, description]);
    expect(inputs('docs/api/design/d_affs_izabled_irective.json')).toEqual([
      ['size', 'T', 'DaffSizableDirective.DaffSizableDirective.size', undefined, '<p>The size.</p>\n'],
    ]);
    expect(inputs('docs/api/design/d_affb_uttond_irective.json')).toEqual([
      ['size', '"sm"', 'DaffSizableDirective.DaffButtonSizableDirective.DaffButtonSizableDirective.DaffSizableDirective.size', 'DaffSizableDirective', '<p>The size.</p>\n'],
    ]);
    expect(inputs('docs/api/design/d_affb_eacond_irective.json')).toEqual([
      ['size', '<a href="/docs/api/design/DaffSize">DaffSize</a>', 'DaffSizableDirective.DaffBeaconDirective.DaffSizableDirective.size', 'DaffSizableDirective', '<p>The size.</p>\n'],
    ]);
    expect(inputs('docs/api/design/d_affs_pinnerd_irective.json')).toEqual([
      ['size', '<a href="/docs/api/design/DaffSize">DaffSize</a>', 'DaffSizableDirective.DaffSpinnerDirective.DaffSizableDirective.size', 'DaffSizableDirective', '<p>The size.</p>\n'],
    ]);
  });

  it('should write an inherited description once when a class and the class it extends both inherit it', () => {
    const sources: Record<string, string> = {
      '/repo/libs/core/src/index.ts': [
        '/**',
        ' * A list.',
        ' */',
        'export interface DaffListInterface {',
        '  /**',
        '   * The number of items.',
        '   */',
        '  count: number;',
        '  /**',
        '   * The number of pages.',
        '   */',
        '  pages: number;',
        '}',
        '',
        '/**',
        ' * A list.',
        ' *',
        ' * @inheritdoc',
        ' */',
        'export class DaffList implements DaffListInterface {',
        '  count: number;',
        '  /**',
        '   * Starts at one.',
        '   */',
        '  pages: number;',
        '}',
        '',
        '/**',
        ' * A list of carts.',
        ' *',
        ' * @inheritdoc',
        ' */',
        'export class DaffCartList extends DaffList implements DaffListInterface {}',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['core/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });
    const pipeline = createApiPipeline({
      config: {
        name: 'main',
        basePath: '/repo/libs',
        libsPath: '/repo/libs',
        include: ['core/src/index.ts'],
        scope: '@daffodil',
        apiPath: '/docs/api',
        removeDuplicates: false,
        packageName: (id) => `@daffodil/${id}`,
        breadcrumbs: () => [],
        pages: true,
      },
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: ['core/src/index.ts'],
      links: new ApiLinkState(),
      readPackageJson: Object.assign(() => undefined, { files: () => []}),
      componentPage: () => undefined,
      projectRoot: '/repo',
    });

    pipeline.read();
    pipeline.collect();
    const files = pipeline.finish();

    const descriptions = (file: string) => JSON.parse(<string>files.find((output) => output.path === file)?.content).props
      .map(({ name, description }: { name: string; description: string }) => [name, description]);
    expect(descriptions('docs/api/core/d_affl_ist.json')).toEqual([
      ['count', '<p>The number of items.</p>\n'],
      ['pages', '<p>The number of pages. Starts at one.</p>\n'],
    ]);
    expect(descriptions('docs/api/core/d_affc_artl_ist.json')).toEqual([
      ['count', '<p>The number of items.</p>\n'],
      ['pages', '<p>The number of pages. Starts at one.</p>\n'],
    ]);
  });
});
