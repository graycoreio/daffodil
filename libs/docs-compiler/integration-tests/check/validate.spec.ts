import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  classifyOutputFile,
  isOwnFormatFile,
  type OutputLayout,
  validateApiDoc,
  validateApiNavList,
  validateEmbeddedApiDocs,
  validateNavIndex,
  validateNavList,
  validateOutputFile,
  validatePageDoc,
  validateRoutes,
  validateSearchEntry,
  validateSearchEntryLocation,
} from './validate';

describe('validatePageDoc', () => {
  it('should accept a guide', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [{ label: 'Guides', path: '/docs/guides' }],
      id: '/docs/guides/getting-started',
      title: 'Getting started',
      contents: '<p>Hi</p>',
      tableOfContents: [{ content: 'Install', slug: 'install', lvl: 2 }],
      path: '/docs/guides/getting-started',
      sourcePath: '/docs/guides/getting-started.md',
    })).toEqual([]);
  });

  it('should accept a component doc with its long description and API docs', () => {
    expect(validatePageDoc({
      type: 'component',
      breadcrumbs: [],
      longDescription: '<p>Buttons.</p>',
      api: {
        type: [{
          sourcePath: '/libs/design/button/src/button-size.ts',
          name: 'DaffButtonSize',
          symbolId: 'button/src/button-size/DaffButtonSize',
          docType: 'type-alias',
          description: '<p>The sizes of a button.</p>',
          examples: [],
          package: '@daffodil/design/button',
          role: 'type',
          sourceApiBlock: '<pre></pre>',
          slug: 'daffbuttonsize',
          importExample: '<code></code>',
          props: [],
          methods: [],
        }],
      },
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '',
      tableOfContents: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
    })).toEqual([]);
  });

  it('should accept a page with the examples that its viewers show the source of', () => {
    expect(validatePageDoc({
      type: 'component',
      breadcrumbs: [],
      longDescription: '<p>Buttons.</p>',
      api: {},
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '<example name="basic-button"></example><example name="color-palettes" simple></example>',
      tableOfContents: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      exampleSources: {
        'basic-button': {
          id: 'basic-button',
          name: 'basic-button',
          element: 'basic-button-example',
          files: [{ name: 'basic-button.component.ts', content: 'a', language: 'typescript' }],
        },
      },
    })).toEqual([]);
  });

  it('should report an example that contents shows and the page does not embed', () => {
    expect(validatePageDoc({
      type: 'component',
      breadcrumbs: [],
      longDescription: '<p>Buttons.</p>',
      api: {},
      id: '/docs/design/components/button',
      title: 'Buttons',
      contents: '<example name="basic-button"></example>',
      tableOfContents: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
    })).toEqual(['exampleSources: missing the example "basic-button" that contents shows']);
  });

  it('should accept a guide that shows an example, which it does not embed', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [],
      id: '/docs/guides/buttons',
      title: 'Buttons',
      contents: '<example name="basic-button"></example>',
      tableOfContents: [],
      path: '/docs/guides/buttons',
      sourcePath: '/docs/guides/buttons.md',
    })).toEqual([]);
  });

  it('should report an embedded example under another id, without content, or that no example element shows', () => {
    expect(validatePageDoc({
      type: 'component',
      breadcrumbs: [],
      longDescription: '<p>Buttons.</p>',
      api: {},
      id: '/docs/design/components/button',
      title: 'Buttons',
      contents: '<example name="basic-button"></example>',
      tableOfContents: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      exampleSources: {
        'basic-button': {
          id: 'other-button',
          name: 'basic-button',
          element: 'basic-button-example',
          files: [{ name: 'basic-button.component.ts', language: 'typescript' }],
        },
        'unused-button': {
          id: 'unused-button',
          name: 'unused-button',
          element: 'unused-button-example',
          files: [],
        },
      },
    })).toEqual([
      'exampleSources.basic-button.files[0].content: missing required key',
      'exampleSources.basic-button: expected the id "basic-button", got "other-button"',
      'exampleSources.unused-button: embedded, but no example element in contents shows its source',
    ]);
  });

  it('should check the Open Graph values of a page', () => {
    const guide = {
      type: 'article',
      breadcrumbs: [],
      id: '/docs/guides/buttons',
      title: 'Buttons',
      contents: '',
      tableOfContents: [],
      path: '/docs/guides/buttons',
      sourcePath: '/docs/guides/buttons.md',
    };

    expect(validatePageDoc({ ...guide, og: { image: 'og/docs/guides/buttons.webp' }})).toEqual([]);
    expect(validatePageDoc({ ...guide, og: {}})).toEqual(['og.image: missing required key']);
  });

  it('should check the meta values of a page', () => {
    const guide = {
      type: 'article',
      breadcrumbs: [],
      id: '/docs/guides/buttons',
      title: 'Buttons',
      contents: '',
      tableOfContents: [],
      path: '/docs/guides/buttons',
      sourcePath: '/docs/guides/buttons.md',
    };

    expect(validatePageDoc({ ...guide, meta: { description: 'Buttons run an action.' }})).toEqual([]);
    expect(validatePageDoc({ ...guide, meta: { title: 'Buttons for Angular storefronts' }})).toEqual([]);
    expect(validatePageDoc({ ...guide, meta: { title: 42 }})).not.toEqual([]);
  });

  it('should report a missing required key', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [],
      id: '/docs/guides/getting-started',
      title: 'Getting started',
      tableOfContents: [],
      path: '/docs/guides/getting-started',
      sourcePath: '/docs/guides/getting-started.md',
    })).toEqual([
      'contents: missing required key',
    ]);
  });

  it('should report a component doc without API docs', () => {
    expect(validatePageDoc({
      type: 'component',
      breadcrumbs: [],
      longDescription: '<p>Buttons.</p>',
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '',
      tableOfContents: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
    })).toEqual(['api: missing required key']);
  });

  it('should report the wrong type in a table of contents entry', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [],
      id: '/docs/packages/cart',
      title: '@daffodil/cart',
      contents: '',
      tableOfContents: [{ content: 'Install', slug: 'install', lvl: '2' }],
      path: '/docs/packages/cart',
      sourcePath: '/libs/cart/README.md',
    })).toEqual(['tableOfContents[0].lvl: expected number, got string']);
  });

  it('should report a path without a leading slash', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [],
      id: 'docs/guides/getting-started',
      title: 'Getting started',
      contents: '',
      tableOfContents: [],
      path: 'docs/guides/getting-started',
      sourcePath: '/docs/guides/getting-started.md',
    })).toEqual(['path: expected a URL path with a leading slash, got "docs/guides/getting-started"']);
  });

  it('should report an id that is not the path', () => {
    expect(validatePageDoc({
      type: 'article',
      breadcrumbs: [],
      id: 'getting-started',
      title: 'Getting started',
      contents: '',
      tableOfContents: [],
      path: '/docs/guides/getting-started',
      sourcePath: '/docs/guides/getting-started.md',
    })).toEqual(['id: expected the same value as path, got "getting-started"']);
  });

  it('should report a doc without a page type', () => {
    expect(validatePageDoc({
      breadcrumbs: [],
      id: '/docs/guides/getting-started',
      title: 'Getting started',
      contents: '',
      tableOfContents: [],
      path: '/docs/guides/getting-started',
      sourcePath: '/docs/guides/getting-started.md',
    })).toEqual(['type: missing required key', 'type: expected one of article, component, got undefined']);
  });
});

