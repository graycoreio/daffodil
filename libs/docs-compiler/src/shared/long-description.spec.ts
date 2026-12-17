import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  extractLongDescription,
  stripParagraph,
} from './long-description';

describe('extractLongDescription', () => {
  it('should pull out the first line after the title', () => {
    const result = extractLongDescription('# Button\n\nButtons make actions apparent.\n\n## Overview\n', '/libs/design/button/README.md');

    expect(result).toEqual({
      longDescription: 'Buttons make actions apparent.',
      markdown: '## Overview\n',
    });
  });

  it('should throw for a file without a title', () => {
    expect(() => extractLongDescription('Buttons.', '/libs/design/button/README.md')).toThrowError(/button\/README\.md/);
  });
});

describe('stripParagraph', () => {
  it('should remove the wrapping paragraph', () => {
    expect(stripParagraph('<p>Use <code>&lt;img&gt;</code>.</p>\n')).toEqual('Use <code>&lt;img&gt;</code>.');
  });
});
