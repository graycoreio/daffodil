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

  it('should describe a component doc by its long description unless its front matter has a description', () => {
    const context: DaffDocsLinkContext = {
      config: { outDir: 'out', collections: []},
      root: '/repo',
      outDir: '/repo/out',
      warn: () => undefined,
      renderMarkdown: (markdown) => `<p>${markdown.replace(/`(.*?)`/g, '<code>$1</code>')}</p>\n`,
      resolveLink: () => undefined,
      deadLink: () => undefined,
    };

    const graph = longDescription().link?.({
      records: [
        { collection: 'design', type: 'article', id: 'components/button', title: 'Button', longDescriptionMarkdown: 'Buttons run an `action`.' },
        { collection: 'design', type: 'article', id: 'components/card', title: 'Card', longDescriptionMarkdown: 'Cards group content.', description: 'An Angular card component.' },
        { collection: 'design', type: 'article', id: 'components/empty', title: 'Empty', longDescriptionMarkdown: '' },
      ],
    }, context);

    expect(graph?.records.map((record) => record.description)).toEqual(['Buttons run an action.', 'An Angular card component.', undefined]);
  });
});