describe('validateNavList', () => {
  it('should accept a top level item with its children', () => {
    expect(validateNavList({
      id: 'cart',
      title: '@daffodil/cart',
      children: [{ id: '', title: 'Overview', path: '/docs/packages/cart', children: []}],
    })).toEqual([]);
  });

  it('should report an item without an id', () => {
    expect(validateNavList({ title: '@daffodil/cart', children: []})).toEqual(['id: missing required key']);
  });
});

describe('validateNavIndex', () => {
  it('should accept a nav index with folders and items', () => {
    expect(validateNavIndex({
      children: [
        {
          id: 'essentials',
          title: 'Essentials',
          children: [{ id: 'overview', title: 'Overview', path: '/docs/guides/essentials/overview', children: []}],
        },
        { id: 'button', title: 'Button', path: '/docs/design/components/button', description: '<p>Buttons.</p>', children: []},
      ],
    })).toEqual([]);
  });

  it('should report a nested item without children and a root that is a list', () => {
    expect(validateNavIndex({
      children: [{ id: 'essentials', title: 'Essentials', children: [{ id: 'overview', title: 'Overview' }]}],
    })).toEqual(['children[0].children[0].children: missing required key']);
    expect(validateNavIndex([])).toEqual(['the file: expected an object, got array']);
  });
});

