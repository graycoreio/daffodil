import type { DaffDocsPlugin } from '../../model/public_api';
import { daffDocsDescribeHtml } from '../../render/description';
import { stripParagraph } from '../long-description';
import type { DaffodilDocRecord } from '../record';

/**
 * Renders the long description of each component doc as inline markdown,
 * with the same link and symbol resolution as its contents.
 * A component doc without a description in its front matter is described by its long description,
 * since its contents don't have it.
 */
export const longDescription = (): DaffDocsPlugin => ({
  name: 'long-description',
  cacheable: true,
  link: (graph, context) => ({
    records: graph.records.map((record: DaffodilDocRecord) => {
      if (record.longDescriptionMarkdown === undefined) {
        return record;
      }
      // an empty description stays empty, it isn't rendered to an empty paragraph
      const rendered = record.longDescriptionMarkdown
        ? context.renderMarkdown(record.longDescriptionMarkdown, record)
        : record.longDescriptionMarkdown;
      const description = record.description ?? daffDocsDescribeHtml(rendered);
      return {
        ...record,
        longDescription: stripParagraph(rendered),
        ...description && { description },
      };
    }),
  }),
});
