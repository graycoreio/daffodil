import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  expandLlmsLists,
  linkLlms,
} from './link';

describe('linkLlms', () => {
  it('should replace a link to a doc with the URL of its page', () => {
    const result = linkLlms(
      '- [Drivers](/docs/guides/essentials/drivers.md): How drivers work.',
      (href) => href === '/docs/guides/essentials/drivers.md' ? '/docs/guides/essentials/drivers' : undefined,
      'https://www.daff.io',
    );

    expect(result).toEqual({
      text: '- [Drivers](https://www.daff.io/docs/guides/essentials/drivers): How drivers work.',
      dead: [],
    });
  });

  it('should keep the anchor of a link to a doc', () => {
    const result = linkLlms(
      '[Versioned drivers](/docs/guides/essentials/drivers.md#versioned-drivers)',
      (href) => href === '/docs/guides/essentials/drivers.md' ? '/docs/guides/essentials/drivers' : undefined,
      'https://www.daff.io',
    );

    expect(result.text).toEqual('[Versioned drivers](https://www.daff.io/docs/guides/essentials/drivers#versioned-drivers)');
  });

  it('should leave a link with a scheme as it is written', () => {
    const result = linkLlms(
      '- [Live demo](https://demo.daff.io)',
      () => undefined,
      'https://www.daff.io',
    );

    expect(result).toEqual({ text: '- [Live demo](https://demo.daff.io)', dead: []});
  });

  it('should not add the site\'s origin to a link that resolves to another site', () => {
    const result = linkLlms(
      '[Storefront API](/docs/api/storefront)',
      () => 'https://shopify.dev/docs/api/storefront',
      'https://www.daff.io',
    );

    expect(result.text).toEqual('[Storefront API](https://shopify.dev/docs/api/storefront)');
  });

  it('should report every link that no doc resolves and leave it as it is written', () => {
    const result = linkLlms(
      '- [Moved](/docs/guides/moved.md)\n- [Deleted](/docs/guides/deleted.md#why)',
      () => undefined,
      'https://www.daff.io',
    );

    expect(result).toEqual({
      text: '- [Moved](/docs/guides/moved.md)\n- [Deleted](/docs/guides/deleted.md#why)',
      dead: ['/docs/guides/moved.md', '/docs/guides/deleted.md#why'],
    });
  });

  it('should leave text without links unchanged', () => {
    const result = linkLlms('# Daffodil\n\n> An Angular toolkit.\n', () => undefined, 'https://www.daff.io');

    expect(result).toEqual({ text: '# Daffodil\n\n> An Angular toolkit.\n', dead: []});
  });
});

describe('expandLlmsLists', () => {
  it('should replace a marker with a line for each page directly below its path, in the order of their titles', () => {
    const result = expandLlmsLists(
      '## Packages\n\n<!-- pages: /docs/packages -->\n',
      [
        { title: '@daffodil/product', path: '/docs/packages/product', description: 'Products.' },
        { title: '@daffodil/cart', path: '/docs/packages/cart', description: 'Carts.' },
      ],
      'https://www.daff.io',
    );

    expect(result).toEqual({
      text: [
        '## Packages',
        '',
        '- [@daffodil/cart](https://www.daff.io/docs/packages/cart): Carts.',
        '- [@daffodil/product](https://www.daff.io/docs/packages/product): Products.',
        '',
      ].join('\n'),
      empty: [],
    });
  });

  it('should leave out pages further below the path and pages of other paths', () => {
    const result = expandLlmsLists(
      '<!-- pages: /docs/packages -->',
      [
        { title: '@daffodil/cart', path: '/docs/packages/cart' },
        { title: 'Drivers', path: '/docs/packages/cart/drivers' },
        { title: 'Getting started', path: '/docs/guides/getting-started' },
        { title: 'Packages', path: '/docs/packages' },
      ],
      'https://www.daff.io',
    );

    expect(result.text).toEqual('- [@daffodil/cart](https://www.daff.io/docs/packages/cart)');
  });

  it('should write a page without a description as a link alone', () => {
    const result = expandLlmsLists(
      '<!-- pages: /docs/packages -->',
      [{ title: '@daffodil/cart', path: '/docs/packages/cart' }],
      'https://www.daff.io',
    );

    expect(result.text).toEqual('- [@daffodil/cart](https://www.daff.io/docs/packages/cart)');
  });

  it('should report a marker that has no pages and leave it as it is written', () => {
    const result = expandLlmsLists(
      '<!-- pages: /docs/pakages -->',
      [{ title: '@daffodil/cart', path: '/docs/packages/cart' }],
      'https://www.daff.io',
    );

    expect(result).toEqual({ text: '<!-- pages: /docs/pakages -->', empty: ['/docs/pakages']});
  });

  it('should only expand a marker that is a line of its own', () => {
    const result = expandLlmsLists(
      'See <!-- pages: /docs/packages --> here',
      [{ title: '@daffodil/cart', path: '/docs/packages/cart' }],
      'https://www.daff.io',
    );

    expect(result).toEqual({ text: 'See <!-- pages: /docs/packages --> here', empty: []});
  });
});
