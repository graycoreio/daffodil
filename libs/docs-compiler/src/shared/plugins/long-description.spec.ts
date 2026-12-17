import {
  describe,
  expect,
  it,
} from 'vitest';

import { longDescription } from './long-description';
import type { DaffDocsLinkContext } from '../../model/public_api';


describe('longDescription', () => {
  it('should render the long description inline', () => {
    const context: DaffDocsLinkContext = {
      config: { outDir: 'out', collections: []},
      root: '/repo',
      outDir: '/repo/out',
      warn: () => undefined,
      renderMarkdown: (markdown) => `<p>${markdown.toUpperCase()}</p>\n`,
      resolveLink: () => undefined,
      deadLink: () => undefined,
    };

    const graph = longDescription().link?.({
      records: [
        { collection: 'design', type: 'article', id: 'components/button', title: 'Button', longDescriptionMarkdown: 'buttons.' },
        { collection: 'design', type: 'article', id: 'components/empty', title: 'Empty', longDescriptionMarkdown: '' },
        { collection: 'design', type: 'article', id: 'README', title: 'Design' },
      ],
    }, context);

    expect(graph?.records.map((record) => record.longDescription)).toEqual(['BUTTONS.', '', undefined]);
  });
});
