import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  daffDocsCreateMarkdownRenderer,
  daffDocsLinkSymbols,
} from '../public_api';

describe('the public API of the markdown renderer', () => {
  it('should let a plugin render markdown with its own resolvers', () => {
    const deadLinks: Array<string> = [];
    const render = daffDocsCreateMarkdownRenderer({
      symbol: (name) => name === 'DaffCart' ? '/docs/api/cart/DaffCart' : undefined,
      link: (href) => href === '/libs/cart/README.md' ? '/docs/packages/cart' : undefined,
      deadLink: (href) => deadLinks.push(href),
    });

    const html = render('See `DaffCart` in [the cart](/libs/cart/README.md#usage) and [elsewhere](/nowhere.md).', '/docs/api/cart');

    expect(html).toEqual('<p>See <code><a href="/docs/api/cart/DaffCart">DaffCart</a></code> in <a href="/docs/packages/cart#usage">the cart</a> and <a href="/nowhere.md">elsewhere</a>.</p>\n');
    expect(deadLinks).toEqual(['/nowhere.md']);
  });

  it('should link symbols in HTML', () => {
    expect(daffDocsLinkSymbols('DaffCart | null', (name) => name === 'DaffCart' ? '/docs/api/cart/DaffCart' : undefined))
      .toEqual('<a href="/docs/api/cart/DaffCart">DaffCart</a> | null');
  });
});
