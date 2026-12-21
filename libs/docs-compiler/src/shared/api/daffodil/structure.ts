
import type {
  ApiDoc,
  ApiPipelineConfig,
  ComponentPage,
} from './config';
import type { ApiLinkState } from './links';
import {
  EXPORT_DOC_TYPES,
  PAGE_DOC_TYPES,
} from './read';
import { slugify } from './slugify';
import { DaffDocsApiType } from '../../../contract';

/**
 * Returns the id of the nearest package above a package, if any.
 * A package can sit below a folder that is not a package, such as `driver/magento/2.4.7` below `driver`.
 */
const nearestPackage = (id: string, ids: ReadonlySet<string>): string | undefined => {
  const segments = id.split('/').slice(0, -1);
  while (segments.length > 0) {
    const ancestor = segments.join('/');
    if (ids.has(ancestor)) {
      return ancestor;
    }
    segments.pop();
  }
  return undefined;
};

/**
 * Adds the subpackages of each package to its exports, and makes each package the parent of its exports.
 * A subpackage belongs to the nearest package above it.
 */
export const addSubpackageExports = (docs: ReadonlyArray<ApiDoc>): void => {
  const packages = docs.filter((doc) => doc.docType === DaffDocsApiType.PACKAGE);
  const ids = new Set<string>(packages.map((doc) => doc.id));
  const subpackages = new Map<string, Array<ApiDoc>>();
  packages.forEach((doc) => {
    const parent = nearestPackage(doc.id, ids);
    if (parent !== undefined) {
      subpackages.set(parent, [...subpackages.get(parent) ?? [], doc]);
    }
  });
  packages.forEach((doc) => {
    doc.exports.push(...subpackages.get(doc.id) ?? []);
    doc.exports.forEach((sub: ApiDoc) => {
      sub.parent = doc;
    });
  });
};

interface Breadcrumb {
  label: string;
  path: string;
}

const truncateLabel = (label: string, parent: string | undefined): string => label.replace(`${parent}/`, '');

const getParents = (doc: ApiDoc): Array<ApiDoc> => doc.parent ? [...getParents(doc.parent), doc.parent] : [];

/**
 * Returns the breadcrumbs of an API doc: the folders of its tree, then its packages.
 */
const getBreadcrumbs = (doc: ApiDoc, folders: ReadonlyArray<Breadcrumb>): Array<Breadcrumb> => {
  const breadcrumbs: Array<Breadcrumb> = [...folders];

  if (!PAGE_DOC_TYPES.includes(doc.docType)) {
    throw new Error(`${doc.id} is not an API doc`);
  }
  if (doc.parent) {
    const parents = getParents(doc);
    breadcrumbs.push(
      ...parents.map((parent, i) => ({
        label: truncateLabel(parent.name, parents[i - 1]?.name),
        path: parent.path,
      })),
      {
        label: truncateLabel(doc.name, parents[parents.length - 1].name),
        path: doc.path,
      },
    );
  } else {
    breadcrumbs.push({ label: doc.name, path: doc.path });
  }
  return breadcrumbs;
};

/**
 * Adds breadcrumbs to the export and package docs. Other docs get none.
 */
export const addBreadcrumbs = (docs: ReadonlyArray<ApiDoc>, config: ApiPipelineConfig): void => {
  const docTypes = [...EXPORT_DOC_TYPES, DaffDocsApiType.PACKAGE];
  const folders = config.breadcrumbs();
  docs.forEach((doc) => {
    doc.breadcrumbs = docTypes.includes(doc.docType) ? getBreadcrumbs(doc, folders) : [];
  });
};

/**
 * Returns the key of the package that exports a doc, such as `cart` or `cart/testing`: its id up to the last `src` folder.
 */
const packageKey = (doc: ApiDoc): string => {
  const m = doc.id.match(/(.*)\/src/);
  if (!m) {
    throw new Error(`Cannot determine package for ${doc.id}`);
  }
  return m[1];
};

/**
 * Records the page of every doc by name and the docs of every package.
 *
 * A doc of a pipeline whose docs are not pages is shown on the component page of the component folder that holds its file.
 * Its `path` becomes that page, with the API tab and the doc's heading, and it is the doc's canonical page.
 * A doc that no component page shows has no `path`, so links to it are left out.
 * Package docs of such a pipeline have no page either.
 *
 * @param componentPage returns the component page of a source file, for the pipelines whose docs are not pages.
 */
export const collectLinkableSymbols = (
  docs: ReadonlyArray<ApiDoc>,
  config: ApiPipelineConfig,
  links: ApiLinkState,
  componentPage: (file: string) => ComponentPage | undefined,
): void => {
  docs.forEach((doc) => {
    if (doc.docType === DaffDocsApiType.PACKAGE) {
      if (config.pages) {
        links.symbols.set(doc.name, doc.path);
      } else {
        doc.path = undefined;
      }
      return;
    }
    if (config.pages) {
      links.symbols.set(doc.name, doc.path);
      const key = packageKey(doc);
      links.packages.set(key, [...links.packages.get(key) ?? [], doc]);
      return;
    }
    const page = componentPage(doc.fileInfo.filePath);
    doc.path = page && `${page.path}?tab=api-tab#${slugify(doc.name)}`;
    if (page) {
      links.canonical.set(doc.name, doc.path);
      links.packages.set(page.key, [...links.packages.get(page.key) ?? [], doc]);
    }
  });
};

/**
 * Adds the examples of the `@example` tags, and a table of contents that lists them.
 */
export const addExamples = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      doc.examples = doc.tags.tagsByName.get('example')?.map((example: ApiDoc, i: number) => ({
        id: slugify(`${doc.name}-example-${i}`),
        caption: example.caption,
        body: example.body,
      })) || [];
      doc.tableOfContents = doc.examples.length > 0
        ? [
          { content: 'Examples', lvl: 2, slug: 'examples' },
          ...doc.examples.map((example: ApiDoc) => ({ content: example.caption, lvl: 3, slug: example.id })),
        ]
        : [];
    }
  });
};

/**
 * Adds the name of the package that exports each doc.
 * Every export is in the exports of the package of its entry point, which `addSubpackageExports` made its parent,
 * and the package has the name from its `package.json`.
 */
export const addPackage = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      doc.package = doc.parent.name;
    }
  });
};
