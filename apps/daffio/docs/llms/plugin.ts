import * as path from 'node:path';

import {
  type DaffDocsPlugin,
  type DaffDocsRecord,
  daffDocsReadInput,
} from '@daffodil/docs-compiler';

import { linkLlms } from './link';

export interface LlmsOptions {
  /**
   * The text file, relative to the root.
   */
  source: string;
  /**
   * The origin of the site, without a trailing slash.
   */
  siteUrl: string;
  /**
   * The path of the file that is written, relative to the output folder.
   */
  output: string;
}

/**
 * Writes `llms.txt` from a text file.
 * Its links to docs are resolved in the link stage, the way the links of the docs are,
 * so a link that no doc resolves is reported with the dead links of the docs.
 */
export const llms = (options: LlmsOptions): DaffDocsPlugin => {
  const sourcePath = `/${options.source}`;
  // the file is not a page, so this record only says where its links are from
  const from: DaffDocsRecord = { collection: 'llms', type: 'llms', id: options.source, title: 'llms.txt', sourcePath };
  let linked: string | undefined;

  return {
    name: 'llms',
    cacheable: true,
    watch: (context) => [path.resolve(context.root, options.source)],
    link: (graph, context) => {
      const text = daffDocsReadInput(path.resolve(context.root, options.source));
      if (text === undefined) {
        throw new Error(`The llms.txt source ${options.source} does not exist`);
      }
      const result = linkLlms(text, (href) => context.resolveLink(href, from), options.siteUrl);
      result.dead.forEach((href) => context.deadLink(sourcePath, href));
      linked = result.text;

      return graph;
    },
    emit: () => linked === undefined ? [] : [{ path: options.output, content: linked }],
  };
};