describe('validateSearchEntry', () => {
  it('should accept the entry of a package doc', () => {
    expect(validateSearchEntry({
      id: '/docs/packages/cart',
      title: '@daffodil/cart',
      contents: '<p>Cart</p>',
      package: '@daffodil/cart',
    })).toEqual([]);
  });

  it('should report a missing title and a package that is not a string', () => {
    expect(validateSearchEntry({
      id: '/docs/packages/cart',
      contents: '<p>Cart</p>',
      package: 1,
    })).toEqual(['title: missing required key', 'package: expected string, got number']);
  });

  it('should report an id that is not a URL path', () => {
    expect(validateSearchEntry({
      id: 'docs/packages/cart',
      title: '@daffodil/cart',
      contents: '<p>Cart</p>',
    })).toEqual(['id: expected a URL path with a leading slash, got "docs/packages/cart"']);
  });

  it('should accept the entry of a component page with the names of its symbols', () => {
    expect(validateSearchEntry({
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '<p>Buttons.</p>',
      symbols: ['DaffButtonComponent', 'DaffButtonSize'],
    })).toEqual([]);
  });

  it('should report the entry of a markdown page without contents', () => {
    expect(validateSearchEntry({
      id: '/docs/guides/getting-started',
      title: 'Getting started',
    })).toEqual(['contents: missing required key']);
  });

  it('should accept the entry of a directive', () => {
    expect(validateSearchEntry({
      id: '/docs/design/api/button/DaffButtonComponent',
      title: 'DaffButtonComponent',
      name: 'DaffButtonComponent',
      docType: 'class',
      description: '',
      package: '@daffodil/design/button',
      role: 'component',
      slug: 'daff-button-component',
      selector: 'button[daff-button]',
      hostDirectives: [{ directive: { label: 'DaffColorableDirective', path: '/docs/design/api/core/DaffColorableDirective' }, inputs: [{ field: 'color' }], outputs: []}],
    })).toEqual([]);
  });

  it('should report an API entry without a slug and with a package doc type', () => {
    expect(validateSearchEntry({
      id: '/docs/api/cart',
      title: 'cart',
      name: 'cart',
      docType: 'package',
      description: '',
      package: '@daffodil/cart',
      role: 'type',
    })).toEqual([
      'slug: missing required key',
      'docType: expected one of class, interface, type-alias, const, function, enum, got "package"',
    ]);
  });
});

describe('validateSearchEntryLocation', () => {
  it('should accept an entry in the file of its id', () => {
    expect(validateSearchEntryLocation({ id: '/docs/api/cart/DaffCart' }, 'docs/search-index/api/cart/d_affc_art.json')).toEqual([]);
  });

  it('should report an entry in another file', () => {
    expect(validateSearchEntryLocation({ id: '/docs/api/cart/DaffCart' }, 'docs/search-index/api/docs/api/cart/DaffCart.json')).toEqual([
      'id: expected the entry to be in docs/search-index/api/cart/d_affc_art.json, got docs/search-index/api/docs/api/cart/DaffCart.json',
    ]);
  });

  it('should report an id that is not the path of a page', () => {
    expect(validateSearchEntryLocation({ id: '/cart' }, 'docs/search-index/cart.json')).toEqual([
      'id: expected the URL path of a page, got "/cart"',
    ]);
  });
});

