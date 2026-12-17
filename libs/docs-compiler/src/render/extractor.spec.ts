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
});
