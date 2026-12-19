import { createHash } from 'node:crypto';
import * as path from 'node:path';
import * as typescript from 'typescript';

import {
  daffDocsGetAssetPath,
  type DaffEmbeddedApiDoc,
} from '../../contract';
import type { DaffodilDocRecord } from '../record';
import type {
  ApiPipelineConfig,
  ComponentLibrary,
} from './daffodil/config';
import type { ApiLinkState } from './daffodil/links';
import type { ApiOutputFile } from './daffodil/output';
import {
  type ApiPipelineGroupResult,
  runApiPipelines,
} from './daffodil/run';
import { resolveApiLinks } from './resolve-links';
import { sortByRole } from './roles/sort';
import { haveSourcesChanged } from './source-times';
import type { TsModule } from './ts/typescript';
import type {
  DaffDocsContext,
  DaffDocsGraph,
  DaffDocsOutputFile,
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../../model/public_api';
import { ogImagePath } from '../../og/image-path';

/**
 * The collection of the API records.
 */
export const API_COLLECTION = 'api';

/**
 * A record for a file of the API docs: a page, a package, or a list of packages.
 */
export interface ApiRecord extends DaffDocsRecord {
  /**
   * The files that are written for the record: the record's own file and its search index entry.
   */
  apiFiles: Array<DaffDocsOutputFile>;
}

/**
 * Returns the files of an API record, with the path of its Open Graph image on its page if the config renders images.
 */
const apiFilesWithImage = (record: ApiRecord, openGraph: boolean): Array<DaffDocsOutputFile> => {
  if (!openGraph || !record.path) {
    return record.apiFiles;
  }
  const pageFile = daffDocsGetAssetPath(record.path);
  return record.apiFiles.map((file) => {
    if (file.path !== pageFile) {
      return file;
    }
    const page = JSON.parse(file.content);
    const image = ogImagePath(page);
    return image ? { ...file, content: JSON.stringify({ ...page, og: { image }}, null, 2) } : file;
  });
};

/**
 * Creates a record for each page file, with the search index files of the same doc.
 */
export const apiRecords = (files: ReadonlyArray<ApiOutputFile>): Array<ApiRecord> => {
  const byDoc = new Map<object, Array<ApiOutputFile>>();
  files.forEach((file) => {
    byDoc.set(file.doc, [...byDoc.get(file.doc) ?? [], file]);
  });
  return Array.from(byDoc.values()).map((docFiles) => {
    const doc = docFiles[0].doc;
    return {
      collection: API_COLLECTION,
      type: doc.docType,
      id: path.posix.normalize(<string>doc.outputPath),
      title: doc.name ?? '',
      ...doc.path && doc.docType !== 'navigation-list' ? { path: doc.path } : {},
      apiFiles: docFiles.map((file) => ({ path: path.posix.normalize(file.path), content: file.content })),
    };
  });
};

/**
 * Groups API docs by role, in the order of the roles. Within a role, the docs keep their order.
 */
const groupByRole = (docs: ReadonlyArray<DaffEmbeddedApiDoc>): Record<string, Array<DaffEmbeddedApiDoc>> =>
  sortByRole(docs).reduce<Record<string, Array<DaffEmbeddedApiDoc>>>((acc, doc) => {
    acc[doc.role] = [...acc[doc.role] ?? [], doc];
    return acc;
  }, {});

/**
 * Embeds in each component doc the API docs that its package exports, grouped by role, as `api`.
 */
export const addApiDocs = (graph: DaffDocsGraph, packages: ReadonlyMap<string, ReadonlyArray<DaffEmbeddedApiDoc>>): DaffDocsGraph => ({
  records: graph.records.map((record: DaffodilDocRecord) => {
    const docs = record.apiPackage ? packages.get(record.apiPackage) : undefined;
    return docs ? { ...record, api: groupByRole(docs) } : record;
  }),
});

interface ApiState {
  groups: Array<ApiPipelineGroupResult>;
  records: Array<ApiRecord>;
  links: ApiLinkState;
  embedded: Map<string, Array<DaffEmbeddedApiDoc>>;
  key: string;
}

/**
 * The API docs plugin, which every source that reads API docs adds.
 */
export interface ApiDocsPlugin extends DaffDocsPlugin {
  /**
   * Adds a set of packages to document. Call it while the sources are set up, before the first build.
   */
  addPipeline: (config: ApiPipelineConfig) => void;
  /**
   * Adds a component library whose pages show the docs of a set of packages that are not pages.
   */
  addLibrary: (library: ComponentLibrary) => void;
  /**
   * The routes of the API pages, in order. Read them after the build's setup.
   */
  routes: () => Array<string>;
}

/**
 * Generates the API docs from the TypeScript sources of the packages,
 * links symbols in other docs to their API pages, and embeds the API docs of each component's package in its doc.
 * Links in the API docs to other docs, such as guides, are resolved against the pages of the build, see {@link resolveApiLinks}.
 * The API docs of component libraries have no file of their own. A link to one of them points at its component page.
 *
 * The sources are read again only when one of them changed, or when a component README that they are shown on
 * appeared or went away, and then only by the pipelines whose docs that can change.
 *
 * @param ts the TypeScript module that reads the sources. Defaults to the one of the workspace.
 */
export const apiDocs = (ts: TsModule = typescript): ApiDocsPlugin => {
  const configs: Array<ApiPipelineConfig> = [];
  const libraries: Array<ComponentLibrary> = [];
  let state: ApiState | undefined;

  const loaded = (): ApiState => {
    if (!state) {
      throw new Error('The API docs are generated in the setup of a build');
    }
    return state;
  };

  const generate = (context: DaffDocsContext): ApiState => {
    const root = context.root.replaceAll('\\', '/');
    const { groups, links, embedded } = runApiPipelines(ts, configs, libraries, root, state?.groups);
    return {
      groups,
      records: groups.flatMap((group) => apiRecords(group.files)),
      links,
      embedded,
      key: createHash('sha1').update(links.symbolsKey()).digest('hex'),
    };
  };

  return {
    name: 'api-docs',
    cacheable: true,
    addPipeline: (config) => {
      configs.push(config);
    },
    addLibrary: (library) => {
      libraries.push(library);
    },
    setup: (context) => {
      if (!state || state.groups.some(({ times }) => haveSourcesChanged(times))) {
        state = generate(context);
      }
    },
    watch: (context) => Array.from(new Map(loaded().groups.flatMap(({ times }) => Array.from(times))))
      .filter(([, mtimeMs]) => mtimeMs >= 0)
      .map(([file]) => path.relative(context.root, file)),
    derive: () => loaded().records,
    resolve: {
      symbol: (name) => loaded().links.resolve(name),
      key: () => loaded().key,
    },
    link: (graph, context) => resolveApiLinks(
      addApiDocs(graph, loaded().embedded),
      loaded().links.unresolvedLinks,
      context,
      (record) => record.collection === API_COLLECTION,
      { names: loaded().links.unresolvedSymbols, resolve: (name) => loaded().links.resolve(name) },
    ),
    emit: (graph, context) => graph.records
      .filter((record) => record.collection === API_COLLECTION)
      .flatMap((record) => apiFilesWithImage(<ApiRecord>record, !!context.config.openGraph)),
    routes: () => loaded().links.routes,
  };
};
