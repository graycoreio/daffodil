import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  AliasMap,
  ApiLinkState,
  linkInlineTag,
} from './links';

describe('ApiLinkState', () => {
  it('should prefer the canonical page of a symbol', () => {
    const links = new ApiLinkState();
    links.symbols.set('DaffButtonComponent', '/docs/design/api/button/DaffButtonComponent');
    links.canonical.set('DaffButtonComponent', '/docs/design/components/button');

    expect(links.resolve('DaffButtonComponent')).toEqual('/docs/design/components/button');
  });

  it('should fall back to the API page of a symbol', () => {
    const links = new ApiLinkState();
    links.symbols.set('DaffCart', '/docs/api/cart/DaffCart');

    expect(links.resolve('DaffCart')).toEqual('/docs/api/cart/DaffCart');
  });

  it('should not resolve names of object members', () => {
    const links = new ApiLinkState();

    expect(links.resolve('constructor')).toBeUndefined();
    expect(links.resolve('toString')).toBeUndefined();
  });
});

describe('linkInlineTag', () => {
  const link = (target: string, links: ApiLinkState) => linkInlineTag(new AliasMap(), links).handler({}, 'link', target);

  it('should link to a symbol that is known', () => {
    const links = new ApiLinkState();
    links.symbols.set('DaffCart', '/docs/api/cart/DaffCart');

    expect(link('DaffCart the cart', links)).toEqual('<a href="/docs/api/cart/DaffCart">the cart</a>');
    expect(Array.from(links.unresolvedSymbols)).toEqual([]);
  });

  it('should remember the symbols that are not known yet, without their members', () => {
    const links = new ApiLinkState();

    expect(link('DaffCartButton', links)).toEqual('<a href="DaffCartButton">DaffCartButton</a>');
    link('DaffCartPage#title', links);

    expect(Array.from(links.unresolvedSymbols)).toEqual(['DaffCartButton', 'DaffCartPage']);
  });

  it('should leave URLs, paths and anchors alone', () => {
    const links = new ApiLinkState();

    link('https://daff.io', links);
    link('/libs/cart/README.md', links);
    link('#usage', links);

    expect(Array.from(links.unresolvedSymbols)).toEqual([]);
  });
});
