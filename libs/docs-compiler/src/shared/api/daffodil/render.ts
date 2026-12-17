import hljs from 'highlight.js';
import typescript from 'highlight.js/lib/languages/typescript';

import type { ApiDoc } from './config';
import type {
  AliasMap,
  ApiLinkState,
} from './links';
import { EXPORT_DOC_TYPES } from './read';
import {
  type ApiFileSerializer,
  htmlEncodeBrackets,
} from './serializers';
import { slugify } from './slugify';
import { isPublic } from './tags';
import {
  type DaffApiNavDoc,
  type DaffApiNavPackageDoc,
  type DaffDocsGenericNavList,
  DaffDocsApiType,
} from '../../../contract';
import {
  daffDocsCreateMarkdownRenderer,
  type DaffDocsMarkdownRenderer,
} from '../../../render/render';
import { sortByRole } from '../roles/sort';

hljs.registerLanguage('typescript', typescript);

/**
 * Creates the markdown renderer of a pipeline.
 * Symbols resolve to what the pipelines have collected when the markdown is rendered.
 * A link resolves to the API doc with the alias. Any other link, such as a link to a guide by its source file,
 * is kept as written and added to the unresolved links of `links`, since the pages it could point at are not known yet.
 */
export const createApiMarkdownRenderer = (aliasMap: AliasMap, links: ApiLinkState): DaffDocsMarkdownRenderer =>
  daffDocsCreateMarkdownRenderer({
    symbol: (name) => links.resolve(name),
    link: (href) => aliasMap.getDocs(href)[0]?.path || undefined,
    deadLink: (href) => {
      links.unresolvedLinks.add(href);
    },
  });

/**
 * Renders the descriptions, examples and source blocks of the export docs, and adds their slugs.
 */
export const renderMarkdown = (docs: ReadonlyArray<ApiDoc>, render: DaffDocsMarkdownRenderer): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      const docPath = doc.path || undefined;
      doc.description = render(typeof doc.description === 'undefined' ? doc.content : doc.description, docPath);
      if (doc.examples) {
        doc.examples = doc.examples.map((example: ApiDoc) => ({
          ...example,
          body: render(example.body, docPath),
        }));
      }
      doc.slug = slugify(doc.name || doc.title);
      if (doc.sourceApiBlock) {
        doc.sourceApiBlock = render(`\`\`\`ts\n${doc.sourceApiBlock}\n\`\`\``);
      }
    }
  });
};

/**
 * Replaces angle brackets in the types of members with HTML entities.
 */
export const makeTypesHtmlCompatible = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    doc.members?.forEach((member: ApiDoc) => {
      member.type = htmlEncodeBrackets(member.type);
    });
  });
};

/**
 * An item of the API navigation: a package, or an export of a package.
 */
type ApiNavItem = DaffDocsGenericNavList<DaffApiNavDoc | DaffApiNavPackageDoc>;

/**
 * The navigation item of a package, which lists its public exports.
 */
type ApiPackageNavItem = DaffApiNavPackageDoc & {
  children: Array<ApiNavItem>;
};

const getExportInfo = (doc: ApiDoc): ApiNavItem => ({
  id: doc.id,
  title: doc.name,
  path: doc.path,
  docType: ['let', 'var'].includes(doc.docType) ? DaffDocsApiType.CONST : doc.docType,
  role: doc.role,
  deprecated: doc.deprecated,
  children: doc.docType === DaffDocsApiType.PACKAGE ? doc.exports.map(getExportInfo) : [],
});

/**
 * Returns a package and its public exports in the order of their roles, for navigation.
 */
export const getPackageInfo = (doc: ApiDoc): ApiPackageNavItem => ({
  ...getExportInfo(doc),
  title: doc.name,
  description: doc.description,
  docType: DaffDocsApiType.PACKAGE,
  children: sortByRole<ApiDoc>(doc.exports.filter(isPublic))
    .map((child) => child.docType === DaffDocsApiType.PACKAGE ? getPackageInfo(child) : getExportInfo(child)),
});

/**
 * Adds the title and the public exports of each package to its doc.
 */
export const addPackageExports = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    if (doc.docType === DaffDocsApiType.PACKAGE) {
      Object.assign(doc, getPackageInfo(doc));
    }
  });
};

/**
 * Adds a highlighted import statement to each export doc.
 */
export const addImportExamples = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      doc.importExample = `<code>${hljs.highlight(`import { ${doc.name} } from '${doc.parent.name}'`, { language: 'typescript' }).value}</code>`;
    }
  });
};

/**
 * Replaces the inline tags, like `{@link}`, in the description of each doc.
 * A doc without a description takes its content.
 */
export const processInlineTags = (docs: ReadonlyArray<ApiDoc>, replace: (text: string, doc: ApiDoc) => string): void => {
  docs.forEach((doc) => {
    doc.renderedContent = doc.description ?? doc.content ?? '';
  });
  docs.forEach((doc) => {
    if (doc.renderedContent) {
      doc.renderedContent = replace(doc.renderedContent, doc);
    }
  });
  docs.forEach((doc) => {
    doc.description = doc.renderedContent;
  });
};

const comparePackage = (aDoc: ApiDoc, bDoc: ApiDoc): number => {
  const a = aDoc.name.split('/');
  const b = bDoc.name.split('/');
  const size = Math.max(a.length, b.length);
  const aSegments = a.concat(Array(size - a.length).fill(''));
  const bSegments = b.concat(Array(size - b.length).fill(''));
  return aSegments.reduce((acc: number, segment: string, i: number) => {
    if (acc !== 0) {
      return acc;
    }
    if (segment < bSegments[i]) {
      return -1;
    }
    return segment > bSegments[i] ? 1 : 0;
  }, 0);
};

/**
 * Creates the doc that lists the top level packages and their exports.
 */
export const createNavList = (docs: ReadonlyArray<ApiDoc>, outputFolder: string, serializer: ApiFileSerializer): ApiDoc => ({
  id: '',
  title: '',
  path: `${outputFolder}/index.json`,
  docType: 'navigation-list',
  children: docs
    .filter((doc) => doc.docType === DaffDocsApiType.PACKAGE && doc.depth === 0)
    .sort(comparePackage)
    .map(getPackageInfo),
  serializer,
  outputPath: `${outputFolder}/index.json`,
});
