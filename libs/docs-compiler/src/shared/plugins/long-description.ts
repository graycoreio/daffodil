import type { DaffDocsPlugin } from '../../model/public_api';
import { stripParagraph } from '../long-description';
import type { DaffodilDocRecord } from '../record';

/**
 * Renders the long description of each component doc as inline markdown,
 * with the same link and symbol resolution as its contents.
 */
export const longDescription = (): DaffDocsPlugin => ({
  name: 'long-description',
  cacheable: true,
  link: (graph, context) => ({
    records: graph.records.map((record: DaffodilDocRecord) => record.longDescriptionMarkdown === undefined
      ? record
      : {
        ...record,
        // an empty description stays empty, it isn't rendered to an empty paragraph
        longDescription: record.longDescriptionMarkdown
          ? stripParagraph(context.renderMarkdown(record.longDescriptionMarkdown, record))
          : record.longDescriptionMarkdown,
      }),
  }),
});