describe('validateApiDoc', () => {
  it('should accept a function doc', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [{ label: 'Cart', path: '/docs/api/cart' }],
      sourcePath: '/libs/cart/src/helpers/total.ts',
      name: 'daffCartTotal',
      title: 'daffCartTotal',
      id: '/docs/api/cart/daffCartTotal',
      symbolId: 'cart/src/daffCartTotal',
      path: '/docs/api/cart/daffCartTotal',
      docType: 'function',
      description: '<p>Totals a cart.</p>',
      examples: [],
      tableOfContents: [],
      package: '@daffodil/cart',
      role: 'helper',
      sourceApiBlock: '<pre></pre>',
      slug: 'daff-cart-total',
      importExample: '<code></code>',
      typeParameters: '',
      returnType: 'number',
      parameterDocs: [{ name: 'cart', type: 'DaffCart', isOptional: false, isRestParam: false, description: '', anchor: 'daffCartTotal~cart' }],
    })).toEqual([]);
  });

  it('should report a constant doc without a title or a symbol id', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [],
      sourcePath: '/libs/cart/src/errors/map.ts',
      name: 'DaffCartErrorMap',
      id: '/docs/api/cart/DaffCartErrorMap',
      path: '/docs/api/cart/DaffCartErrorMap',
      docType: 'const',
      description: '',
      examples: [],
      tableOfContents: [],
      package: '@daffodil/cart',
      role: 'constant',
      sourceApiBlock: '',
      slug: 'daff-cart-error-map',
      importExample: '',
      valueType: 'object',
    })).toEqual(['symbolId: missing required key', 'title: missing required key']);
  });

  it('should accept a package doc', () => {
    expect(validateApiDoc({
      type: 'api-package',
      breadcrumbs: [],
      docType: 'package',
      id: '/docs/api/cart',
      path: '/docs/api/cart',
      description: 'The cart.',
      title: '@daffodil/cart',
      sourcePath: '/libs/cart/src/index.ts',
      children: [{ id: 'cart/src/DaffCart', title: 'DaffCart', path: '/docs/api/cart/DaffCart', docType: 'interface', role: 'type', children: []}],
    })).toEqual([]);
  });

  it('should check a service class for providedIn', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [],
      sourcePath: '/libs/cart/src/facade.ts',
      name: 'DaffCartFacade',
      title: 'DaffCartFacade',
      id: '/docs/api/cart/DaffCartFacade',
      symbolId: 'cart/src/DaffCartFacade',
      path: '/docs/api/cart/DaffCartFacade',
      docType: 'class',
      description: '',
      examples: [],
      tableOfContents: [],
      package: '@daffodil/cart',
      role: 'facade',
      sourceApiBlock: '',
      slug: 'daff-cart-facade',
      importExample: '',
      decorators: [{ argumentInfo: [], arguments: [], isCallExpression: true, name: 'Injectable' }],
      extendsClauses: [],
      implementsClauses: [],
      typeParams: '',
      props: [],
      methods: [],
      isAbstract: false,
    })).toEqual(['providedIn: missing required key']);
  });

  it('should report an unknown doc type, but not a role that a builder added', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [],
      sourcePath: '/libs/cart/src/cart.ts',
      name: 'DaffCart',
      title: 'DaffCart',
      id: '/docs/api/cart/DaffCart',
      symbolId: 'cart/src/DaffCart',
      path: 'docs/api/cart/DaffCart',
      docType: 'member',
      description: '',
      examples: [],
      tableOfContents: [],
      package: '@daffodil/cart',
      role: 'widget',
      sourceApiBlock: '',
      slug: 'daff-cart',
      importExample: '',
      props: [],
      methods: [],
    })).toEqual([
      'path: expected a URL path with a leading slash, got "docs/api/cart/DaffCart"',
      'id: expected the same value as path, got "/docs/api/cart/DaffCart"',
      'docType: expected one of class, interface, type-alias, const, function, enum, package, got "member"',
    ]);
  });

  it('should report a package doc without children and with a member of the wrong type', () => {
    expect(validateApiDoc({
      type: 'api-package',
      breadcrumbs: [],
      docType: 'package',
      id: '/docs/api/cart',
      path: '/docs/api/cart',
      description: 'The cart.',
      title: 7,
      sourcePath: '/libs/cart/src/index.ts',
    })).toEqual(['title: expected string, got number', 'children: missing required key']);
  });

  it('should report a package doc with the type of an export doc', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [],
      docType: 'package',
      id: '/docs/api/cart',
      path: '/docs/api/cart',
      description: 'The cart.',
      title: '@daffodil/cart',
      children: [],
      sourcePath: '/libs/cart/src/index.ts',
    })).toEqual(['type: expected one of api-package, got "api"']);
  });

  it('should report an export doc with contents and a package doc without a source path', () => {
    expect(validateApiDoc({
      type: 'api',
      breadcrumbs: [],
      sourcePath: '/libs/cart/src/errors/map.ts',
      name: 'DaffCartErrorMap',
      title: 'DaffCartErrorMap',
      id: '/docs/api/cart/DaffCartErrorMap',
      symbolId: 'cart/src/DaffCartErrorMap',
      path: '/docs/api/cart/DaffCartErrorMap',
      docType: 'const',
      description: '',
      examples: [],
      tableOfContents: [],
      package: '@daffodil/cart',
      role: 'constant',
      sourceApiBlock: '',
      slug: 'daff-cart-error-map',
      importExample: '',
      valueType: 'object',
      contents: '<p>Errors.</p>',
    })).toEqual(['contents: expected no contents, got "<p>Errors.</p>"']);
    expect(validateApiDoc({
      type: 'api-package',
      breadcrumbs: [],
      docType: 'package',
      id: '/docs/api/cart',
      path: '/docs/api/cart',
      description: 'The cart.',
      title: '@daffodil/cart',
      children: [],
    })).toEqual(['sourcePath: missing required key']);
  });
});

