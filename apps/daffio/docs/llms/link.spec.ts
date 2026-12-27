import {
  describe,
  expect,
  it,
} from 'vitest';

import { linkLlms } from './link';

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
