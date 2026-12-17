
import type {
  ApiDoc,
  ApiPipelineConfig,
} from './config';
import type { ApiLinkState } from './links';
import { EXPORT_DOC_TYPES } from './read';
import type {
  ApiDocContents,
  ApiFileContents,
  ApiFileSerializer,
  ApiSearchIndexer,
} from './serializers';
import {
  DaffApiDocPageField,
  DaffDoc,
  DaffDocsApiType,
  DaffDocType,
  DaffEmbeddedApiDoc,
} from '../../../contract';
import { daffDocsGetSearchEntryPath } from '../../search-entry-path';

/**
 * A file that an API pipeline writes.
 */
export interface ApiOutputFile {
  /**
   * The path relative to the output folder.
   */
  path: string;
  content: string;
  /**
   * The doc that the file is written for. Search index files are written for the doc they index.
   */
  doc: ApiDoc;
}

const defaultSerializer = (doc: ApiDoc, projectRoot: string): ApiDocContents<DaffDoc> => ({
  id: doc.path,
  kind: doc.kind,
  title: doc.title || doc.vFile?.title || doc.name || '',
  contents: doc.renderedContent || doc.contents || '',
  tableOfContents: doc.tableOfContents,
  breadcrumbs: doc.breadcrumbs || [],
  path: doc.path || '',
  sourcePath: doc.fileInfo.filePath?.replace(projectRoot, '') || '',
});

/**
 * Prepares the rendered content that the default serializer writes, like the rendering stage of Dgeni.
 *
 * @param replaceInlineTags replaces the inline tags of a text.
 */
export const renderContent = (docs: ReadonlyArray<ApiDoc>, replaceInlineTags: (text: string, doc: ApiDoc) => string): void => {
  docs.forEach((doc) => {
    doc.renderedContent ??= '';
  });
  docs.forEach((doc) => {
    doc.renderedContent = doc.renderedContent.replace(/\/&amp;#42;/g, '/*').replace(/&amp;#42;\//g, '*/');
  });
  docs.forEach((doc) => {
    if (doc.renderedContent) {
      doc.renderedContent = replaceInlineTags(doc.renderedContent, doc);
    }
  });
};

/**
 * The page type of an API doc that has a page.
 */
const pageType = (doc: ApiDoc): DaffDocType.API | DaffDocType.API_PACKAGE | undefined => {
  if (doc.docType === DaffDocsApiType.PACKAGE) {
    return DaffDocType.API_PACKAGE;
  }
  return EXPORT_DOC_TYPES.includes(doc.docType) ? DaffDocType.API : undefined;
};

/**
 * The fields of an API doc that a component page does not need, since the doc has no page of its own.
 */
const PAGE_FIELDS: ReadonlyArray<DaffApiDocPageField> = ['id', 'type', 'path', 'title', 'breadcrumbs', 'kind', 'tableOfContents'];

/**
 * Returns an API doc as a component page embeds it, without the fields of a page.
 */
export const embeddedApiDoc = (serialized: object): DaffEmbeddedApiDoc => <DaffEmbeddedApiDoc>Object.fromEntries(
  Object.entries(serialized).filter(([key]) => !(<ReadonlyArray<string>>PAGE_FIELDS).includes(key)),
);

/**
 * Serializes each doc that has an output path, and the search index entry of each doc that has an indexer.
 * The docs that are pages get their `type`.
 *
 * The docs of a pipeline whose docs are not pages get no file and no search entry.
 * Each export doc keeps what a component page embeds in `embedded` instead.
 */
export const convertToJson = (docs: ReadonlyArray<ApiDoc>, config: ApiPipelineConfig, projectRoot: string): Array<ApiOutputFile> =>
  docs.flatMap((doc) => {
    const files: Array<ApiOutputFile> = [];
    // the roles, packages and nav list set these on the untyped docs
    const serializer: ApiFileSerializer | undefined = doc.serializer;
    const indexer: ApiSearchIndexer | undefined = doc.indexer;
    const serialized = serializer ? serializer(doc) : defaultSerializer(doc, projectRoot);
    if (!config.pages) {
      if (EXPORT_DOC_TYPES.includes(doc.docType)) {
        doc.embedded = embeddedApiDoc(serialized);
      }
      return files;
    }
    if (indexer) {
      const { doc: entry, extraIndices } = indexer(doc);
      [entry, ...extraIndices].forEach((indexed) => {
        files.push({
          path: daffDocsGetSearchEntryPath(indexed.id),
          content: JSON.stringify(indexed),
          doc,
        });
      });
    }
    if (doc.outputPath) {
      const type = pageType(doc);
      const contents = <ApiFileContents>{ ...serialized, ...type && { type }};
      files.push({
        path: doc.outputPath,
        content: JSON.stringify(contents, null, 2),
        doc,
      });
    }
    return files;
  });

/**
 * Returns the URL paths of the export and package pages, in order.
 */
export const collectRoutablePaths = (docs: ReadonlyArray<ApiDoc>, links: ApiLinkState): void => {
  const docTypes = [...EXPORT_DOC_TYPES, DaffDocsApiType.PACKAGE, 'module'];
  links.routes.push(...docs
    .filter((doc) => docTypes.includes(doc.docType))
    .map((doc) => doc.path));
};
