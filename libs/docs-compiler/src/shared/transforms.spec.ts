import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  transformComponentDoc,
  transformGuide,
  transformPackageDoc,
} from './transforms';

describe('transformGuide', () => {
  it('should place a guide in its tree with an id without a leading slash', () => {
    const transform = transformGuide({ name: 'guides', path: '/docs/guides' });

    const record = transform({
      collection: 'guides',
      type: 'article',
      id: 'essentials/drivers',
      title: 'Drivers',
      path: '/guides/essentials/drivers',
      outputPath: 'guides/essentials/drivers.json',
      sourcePath: '/docs/guides/essentials/drivers.md',
      relativePath: 'essentials/drivers.md',
    });

    expect(record).toEqual({
      collection: 'guides',
      type: 'article',
      id: 'essentials/drivers',
      title: 'Drivers',
      path: '/docs/guides/essentials/drivers',
      outputPath: 'docs/guides/essentials/drivers.json',
      sourcePath: '/docs/guides/essentials/drivers.md',
      relativePath: 'essentials/drivers.md',
      sourceName: 'guides',
    });
  });

  it('should give an index.json record the id of its folder', () => {
    const transform = transformGuide({ name: 'guides', path: '/docs/guides' });

    const record = transform({
      collection: 'guides',
      type: 'nav-order',
      id: 'essentials',
      title: '',
      sourcePath: '/docs/guides/essentials/index.json',
      relativePath: 'essentials/index.json',
      order: ['overview', 'drivers'],
    });

    expect(record).toEqual({
      collection: 'guides',
      type: 'nav-order',
      id: 'essentials',
      title: '',
      sourcePath: '/docs/guides/essentials/index.json',
      relativePath: 'essentials/index.json',
      order: ['overview', 'drivers'],
    });
  });
});

describe('transformGuide in any folder', () => {
  it('should place a guide of any folder at the path of its tree', () => {
    const transform = transformGuide({ name: '/handbook', path: '/handbook' });

    const record = transform({
      collection: '/handbook',
      type: 'article',
      id: 'setup/install',
      title: 'Install',
      sourcePath: '/content/handbook/setup/install.md',
      relativePath: 'setup/install.md',
    });

    expect(record).toEqual(expect.objectContaining({ id: 'setup/install', path: '/handbook/setup/install', sourceName: '/handbook' }));
  });
});

describe('transformPackageDoc', () => {
  it('should make the README of a package its overview', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages' }, (pkg) => `@daffodil/${pkg}`);

    const record = transform({
      collection: 'packages',
      type: 'article',
      id: 'cart',
      title: '@daffodil/cart',
      sourcePath: '/libs/cart/README.md',
      relativePath: 'cart/README.md',
    });

    expect(record).toEqual(expect.objectContaining({
      id: 'cart',
      title: '@daffodil/cart',
      package: '@daffodil/cart',
      path: '/docs/packages/cart',
    }));
  });

  it('should describe the overview of a package by the description of the package', () => {
    const transform = transformPackageDoc(
      { name: 'packages', path: '/docs/packages' },
      (pkg) => `@daffodil/${pkg}`,
      () => 'Platform-agnostic models, state management, and drivers for ecommerce search with extension points for category and product search. Part of the Daffodil ecommerce framework.',
    );

    const record = transform({
      collection: 'packages',
      type: 'article',
      id: 'search',
      title: '@daffodil/search',
      sourcePath: '/libs/search/README.md',
      relativePath: 'search/README.md',
    });

    expect(record.description).toEqual('Platform-agnostic models, state management, and drivers for ecommerce search with extension points for category and product search.');
  });

  it('should prefer the description in the front matter of the overview', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages' }, (pkg) => `@daffodil/${pkg}`, () => 'Cart state and drivers.');

    const record = transform({
      collection: 'packages',
      type: 'article',
      id: 'cart',
      title: '@daffodil/cart',
      sourcePath: '/libs/cart/README.md',
      relativePath: 'cart/README.md',
      description: 'Add a cart to an Angular storefront.',
    });

    expect(record.description).toEqual('Add a cart to an Angular storefront.');
  });

  it('should not describe the guides and nested READMEs of a package by the description of the package', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages' }, (pkg) => `@daffodil/${pkg}`, () => 'Cart state and drivers.');

    const guide = transform({
      collection: 'packages',
      type: 'article',
      id: 'cart/guides/drivers',
      title: 'Drivers',
      sourcePath: '/libs/cart/guides/drivers.md',
      relativePath: 'cart/guides/drivers.md',
    });
    const nested = transform({
      collection: 'packages',
      type: 'article',
      id: 'cart/driver/magento',
      title: '@daffodil/cart/driver/magento',
      sourcePath: '/libs/cart/driver/magento/README.md',
      relativePath: 'cart/driver/magento/README.md',
    });

    expect(guide).not.toHaveProperty('description');
    expect(nested).not.toHaveProperty('description');
  });

  it('should keep the heading of a nested README as its title', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages' }, (pkg) => `@daffodil/${pkg}`);

    const record = transform({
      collection: 'packages',
      type: 'article',
      id: 'order/driver/magento/2.4.0',
      title: '@daffodil/order/driver/magento/2.4.0',
      sourcePath: '/libs/order/driver/magento/2.4.0/README.md',
      relativePath: 'order/driver/magento/2.4.0/README.md',
    });

    expect(record.id).toEqual('order/driver/magento/2.4.0');
    expect(record.package).toEqual('@daffodil/order');
    expect(record.title).toEqual('@daffodil/order/driver/magento/2.4.0');
  });

  it('should leave the guides folder out of the id of a package guide', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages' }, (pkg) => `@daffodil/${pkg}`);

    const record = transform({
      collection: 'packages',
      type: 'article',
      id: 'cart/guides/drivers',
      title: 'Drivers',
      sourcePath: '/libs/cart/guides/drivers.md',
      relativePath: 'cart/guides/drivers.md',
    });

    expect(record.id).toEqual('cart/drivers');
    expect(record.outputPath).toEqual('docs/packages/cart/drivers.json');
  });

  it('should place the pages of a package at the id of the package instead of its folder', () => {
    const transform = transformPackageDoc(
      { name: 'packages', path: '/docs/packages' },
      () => '@daffodil/eslint-config',
      () => undefined,
      () => 'eslint-config',
    );

    const overview = transform({
      collection: 'packages',
      type: 'article',
      id: 'config',
      title: '@daffodil/eslint-config',
      sourcePath: '/tools/eslint/config/README.md',
      relativePath: 'config/README.md',
    });
    const guide = transform({
      collection: 'packages',
      type: 'article',
      id: 'config/guides/config/rules',
      title: 'Rules',
      sourcePath: '/tools/eslint/config/guides/config/rules.md',
      relativePath: 'config/guides/config/rules.md',
    });

    expect(overview).toEqual(expect.objectContaining({
      id: 'eslint-config',
      package: '@daffodil/eslint-config',
      path: '/docs/packages/eslint-config',
      outputPath: 'docs/packages/eslint-config.json',
    }));
    expect(guide.id).toEqual('eslint-config/config/rules');
  });

  it('should give an index.json record the id of its folder in the package', () => {
    const transform = transformPackageDoc(
      { name: 'packages', path: '/docs/packages' },
      () => '@daffodil/eslint-config',
      () => undefined,
      () => 'eslint-config',
    );

    const record = transform({
      collection: 'packages',
      type: 'nav-order',
      id: 'config/guides',
      title: '',
      sourcePath: '/tools/eslint/config/guides/index.json',
      relativePath: 'config/guides/index.json',
      order: ['', 'rules'],
    });

    expect(record.id).toEqual('eslint-config');
  });
});

