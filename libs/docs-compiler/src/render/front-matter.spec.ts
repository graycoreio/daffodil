import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsParseFrontMatter } from './front-matter';

describe('daffDocsParseFrontMatter', () => {
  it('should return a file without front matter as it is', () => {
    expect(daffDocsParseFrontMatter('# Drivers\n\nText.\n', '/docs/guides/drivers.md')).toEqual({
      data: {},
      markdown: '# Drivers\n\nText.\n',
    });
  });

  it('should split the front matter from the markdown', () => {
    expect(daffDocsParseFrontMatter('---\ndescription: Connect a storefront to Magento.\n---\n\n# Drivers\n', '/docs/guides/drivers.md')).toEqual({
      data: { description: 'Connect a storefront to Magento.' },
      markdown: '\n# Drivers\n',
    });
  });

  it('should read Windows line endings', () => {
    expect(daffDocsParseFrontMatter('---\r\ndescription: Connect a storefront to Magento.\r\n---\r\n# Drivers\r\n', '/docs/guides/drivers.md')).toEqual({
      data: { description: 'Connect a storefront to Magento.' },
      markdown: '# Drivers\r\n',
    });
  });

  it('should read empty front matter', () => {
    expect(daffDocsParseFrontMatter('---\n---\n# Drivers\n', '/docs/guides/drivers.md')).toEqual({
      data: {},
      markdown: '# Drivers\n',
    });
  });

  it('should not end the front matter at dashes inside a value', () => {
    expect(daffDocsParseFrontMatter('---\ndescription: Magento --- and Shopify.\n---\n# Drivers\n', '/docs/guides/drivers.md').data).toEqual({
      description: 'Magento --- and Shopify.',
    });
  });

  it('should leave a thematic break below the title alone', () => {
    expect(daffDocsParseFrontMatter('# Drivers\n\n---\n\nText.\n\n---\n', '/docs/guides/drivers.md')).toEqual({
      data: {},
      markdown: '# Drivers\n\n---\n\nText.\n\n---\n',
    });
  });

  it('should fail for front matter that is not valid YAML', () => {
    expect(() => daffDocsParseFrontMatter('---\ndescription: "Text\n---\n# Drivers\n', '/docs/guides/drivers.md'))
      .toThrowError(/The front matter of \/docs\/guides\/drivers\.md is not valid YAML/);
  });

  it('should fail for front matter that is not a mapping', () => {
    expect(() => daffDocsParseFrontMatter('---\n- description\n---\n# Drivers\n', '/docs/guides/drivers.md'))
      .toThrowError('The front matter of /docs/guides/drivers.md needs to be a list of "key: value" lines.');
  });
});
