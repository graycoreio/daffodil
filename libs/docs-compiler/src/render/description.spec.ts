import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  daffDocsDescribeHtml,
  daffDocsShortenDescription,
} from './description';

describe('daffDocsDescribeHtml', () => {
  it('should return the text of the first paragraph', () => {
    expect(daffDocsDescribeHtml('<h1 id="drivers">Drivers</h1>\n<p>Drivers connect a storefront to a platform.</p>\n<p>More text.</p>'))
      .toEqual('Drivers connect a storefront to a platform.');
  });

  it('should remove tags, decode entities and collapse whitespace', () => {
    expect(daffDocsDescribeHtml('<p>Use <code>DaffCart&lt;T&gt;</code> &amp;\n  <a href="/docs">the\ndocs</a>&#39;s guide.</p>'))
      .toEqual('Use DaffCart<T> & the docs\'s guide.');
  });

  it('should skip a paragraph without text', () => {
    expect(daffDocsDescribeHtml('<p><img src="badge.svg"></p>\n<p>State management for carts.</p>'))
      .toEqual('State management for carts.');
  });

  it('should return undefined for HTML without a paragraph that has text', () => {
    expect(daffDocsDescribeHtml('')).toBeUndefined();
    expect(daffDocsDescribeHtml('<h1 id="drivers">Drivers</h1>')).toBeUndefined();
    expect(daffDocsDescribeHtml('<p><img src="badge.svg"></p>')).toBeUndefined();
  });

  it('should keep the sentences that fit', () => {
    const first = 'This guide covers installing a small sample of Daffodil\'s components into a new or existing Angular application.';
    const second = 'Daffodil enables you to build storefronts without immediately connecting to a platform.';

    expect(daffDocsDescribeHtml(`<p>${first} ${second}</p>`)).toEqual(first);
  });

  it('should cut a sentence that is too long at a word', () => {
    const description = daffDocsDescribeHtml(`<p>${'storefront '.repeat(20)}</p>`);

    expect(description).toEqual(`${'storefront '.repeat(14).trim()}…`);
    expect(description?.length).toBeLessThanOrEqual(160);
  });
});

describe('daffDocsShortenDescription', () => {
  it('should keep a description that fits', () => {
    expect(daffDocsShortenDescription('a'.repeat(160))).toEqual('a'.repeat(160));
  });

  it('should drop the sentences that do not fit', () => {
    const first = 'Platform-agnostic models, state management, and drivers for ecommerce search with extension points for category and product search.';

    expect(daffDocsShortenDescription(`${first} Part of the Daffodil ecommerce framework.`)).toEqual(first);
  });
});