describe('transformComponentDoc', () => {
  const groups = [
    { path: 'components', source: '*' },
    { path: 'behaviors', source: 'src/core/*' },
  ];

  it('should make a component README a component page with a long description', () => {
    const transform = transformComponentDoc({ name: 'design', path: '/docs/design' }, groups);

    const record = transform({
      collection: 'design',
      type: 'article',
      id: 'button',
      title: 'Button',
      sourcePath: '/libs/design/button/README.md',
      relativePath: 'button/README.md',
      markdown: '# Button\nButtons make actions apparent.\n\n## Overview\n',
    });

    expect(record).toEqual(expect.objectContaining({
      id: 'components/button',
      path: '/docs/design/components/button',
      outputPath: 'docs/design/components/button.json',
      type: 'component',
      markdown: '## Overview\n',
      longDescriptionMarkdown: 'Buttons make actions apparent.',
      apiPackage: '/docs/design:button',
    }));
  });

  it('should place a README by the first group whose glob matches its folder', () => {
    const transform = transformComponentDoc({ name: 'design', path: '/docs/design' }, groups);

    const record = transform({
      collection: 'design',
      type: 'article',
      id: 'src/core/colorable',
      title: 'Colorable',
      sourcePath: '/libs/design/src/core/colorable/README.md',
      relativePath: 'src/core/colorable/README.md',
      markdown: '# Colorable\nColorable enforces color.\n',
    });

    expect(record?.id).toEqual('behaviors/colorable');
    expect(record?.apiPackage).toEqual('/docs/design:src/core/colorable');
  });

  it('should place a README at its folder in a group without a path', () => {
    const transform = transformComponentDoc({ name: 'lib', path: '/ui' }, [{ path: '', source: '**' }]);

    const record = transform({
      collection: 'lib',
      type: 'article',
      id: 'forms/input',
      title: 'Input',
      sourcePath: '/ui-lib/forms/input/README.md',
      relativePath: 'forms/input/README.md',
      markdown: '# Input\nAn input.\n',
    });

    expect(record?.id).toEqual('forms/input');
    expect(record?.path).toEqual('/ui/forms/input');
  });

  it('should drop a README that no group matches', () => {
    const transform = transformComponentDoc({ name: 'design', path: '/docs/design' }, groups);

    expect(transform({
      collection: 'design',
      type: 'article',
      id: 'src/other/thing',
      title: 'Thing',
      sourcePath: '/libs/design/src/other/thing/README.md',
      relativePath: 'src/other/thing/README.md',
      markdown: '# Thing\n',
    })).toBeNull();
  });
});