describe('validateEmbeddedApiDocs', () => {
  it('should report an embedded doc with the fields of a page, under another role or of the wrong shape', () => {
    expect(validateEmbeddedApiDocs({
      api: {
        component: [{
          id: '/docs/design/api/button/DaffButtonSize',
          path: '/docs/design/api/button/DaffButtonSize',
          breadcrumbs: [],
          sourcePath: '/libs/design/button/src/button-size.ts',
          name: 'DaffButtonSize',
          symbolId: 'button/src/button-size/DaffButtonSize',
          docType: 'type-alias',
          description: '<p>The sizes of a button.</p>',
          examples: [],
          package: '@daffodil/design/button',
          role: 'type',
          sourceApiBlock: '<pre></pre>',
          slug: 'daffbuttonsize',
          importExample: '<code></code>',
          props: [],
        }],
        widget: [],
      },
    })).toEqual([
      'api.component[0].methods: missing required key',
      'api.component[0].role: expected component, got "type"',
      'api.component[0].id: expected no id, got "/docs/design/api/button/DaffButtonSize"',
      'api.component[0].path: expected no path, got "/docs/design/api/button/DaffButtonSize"',
      'api.component[0].breadcrumbs: expected no breadcrumbs, got []',
    ]);
  });
});

describe('validateApiNavList', () => {
  it('should accept a list of packages', () => {
    expect(validateApiNavList({
      children: [{
        id: 'cart',
        title: '@daffodil/cart',
        path: '/docs/api/cart',
        docType: 'package',
        description: 'The cart.',
        children: [{ id: 'cart/src/DaffCart', title: 'DaffCart', path: '/docs/api/cart/DaffCart', docType: 'interface', children: []}],
      }],
    })).toEqual([]);
  });

  it('should report an item without a path', () => {
    expect(validateApiNavList({
      children: [{ id: 'cart', title: '@daffodil/cart', docType: 'package', description: '', children: []}],
    })).toEqual(['children[0].path: missing required key']);
  });
});

describe('validateRoutes', () => {
  it('should accept one URL path per line', () => {
    expect(validateRoutes('/docs/api/cart\n/docs/guides/getting-started\n')).toEqual([]);
  });

  it('should report an empty line and a line that is not a path', () => {
    expect(validateRoutes('/docs/api/cart\n\ndocs/guides\n')).toEqual([
      'line 2: expected a URL path, got ""',
      'line 3: expected a URL path, got "docs/guides"',
    ]);
  });
});

