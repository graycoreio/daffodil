import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  daffDocsCreateMarkdownRenderer,
  daffDocsLinkSymbols,
} from './render';

describe('daffDocsLinkSymbols', () => {
  it('should link the words that name a symbol', () => {
    const result = daffDocsLinkSymbols(
      'DaffCartFacade and DaffCart',
      (name) => name === 'DaffCartFacade' ? '/docs/api/cart/DaffCartFacade' : undefined,
    );

    expect(result).toEqual('<a href="/docs/api/cart/DaffCartFacade">DaffCartFacade</a> and DaffCart');
  });
});

describe('daffDocsCreateMarkdownRenderer', () => {
  describe('links', () => {
    it('should resolve a link to another doc', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: (href) => href === '/docs/guides/essentials/drivers.md' ? '/docs/guides/essentials/drivers' : undefined,
        deadLink: () => {},
      });

      expect(render('[drivers](/docs/guides/essentials/drivers.md)', '/docs/guides/foo'))
        .toContain('href="/docs/guides/essentials/drivers"');
    });

    it('should keep the anchor of a link to another doc', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: (href) => href === '/docs/guides/essentials/drivers.md' ? '/docs/guides/essentials/drivers' : undefined,
        deadLink: () => {},
      });

      expect(render('[drivers](/docs/guides/essentials/drivers.md#builders)', '/docs/guides/foo'))
        .toContain('href="/docs/guides/essentials/drivers#builders"');
    });

    it('should point an anchor on the same page at the path of the doc', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('[builder](#application-builder)', '/docs/guides/workspace'))
        .toContain('href="/docs/guides/workspace#application-builder"');
    });

    it('should leave an anchor alone when there is no doc path', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('[bar](#bar)')).toContain('href="#bar"');
    });

    it('should not carry the doc path over to a later render', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });
      render('[bar](#bar)', '/docs/guides/foo');

      expect(render('[bar](#bar)')).toContain('href="#bar"');
    });

    it('should leave an external link alone', () => {
      const dead: Array<string> = [];
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: (href) => dead.push(href),
      });

      expect(render('[source](https://github.com/graycoreio/daffodil/blob/develop/libs/design/README.md#usage)', '/docs/guides/foo'))
        .toContain('href="https://github.com/graycoreio/daffodil/blob/develop/libs/design/README.md#usage"');
      expect(dead).toEqual([]);
    });

    it('should leave an empty link and a bare hash alone', () => {
      const dead: Array<string> = [];
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: (href) => dead.push(href),
      });

      expect(render('[todo]()', '/docs/guides/foo')).toContain('href=""');
      expect(render('[top](#)', '/docs/guides/foo')).toContain('href="#"');
      expect(dead).toEqual([]);
    });

    it('should report a link that does not resolve and leave it as written', () => {
      const dead: Array<string> = [];
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: (href) => dead.push(href),
      });

      expect(render('[bar](/docs/guides/bar.md#baz)', '/docs/guides/foo')).toContain('href="/docs/guides/bar.md#baz"');
      expect(dead).toEqual(['/docs/guides/bar.md']);
    });
  });

  describe('headings', () => {
    it('should give each heading an id', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('## Getting started')).toEqual('<h2 id="getting-started">Getting started</h2>');
    });

    it('should number the ids of repeated headings', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('## Usage\n\n## Usage')).toEqual('<h2 id="usage">Usage</h2><h2 id="usage-1">Usage</h2>');
    });

    it('should start numbering again for each render', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
      });
      render('## Usage');

      expect(render('## Usage')).toEqual('<h2 id="usage">Usage</h2>');
    });
  });

  describe('code', () => {
    it('should link symbols in inline code', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: (name) => name === 'DaffCart' ? '/docs/api/cart/DaffCart' : undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('Use `DaffCart`.')).toEqual('<p>Use <code><a href="/docs/api/cart/DaffCart">DaffCart</a></code>.</p>\n');
    });

    it('should highlight fenced code and link symbols in ts blocks', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: (name) => name === 'DaffCart' ? '/docs/api/cart/DaffCart' : undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      const result = render('```ts\nconst cart: DaffCart = null;\n```');

      expect(result).toContain('<span class="hljs-keyword">const</span>');
      expect(result).toContain('<a href="/docs/api/cart/DaffCart">DaffCart</a>');
    });

    it('should not link symbols in blocks of other languages', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: (name) => name === 'DaffCart' ? '/docs/api/cart/DaffCart' : undefined,
        link: () => undefined,
        deadLink: () => {},
      });

      expect(render('```bash\necho DaffCart\n```')).not.toContain('<a href');
    });
  });

  it('should render GitHub alerts', () => {
    const render = daffDocsCreateMarkdownRenderer({
      symbol: () => undefined,
      link: () => undefined,
      deadLink: () => {},
    });

    expect(render('> [!NOTE]\n> Useful information.')).toContain('daff-article-alert--note');
  });

  describe('images', () => {
    it('should write the URL and the size of an image that resolves', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
        image: (href) => href === '/src/assets/docs/menu.webp' ? { src: '/assets/docs/menu.webp', width: 223, height: 377 } : undefined,
      });

      expect(render('![The Create menu](/src/assets/docs/menu.webp)'))
        .toContain('<img src="/assets/docs/menu.webp" alt="The Create menu" width="223" height="377" class="daff-article-image" loading="lazy" decoding="async">');
    });

    it('should not write the size of an image that resolves without one', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
        image: () => ({ src: '/assets/docs/logo.svg' }),
      });

      expect(render('![The logo](/src/assets/docs/logo.svg)'))
        .toContain('<img src="/assets/docs/logo.svg" alt="The logo" class="daff-article-image" loading="lazy" decoding="async">');
    });

    it('should keep the source of an image that nothing resolves', () => {
      const dead: Array<string> = [];
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: (href) => dead.push(href),
        image: () => undefined,
      });

      expect(render('![The logo](/assets/logo.svg "Daffodil")'))
        .toContain('<img src="/assets/logo.svg" alt="The logo" title="Daffodil" class="daff-article-image" loading="lazy" decoding="async">');
      expect(dead).toEqual([]);
    });

    it('should report an image that is missing as a dead link and keep its source', () => {
      const dead: Array<string> = [];
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: (href) => dead.push(href),
        image: () => null,
      });

      expect(render('![The Create menu](/src/assets/docs/gone.webp)')).toContain('src="/src/assets/docs/gone.webp"');
      expect(dead).toEqual(['/src/assets/docs/gone.webp']);
    });

    it('should not resolve an image of another site', () => {
      const render = daffDocsCreateMarkdownRenderer({
        symbol: () => undefined,
        link: () => undefined,
        deadLink: () => {},
        image: () => ({ src: '/assets/docs/menu.webp', width: 223, height: 377 }),
      });

      expect(render('![A badge](https://example.com/badge.svg)'))
        .toContain('<img src="https://example.com/badge.svg" alt="A badge" class="daff-article-image" loading="lazy" decoding="async">');
    });

    it('should write an image without a resolver for images', () => {
      const render = daffDocsCreateMarkdownRenderer({ symbol: () => undefined, link: () => undefined, deadLink: () => {} });

      expect(render('![The logo](/assets/logo.svg)'))
        .toContain('<img src="/assets/logo.svg" alt="The logo" class="daff-article-image" loading="lazy" decoding="async">');
    });
  });
});
