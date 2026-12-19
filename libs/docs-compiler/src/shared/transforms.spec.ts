import {
  describe,
  expect,
  it,
} from 'vitest';

import { DaffDocKind } from '../contract';
import {
  transformComponentDoc,
  transformGuide,
  transformPackageDoc,
} from './transforms';

describe('transformGuide', () => {
  it('should place a guide in its tree with an id without a leading slash', () => {
    const transform = transformGuide({ name: 'guides', path: '/docs/guides', kind: DaffDocKind.GUIDE });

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
      kind: 'GUIDE',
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

describe('transformGuide without a kind', () => {
  it('should place a guide of any folder at the path of its tree, with no kind', () => {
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
    expect(record.kind).toBeUndefined();
  });
});

describe('transformPackageDoc', () => {
  it('should make the README of a package its overview', () => {
    const transform = transformPackageDoc({ name: 'packages', path: '/docs/packages', kind: DaffDocKind.PACKAGE }, (pkg) => `@daffodil/${pkg}`);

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
      kind: 'PACKAGE',
    }));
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
});

describe('transformComponentDoc', () => {
  const groups = [
    { path: 'components', source: '*' },
    { path: 'behaviors', source: 'src/core/*' },
  ];

  it('should make a component README a component page with a long description', () => {
    const transform = transformComponentDoc({ name: 'design', path: '/docs/design', kind: DaffDocKind.COMPONENT }, groups);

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
      kind: 'COMPONENT',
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
