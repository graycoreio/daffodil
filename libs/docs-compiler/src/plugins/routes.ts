import type { DaffDocsPlugin } from '../model/public_api';

export interface DaffDocsRoutesOptions {
  /**
   * The path of the routes file, relative to the output folder.
   */
  output: string;
  /**
   * More routes, listed before the pages.
   */
  extra?: () => Array<string>;
}

/**
 * Writes a text file with the URL path of every page, one per line.
 * A site can use it to know which pages to prerender.
 */
export const daffDocsRoutes = (options: DaffDocsRoutesOptions): DaffDocsPlugin => ({
  name: 'routes',
  cacheable: true,
  emit: (graph) => {
    const routes = new Set([
      ...(options.extra?.() ?? []),
      ...graph.records
        .filter((record) => !!record.path && !!record.outputPath)
        .map((record) => <string>record.path),
    ]);

    return [{
      path: options.output,
      content: `${Array.from(routes).join('\n')}\n`,
    }];
  },
});
