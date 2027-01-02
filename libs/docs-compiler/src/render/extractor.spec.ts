import {
  describe,
  expect,
  it,
} from 'vitest';

import { DAFF_DOCS_MARKDOWN_EXTRACTOR } from './extractor';

describe('DAFF_DOCS_MARKDOWN_EXTRACTOR', () => {
  it('should handle markdown files', () => {
    expect(DAFF_DOCS_MARKDOWN_EXTRACTOR.test('/docs/guides/drivers.md')).toBe(true);
    expect(DAFF_DOCS_MARKDOWN_EXTRACTOR.test('/docs/guides/index.json')).toBe(false);
  });

  it('should turn a file into a record', () => {
    const records = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/essentials/drivers.md',
      relativePath: 'essentials/drivers.md',
      content: '# Drivers\n\nText.\n\n## Overview\n',
    });

    expect(records).toEqual([{
      collection: 'guides',
      type: 'article',
      id: 'essentials/drivers',
      title: 'Drivers',
      path: '/guides/essentials/drivers',
      outputPath: 'guides/essentials/drivers.json',
      sourcePath: '/docs/guides/essentials/drivers.md',
      relativePath: 'essentials/drivers.md',
      aliases: ['/docs/guides/essentials/drivers.md'],
      markdown: '# Drivers\n\nText.\n\n## Overview\n',
      tableOfContents: [
        { content: 'Drivers', slug: 'drivers', lvl: 1 },
        { content: 'Overview', slug: 'overview', lvl: 2 },
      ],
    }]);
  });

  it('should give a README the id of its folder', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'packages',
      type: 'article',
      path: '/libs/cart/README.md',
      relativePath: 'cart/README.md',
      content: '# @daffodil/cart\n',
    });

    expect(record.id).toEqual('cart');
    expect(record.path).toEqual('/packages/cart');
  });

  it('should keep the id of a README at the base of the collection', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'design',
      type: 'article',
      path: '/libs/design/README.md',
      relativePath: 'README.md',
      content: '# @daffodil/design\n',
    });

    expect(record.id).toEqual('README');
    expect(record.path).toEqual('/design/README');
    expect(record.outputPath).toEqual('design/r_e_a_d_m_e_.json');
  });

  it('should place a page of a collection named after a URL path at that path', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: '/docs/guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: '# Drivers\n',
    });

    expect(record.path).toEqual('/docs/guides/drivers');
    expect(record.outputPath).toEqual('docs/guides/drivers.json');
  });

  it('should fail for a file without a title', () => {
    expect(() => DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: 'Text.\n',
    })).toThrowError('/docs/guides/drivers.md is missing a title');
  });

  it('should read the description from the front matter and remove the front matter from the markdown', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: '---\ndescription: >-\n  Connect an Angular storefront\n  to Magento or Shopify.\n---\n\n# Drivers\n\nText.\n',
    });

    expect(record.description).toEqual('Connect an Angular storefront to Magento or Shopify.');
    expect(record.title).toEqual('Drivers');
    expect(record.markdown).toEqual('\n# Drivers\n\nText.\n');
    expect(record.tableOfContents).toEqual([{ content: 'Drivers', slug: 'drivers', lvl: 1 }]);
  });

  it('should read the title of the front matter as the meta title and keep the heading as the title', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/magento.md',
      relativePath: 'magento.md',
      content: '---\ntitle: Magento driver for Angular storefronts\n---\n\n# Magento\n\nText.\n',
    });

    expect(record.metaTitle).toEqual('Magento driver for Angular storefronts');
    expect(record.title).toEqual('Magento');
    expect(record.markdown).toEqual('\n# Magento\n\nText.\n');
  });

  it('should leave out the meta title of a file without a title in its front matter', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/magento.md',
      relativePath: 'magento.md',
      content: '---\ndescription: Connect an Angular storefront to Magento.\n---\n\n# Magento\n',
    });

    expect(record).not.toHaveProperty('metaTitle');
  });

  it('should fail for a title of the front matter that is not text', () => {
    expect(() => DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/magento.md',
      relativePath: 'magento.md',
      content: '---\ntitle: 42\n---\n# Magento\n',
    })).toThrowError('The "title" in the front matter of /docs/guides/magento.md needs to be text.');
  });

  it('should fail for a field of the front matter that it does not know', () => {
    expect(() => DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: '---\ndesciption: Connect a storefront.\n---\n# Drivers\n',
    })).toThrowError('The front matter of /docs/guides/drivers.md has "desciption", but only "title", "description" can be set.');
  });

  it('should fail for a description that is not text', () => {
    expect(() => DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: '---\ndescription: 42\n---\n# Drivers\n',
    })).toThrowError('The "description" in the front matter of /docs/guides/drivers.md needs to be text.');
  });

  it('should fail for a description that is longer than a search engine shows', () => {
    expect(() => DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: `---\ndescription: ${'a'.repeat(161)}\n---\n# Drivers\n`,
    })).toThrowError('The "description" in the front matter of /docs/guides/drivers.md is 161 characters long. Shorten it to at most 160, since search engines cut off the rest.');
  });

  it('should accept a description of the longest length', () => {
    const [record] = DAFF_DOCS_MARKDOWN_EXTRACTOR.extract({
      collection: 'guides',
      type: 'article',
      path: '/docs/guides/drivers.md',
      relativePath: 'drivers.md',
      content: `---\ndescription: ${'a'.repeat(160)}\n---\n# Drivers\n`,
    });

    expect(record.description).toEqual('a'.repeat(160));
  });
});