describe('classifyOutputFile', () => {
  const layout: OutputLayout = {
    folders: [
      { path: '/docs/guides', output: 'pages' },
      { path: '/docs/design', output: 'pages' },
      { path: '/docs/design', output: 'pages' },
      { path: '/docs/api', output: 'api' },
      { path: '/docs/matrix.json' },
      { path: '/handbook', output: 'pages' },
      { path: '/docs/custom' },
    ],
    routesFile: 'docs/renderableRoutes.txt',
  };

  it('should classify each kind of output file by the folder that holds it', () => {
    expect(classifyOutputFile('docs/renderableRoutes.txt', layout)).toEqual('routes');
    expect(classifyOutputFile('docs/guides/index.json', layout)).toEqual('nav-index');
    expect(classifyOutputFile('docs/design/index.json', layout)).toEqual('nav-index');
    expect(classifyOutputFile('docs/guides/essentials/index.json', layout)).toEqual('nav-list');
    expect(classifyOutputFile('docs/api/index.json', layout)).toEqual('api-nav-list');
    expect(classifyOutputFile('docs/search-index/api/cart/d_affc_art.json', layout)).toEqual('search-entry');
    expect(classifyOutputFile('docs/search-index/guides/getting-started.json', layout)).toEqual('search-entry');
    expect(classifyOutputFile('docs/api/cart.json', layout)).toEqual('api-doc');
    expect(classifyOutputFile('docs/guides/getting-started.json', layout)).toEqual('page');
    expect(classifyOutputFile('docs/design/components/button.json', layout)).toEqual('page');
    expect(classifyOutputFile('handbook/intro.json', layout)).toEqual('page');
    expect(classifyOutputFile('handbook/search-index/intro.json', layout)).toEqual('search-entry');
  });

  it('should take the routes file from the layout', () => {
    expect(classifyOutputFile('routes.txt', { folders: [], routesFile: 'routes.txt' })).toEqual('routes');
    expect(classifyOutputFile('docs/renderableRoutes.txt', { folders: [], routesFile: 'routes.txt' })).toBeUndefined();
  });

  it('should classify nothing else', () => {
    expect(classifyOutputFile('docs/notes.txt', layout)).toBeUndefined();
    expect(classifyOutputFile('docs/explanations/intro.json', layout)).toBeUndefined();
    expect(classifyOutputFile('docs/custom/a.json', layout)).toBeUndefined();
    expect(classifyOutputFile('docs/matrix.json', layout)).toBeUndefined();
    expect(classifyOutputFile('docs/guides/getting-started.md', layout)).toBeUndefined();
  });
});

describe('isOwnFormatFile', () => {
  const layout: OutputLayout = {
    folders: [
      { path: '/docs/guides', output: 'pages' },
      { path: '/docs/matrix.json' },
      { path: '/docs/custom' },
      { path: '/docs/custom/pages', output: 'pages' },
    ],
    routesFile: 'docs/renderableRoutes.txt',
  };

  it('should find the files of folders without an output', () => {
    expect(isOwnFormatFile('docs/matrix.json', layout)).toBe(true);
    expect(isOwnFormatFile('docs/custom/a.json', layout)).toBe(true);
    expect(isOwnFormatFile('docs/custom/nested/a.txt', layout)).toBe(true);
  });

  it('should leave out the files of folders with an output, the routes file, the search entries and files outside every folder', () => {
    expect(isOwnFormatFile('docs/guides/intro.json', layout)).toBe(false);
    expect(isOwnFormatFile('docs/custom/pages/intro.json', layout)).toBe(false);
    expect(isOwnFormatFile('docs/renderableRoutes.txt', layout)).toBe(false);
    expect(isOwnFormatFile('docs/search-index/matrix.json', layout)).toBe(false);
    expect(isOwnFormatFile('docs/matrix.json.bak', layout)).toBe(false);
    expect(isOwnFormatFile('docs/notes.txt', layout)).toBe(false);
  });
});

describe('validateOutputFile', () => {
  it('should report a file that is not valid JSON', () => {
    expect(validateOutputFile('page', '{')).toEqual([expect.stringMatching(/^not valid JSON: /)]);
  });
});
