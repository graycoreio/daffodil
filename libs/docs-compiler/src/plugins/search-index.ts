import type {
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../model/public_api';

export interface DaffDocsSearchIndexOptions {
  /**
   * The names of the collections whose records are indexed. Defaults to all.
   */
  collections?: Array<string>;
  /**
   * The path of a record's index file, relative to the output folder.
   */
  output: (record: DaffDocsRecord) => string;
  /**
   * What is written for a record. Defaults to its id, title, path and contents.
   */
  index?: (record: DaffDocsRecord) => unknown;
}

const defaultIndex = (record: DaffDocsRecord): unknown => ({
  id: record.id,
  title: record.title,
  path: record.path,
  contents: record.contents ?? '',
});

/**
 * Writes a small JSON file for every page, for a search service to index.
 */
export const daffDocsSearchIndex = (options: DaffDocsSearchIndexOptions): DaffDocsPlugin => ({
  name: 'search-index',
  cacheable: true,
  emit: (graph) => {
    const index = options.index ?? defaultIndex;

    return graph.records
      .filter((record) => !!record.path && !!record.outputPath)
      .filter((record) => !options.collections || options.collections.includes(record.collection))
      .map((record) => ({
        path: options.output(record),
        content: JSON.stringify(index(record)),
      }));
  },
});
