import {
  checkAbsent,
  checkOneOf,
  checkSameValue,
  checkShape,
  checkUrlPath,
  type Shape,
} from './shape';
import type {
  DaffDesignGuideNavDoc,
  DaffDocsDesignExample,
  DaffDocsDesignExampleFile,
  DaffPackageGuideDoc,
} from '../../src/builders/angular-components/contract';
import { sourceExampleIds } from '../../src/builders/angular-components/examples/references';
import {
  DaffApiConstant,
  DaffApiDocPageField,
  DaffApiDirective,
  DaffApiDirectiveInputDoc,
  DaffApiDocBase,
  DaffApiPackageDoc,
  DaffApiService,
  DaffApiType,
  DaffArticleDoc,
  DaffBreadcrumb,
  DaffDocExample,
  DaffDocKind,
  DaffDocOpenGraph,
  DaffDocsApiClass,
  DaffDocsApiClassProperty,
  DaffDocsTsDecorator,
  DaffDocsApiFunction,
  DaffDocsApiFunctionParam,
  DaffDocsApiHeritageInfo,
  DaffDocsApiHostDirective,
  DaffDocsApiHostDirectiveInheritedField,
  DaffDocsApiRef,
  DaffDocsApiRole,
  DaffDocsApiType,
  DaffDocsApiTypeMethod,
  DaffDocsApiTypeProperty,
  DaffDocsGenericNavList,
  DaffDocsNavIndex,
  DaffDocsSearchEntry,
  DaffDocTableOfContentsEntry,
  DaffDocType,
} from '../../src/contract';
import type {
  ApiDocContents,
  ApiNavListContents,
  ApiSearchEntry,
} from '../../src/shared/api/daffodil/serializers';
import { daffDocsGetSearchEntryPath } from '../../src/shared/search-entry-path';

/**
 * The kinds of the markdown page docs.
 */
const PAGE_KINDS: ReadonlyArray<string> = [DaffDocKind.GUIDE, DaffDocKind.EXPLANATION, DaffDocKind.PACKAGE, DaffDocKind.COMPONENT];

/**
 * The doc types of API export docs. Package docs have `package`.
 */
const EXPORT_DOC_TYPES: ReadonlyArray<string> = [
  DaffDocsApiType.CLASS,
  DaffDocsApiType.INTERFACE,
  DaffDocsApiType.TYPE_ALIAS,
  DaffDocsApiType.CONST,
  DaffDocsApiType.FUNCTION,
  DaffDocsApiType.ENUM,
];

const breadcrumbShape: Shape<DaffBreadcrumb> = {
  required: { label: 'string', path: 'string' },
  optional: {},
};

const tocEntryShape: Shape<DaffDocTableOfContentsEntry> = {
  required: { content: 'string', lvl: 'number', slug: 'string' },
  optional: {},
};

const openGraphShape: Shape<DaffDocOpenGraph> = {
  required: { image: 'string' },
  optional: {},
};

const articleDocShape: Shape<DaffArticleDoc> = {
  required: {
    id: 'string',
    type: 'string',
    title: 'string',
    breadcrumbs: 'array',
    path: 'string',
    sourcePath: 'string',
    contents: 'string',
    tableOfContents: 'array',
  },
  optional: { kind: 'string', og: 'object' },
  nested: { breadcrumbs: breadcrumbShape, tableOfContents: tocEntryShape },
};

const componentDocShape: Shape<DaffPackageGuideDoc> = {
  required: { ...articleDocShape.required, longDescription: 'string', api: 'object' },
  optional: { ...articleDocShape.optional, package: 'string', examples: 'object' },
  nested: articleDocShape.nested,
};

const navNodeShape: Shape<DaffDocsGenericNavList<DaffDesignGuideNavDoc>> = {
  required: { id: 'string', title: 'string', children: 'array' },
  optional: { path: 'string', description: 'string' },
};
navNodeShape.nested = { children: navNodeShape };

const navIndexShape: Shape<DaffDocsNavIndex<DaffDesignGuideNavDoc>> = {
  required: { children: 'array' },
  optional: {},
  nested: { children: navNodeShape },
};


const refShape: Shape<DaffDocsApiRef> = {
  required: { label: 'string', path: 'string' },
  optional: {},
};

const exampleShape: Shape<DaffDocExample> = {
  required: { id: 'string', caption: 'string', body: 'string' },
  optional: {},
};

const decoratorShape: Shape<DaffDocsTsDecorator> = {
  required: { name: 'string', isCallExpression: 'boolean' },
  optional: { arguments: 'array', argumentInfo: 'array' },
};

const heritageShape: Shape<DaffDocsApiHeritageInfo> = {
  required: { text: 'string' },
  optional: {},
};

const paramShape: Shape<DaffDocsApiFunctionParam> = {
  required: { name: 'string', isOptional: 'boolean', isRestParam: 'boolean', description: 'string' },
  optional: { defaultValue: 'string', type: 'string', anchor: 'string' },
};

const memberRequired = <const>{
  name: 'string',
  accessibility: 'string',
  aliases: 'array',
  isAbstract: 'boolean',
  isStatic: 'boolean',
  isReadonly: 'boolean',
  isOptional: 'boolean',
  isGetAccessor: 'boolean',
  isSetAccessor: 'boolean',
  anchor: 'string',
  decorators: 'array',
  description: 'string',
  type: 'string',
};

const propertyShape: Shape<DaffDocsApiTypeProperty> = {
  required: memberRequired,
  optional: { deprecated: 'string', inheritedFrom: 'object' },
  nested: { decorators: decoratorShape, inheritedFrom: refShape },
};

const classPropertyShape: Shape<DaffDocsApiClassProperty> = {
  required: memberRequired,
  optional: { deprecated: 'string', inheritedFrom: 'object', default: 'string' },
  nested: { decorators: decoratorShape, inheritedFrom: refShape },
};

const inputShape: Shape<DaffApiDirectiveInputDoc> = {
  required: { ...memberRequired, required: 'boolean' },
  optional: { deprecated: 'string', inheritedFrom: 'object', default: 'string' },
  nested: { decorators: decoratorShape, inheritedFrom: refShape },
};

const methodShape: Shape<DaffDocsApiTypeMethod> = {
  required: { ...memberRequired, typeParameters: 'string', parameterDocs: 'array' },
  optional: { deprecated: 'string', inheritedFrom: 'object' },
  nested: { decorators: decoratorShape, inheritedFrom: refShape, parameterDocs: paramShape },
};

const inheritedFieldShape: Shape<DaffDocsApiHostDirectiveInheritedField> = {
  required: { field: 'string' },
  optional: { parentField: 'string' },
};

const hostDirectiveShape: Shape<DaffDocsApiHostDirective> = {
  required: { directive: 'object', inputs: 'array', outputs: 'array' },
  optional: {},
  nested: { directive: refShape, inputs: inheritedFieldShape, outputs: inheritedFieldShape },
};

/**
 * The API shapes leave out `type`, which only the API docs that are pages have.
 */
const apiBaseShape: Shape<ApiDocContents<DaffApiDocBase>> = {
  required: {
    id: 'string',
    symbolId: 'string',
    title: 'string',
    breadcrumbs: 'array',
    kind: 'string',
    path: 'string',
    sourcePath: 'string',
    tableOfContents: 'array',
    docType: 'string',
    role: 'string',
    examples: 'array',
    description: 'string',
    importExample: 'string',
    sourceApiBlock: 'string',
    slug: 'string',
    name: 'string',
    package: 'string',
  },
  optional: { deprecated: 'string', og: 'object' },
  nested: { breadcrumbs: breadcrumbShape, tableOfContents: tocEntryShape, examples: exampleShape },
};

const apiTypeShape: Shape<ApiDocContents<DaffApiType>> = {
  required: { ...apiBaseShape.required, props: 'array', methods: 'array' },
  optional: {
    ...apiBaseShape.optional,
    typeParams: 'string',
    decorators: 'array',
    extendsClauses: 'array',
    implementsClauses: 'array',
  },
  nested: {
    ...apiBaseShape.nested,
    props: propertyShape,
    methods: methodShape,
    decorators: decoratorShape,
    extendsClauses: heritageShape,
    implementsClauses: heritageShape,
  },
};

const apiClassShape: Shape<ApiDocContents<DaffDocsApiClass>> = {
  required: {
    ...apiTypeShape.required,
    typeParams: 'string',
    decorators: 'array',
    extendsClauses: 'array',
    implementsClauses: 'array',
  },
  optional: { ...apiBaseShape.optional, isAbstract: 'boolean', constructorDoc: 'object' },
  nested: { ...apiTypeShape.nested, props: classPropertyShape, constructorDoc: methodShape },
};

const apiServiceShape: Shape<ApiDocContents<DaffApiService>> = {
  required: { ...apiClassShape.required, providedIn: 'string' },
  optional: apiClassShape.optional,
  nested: apiClassShape.nested,
};

const apiDirectiveShape: Shape<ApiDocContents<DaffApiDirective>> = {
  required: { ...apiClassShape.required, inputs: 'array', outputs: 'array', hostDirectives: 'array' },
  optional: { ...apiClassShape.optional, selector: 'string' },
  nested: { ...apiClassShape.nested, inputs: inputShape, outputs: propertyShape, hostDirectives: hostDirectiveShape },
};

const apiFunctionShape: Shape<ApiDocContents<DaffDocsApiFunction>> = {
  required: { ...apiBaseShape.required, parameterDocs: 'array', returnType: 'string', typeParameters: 'string' },
  optional: apiBaseShape.optional,
  nested: { ...apiBaseShape.nested, parameterDocs: paramShape },
};

const apiConstantShape: Shape<ApiDocContents<DaffApiConstant>> = {
  required: { ...apiBaseShape.required, valueType: 'string' },
  optional: apiBaseShape.optional,
  nested: apiBaseShape.nested,
};

const apiNavNodeShape: Shape<ApiNavListContents['children'][number]> = {
  required: { id: 'string', title: 'string', path: 'string', docType: 'string', children: 'array' },
  optional: { role: 'string' },
};
apiNavNodeShape.nested = { children: apiNavNodeShape };

const apiPackageShape: Shape<ApiDocContents<DaffApiPackageDoc>> = {
  required: {
    id: 'string',
    title: 'string',
    path: 'string',
    docType: 'string',
    description: 'string',
    breadcrumbs: 'array',
    kind: 'string',
    children: 'array',
  },
  optional: { role: 'string', og: 'object' },
  nested: { breadcrumbs: breadcrumbShape, children: apiNavNodeShape },
};

const apiNavListShape: Shape<ApiNavListContents> = {
  required: { children: 'array' },
  optional: {},
  nested: { children: apiNavNodeShape },
};


const searchEntryShape: Shape<DaffDocsSearchEntry> = {
  required: { id: 'string', title: 'string' },
  optional: {
    kind: 'string',
    contents: 'string',
    package: 'string',
    name: 'string',
    docType: 'string',
    role: 'string',
    slug: 'string',
    description: 'string',
    selector: 'string',
    hostDirectives: 'array',
    symbols: 'array',
  },
  nested: { hostDirectives: hostDirectiveShape },
};

/**
 * The fields that the search index entry of a markdown page has.
 */
const docSearchEntryShape: Shape<Required<Pick<DaffDocsSearchEntry, 'contents'>>> = {
  required: { contents: 'string' },
  optional: {},
};

/**
 * The fields that the search index entry of an API page has.
 */
const apiSearchEntryShape: Shape<Omit<ApiSearchEntry, 'id' | 'kind' | 'title'>> = {
  required: { name: 'string', docType: 'string', role: 'string', slug: 'string', description: 'string', package: 'string' },
  optional: { selector: 'string', hostDirectives: 'array' },
};

const exampleFileShape: Shape<DaffDocsDesignExampleFile> = {
  required: { name: 'string', content: 'string', language: 'string' },
  optional: {},
};

const designExampleShape: Shape<DaffDocsDesignExample> = {
  required: { id: 'string', docType: 'string', name: 'string', element: 'string', files: 'array' },
  optional: {},
  nested: { files: exampleFileShape },
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Whether a value is an object with the key. `kind` is optional, but checked when it is there.
 */
const hasKey = (value: unknown, key: string): boolean => isRecord(value) && Object.hasOwn(value, key);

/**
 * Checks the examples that a component page embeds.
 * Each one is a `DaffDocsDesignExample` under its own id. The page embeds exactly the examples
 * whose source the `example` elements in its contents show, so that the page needs no other request.
 */
export const validatePageExamples = (json: unknown): Array<string> => {
  if (!isRecord(json) || typeof json.contents !== 'string') {
    return [];
  }
  const embedded = isRecord(json.examples) ? json.examples : {};
  const shown = sourceExampleIds(json.contents);
  return [
    ...Object.entries(embedded).flatMap(([id, example]) => [
      ...checkShape(example, designExampleShape, `examples.${id}`),
      ...isRecord(example) && example.id !== id ? [`examples.${id}: expected the id ${JSON.stringify(id)}, got ${JSON.stringify(example.id)}`] : [],
      ...isRecord(example) && example.docType !== 'design-example' ? [`examples.${id}.docType: expected design-example, got ${JSON.stringify(example.docType)}`] : [],
      ...shown.includes(id) ? [] : [`examples.${id}: embedded, but no example element in contents shows its source`],
    ]),
    ...shown.filter((id) => !Object.hasOwn(embedded, id)).map((id) => `examples: missing the example ${JSON.stringify(id)} that contents shows`),
  ];
};

/**
 * Checks the navigation index of a tree of pages, such as `docs/guides/index.json`.
 */
export const validateNavIndex = (json: unknown): Array<string> => checkShape(json, navIndexShape);

/**
 * Checks a search index entry, such as `docs/search-index/guides/getting-started.json`.
 * The id of an entry is the URL path of its page. `kind` says which fields it has:
 * markdown pages have `contents`, and API pages have the fields of their symbol.
 */
export const validateSearchEntry = (json: unknown): Array<string> => [
  ...checkShape(json, searchEntryShape),
  ...checkUrlPath(json, 'id'),
  ...hasKey(json, 'kind') ? checkOneOf(json, 'kind', [...PAGE_KINDS, DaffDocKind.API]) : [],
  ...isRecord(json) && json.kind === DaffDocKind.API
    ? [
      ...checkShape(json, apiSearchEntryShape),
      ...checkOneOf(json, 'docType', EXPORT_DOC_TYPES),
    ]
    : checkShape(json, docSearchEntryShape),
];

/**
 * Returns a problem when a search index entry is not in the file that its id maps to,
 * so that every page has one entry and Algolia gets each record once.
 *
 * @param file the path of the entry relative to the output folder.
 */
export const validateSearchEntryLocation = (json: unknown, file: string): Array<string> => {
  const id = isRecord(json) ? json.id : undefined;
  if (typeof id !== 'string' || !id.startsWith('/')) {
    return [];
  }
  try {
    const expected = daffDocsGetSearchEntryPath(id);
    return file === expected ? [] : [`id: expected the entry to be in ${expected}, got ${file}`];
  } catch {
    return [`id: expected the URL path of a page, got ${JSON.stringify(id)}`];
  }
};

/**
 * Returns the shape of an export doc from its doc type and role, the way `api/daffodil/role.ts` picks its serializer.
 * A site can add roles with the fields of a service or a directive, so for those the fields say which shape it is.
 */
const exportDocShape = (doc: Record<string, unknown>): Shape<unknown> => {
  switch (doc.docType) {
    case DaffDocsApiType.FUNCTION:
      return apiFunctionShape;
    case DaffDocsApiType.CONST:
      return apiConstantShape;
    case DaffDocsApiType.CLASS:
      switch (doc.role) {
        case DaffDocsApiRole.SERVICE:
        case DaffDocsApiRole.FACADE:
        case DaffDocsApiRole.GUARD:
        case DaffDocsApiRole.RESOLVER:
          return apiServiceShape;
        case DaffDocsApiRole.COMPONENT:
        case DaffDocsApiRole.DIRECTIVE:
          return apiDirectiveShape;
        default:
          return hasKey(doc, 'selector') ? apiDirectiveShape : hasKey(doc, 'providedIn') ? apiServiceShape : apiClassShape;
      }
    default:
      return apiTypeShape;
  }
};

const isPackageDoc = (json: unknown): boolean => isRecord(json) && json.docType === DaffDocsApiType.PACKAGE;

/**
 * Checks the fields of an API doc other than `type`.
 * `docType` says which shape it has. `package` is a package doc, anything else an export doc with a role.
 * The id of an API doc is its path. Export docs keep the id of their symbol in `symbolId`.
 * API docs have no `contents`, and package docs have no `sourcePath`.
 */
const validateApiDocContents = (json: unknown): Array<string> => {
  const kind = checkOneOf(json, 'kind', [DaffDocKind.API]);
  const path = [...checkUrlPath(json, 'path'), ...checkSameValue(json, 'id', 'path'), ...checkAbsent(json, 'contents')];
  if (isPackageDoc(json)) {
    return [...checkShape(json, apiPackageShape), ...path, ...kind, ...checkAbsent(json, 'sourcePath')];
  }
  const docType = checkOneOf(json, 'docType', [...EXPORT_DOC_TYPES, DaffDocsApiType.PACKAGE]);
  const shape = isRecord(json) ? exportDocShape(json) : apiBaseShape;
  return [...checkShape(json, shape), ...path, ...kind, ...docType];
};

/**
 * The fields of an API doc that a component page embeds without, since the doc has no page of its own.
 */
const API_PAGE_FIELDS: ReadonlyArray<DaffApiDocPageField> = ['id', 'type', 'path', 'title', 'breadcrumbs', 'kind', 'tableOfContents'];

/**
 * Returns a shape without the fields of a page, for an API doc that a component page embeds.
 */
const withoutPageFields = (shape: Shape<unknown>): Shape<unknown> => {
  const keep = (fields: Readonly<Record<string, string>>) =>
    Object.fromEntries(Object.entries(fields).filter(([key]) => !(<ReadonlyArray<string>>API_PAGE_FIELDS).includes(key)));
  return <Shape<unknown>><unknown>{
    required: keep(shape.required),
    optional: keep(shape.optional),
    nested: Object.fromEntries(Object.entries(shape.nested ?? {}).filter(([key]) => !(<ReadonlyArray<string>>API_PAGE_FIELDS).includes(key))),
  };
};

/**
 * Checks the API docs that a component page embeds in `api`, grouped by role.
 * Each one is an export doc of the role it is grouped under, without the fields of a page.
 */
export const validateEmbeddedApiDocs = (json: unknown): Array<string> => {
  if (!isRecord(json) || !isRecord(json.api)) {
    return [];
  }
  return Object.entries(json.api).flatMap(([role, docs]) => {
    const at = `api.${role}`;
    if (!Array.isArray(docs)) {
      return [`${at}: expected array`];
    }
    return docs.flatMap((doc: unknown, i) => {
      const where = `${at}[${i}]`;
      const prefix = (problem: string) => `${where}.${problem}`;
      return [
        ...checkShape(doc, withoutPageFields(isRecord(doc) ? exportDocShape(doc) : apiBaseShape), where),
        ...checkOneOf(doc, 'docType', EXPORT_DOC_TYPES).map(prefix),
        ...isRecord(doc) && doc.role !== role ? [`${where}.role: expected ${role}, got ${JSON.stringify(doc.role)}`] : [],
        ...[...API_PAGE_FIELDS, 'contents'].flatMap((key) => checkAbsent(doc, key)).map(prefix),
      ];
    });
  });
};

/**
 * Checks a markdown page doc, such as `docs/guides/getting-started.json`.
 * The discriminator is `type`. Component docs also need `longDescription` and the API docs of their package, `api`.
 * The id of a page doc is its path. A component page that shows the source of examples embeds them.
 */
export const validatePageDoc = (json: unknown): Array<string> => [
  ...checkShape(json, isRecord(json) && json.type === DaffDocType.COMPONENT ? componentDocShape : articleDocShape),
  ...checkOneOf(json, 'type', [DaffDocType.ARTICLE, DaffDocType.COMPONENT]),
  ...checkUrlPath(json, 'path'),
  ...checkSameValue(json, 'id', 'path'),
  ...hasKey(json, 'kind') ? checkOneOf(json, 'kind', PAGE_KINDS) : [],
  ...isRecord(json) && json.og !== undefined ? checkShape(json.og, openGraphShape, 'og') : [],
  ...isRecord(json) && json.type === DaffDocType.COMPONENT ? validatePageExamples(json) : [],
  ...validateEmbeddedApiDocs(json),
];

/**
 * Checks an API doc of `/docs/api`, such as `docs/api/cart/DaffCart.json` or the package doc `docs/api/cart.json`.
 * The discriminator is `type`: `api-package` for a package doc and `api` for an export doc.
 */
export const validateApiDoc = (json: unknown): Array<string> => [
  ...checkOneOf(json, 'type', [isPackageDoc(json) ? DaffDocType.API_PACKAGE : DaffDocType.API]),
  ...validateApiDocContents(json),
];

/**
 * Checks the navigation list of a tree of API docs, such as `docs/api/index.json`.
 */
export const validateApiNavList = (json: unknown): Array<string> => checkShape(json, apiNavListShape);

/**
 * Checks the list of routes that daff.io prerenders, one URL path per line.
 */
export const validateRoutes = (text: string): Array<string> =>
  text.split('\n').slice(0, text.endsWith('\n') ? -1 : undefined).flatMap((line, i) =>
    line.startsWith('/') ? [] : [`line ${i + 1}: expected a URL path, got ${JSON.stringify(line)}`]);

/**
 * A family of output files that share a contract type.
 */
export type OutputFamily =
  | 'page'
  | 'nav-index'
  | 'search-entry'
  | 'api-doc'
  | 'api-nav-list'
  | 'routes';

/**
 * A format that the files of a folder of the output have.
 *
 * - `pages`: page docs, and the navigation index in `index.json` in the folder.
 * - `api`: API docs, and the list of packages in `index.json` in the folder.
 */
export type FolderFormat = 'pages' | 'api';

/**
 * A folder of the output, or a file, and what its files are.
 */
export interface OutputFolder {
  /**
   * The URL path of the folder, such as `/docs/guides`, or of a file, such as `/docs/matrix.json`.
   */
  path: string;
  /**
   * The format of the files. Leave it out for a folder or file of a builder that writes a format of its own, which isn't checked.
   */
  output?: FolderFormat;
}

/**
 * Where the files of a build are, which says the family of each file.
 */
export interface OutputLayout {
  /**
   * The folders and files that the trees and outputs of the config wrote, with the format of their files.
   */
  folders: ReadonlyArray<OutputFolder>;
  /**
   * The routes file, relative to the output folder.
   */
  routesFile?: string;
}

/**
 * Returns the folder of a URL path in the output folder, such as `docs/guides` for `/docs/guides`.
 */
const pathFolder = (urlPath: string): string => urlPath.replace(/^\/+|\/+$/g, '');

/**
 * The top folders of the output that a layout writes to: the first folder of each path of the layout and of the routes file.
 * Each one holds a `search-index` folder for the search entries of its pages.
 */
export const outputTopFolders = (layout: OutputLayout): Array<string> => Array.from(new Set([
  ...layout.folders.map((folder) => pathFolder(folder.path).split('/')[0]),
  ...layout.routesFile?.includes('/') ? [layout.routesFile.split('/')[0]] : [],
].filter(Boolean)));

/**
 * Returns the family of a file in a folder of the layout, by the folder's format.
 */
const folderFamily = (output: FolderFormat, relativePath: string): OutputFamily | undefined => {
  switch (output) {
    case 'pages':
      return relativePath === 'index.json' ? 'nav-index' : relativePath.endsWith('.json') ? 'page' : undefined;
    case 'api':
      return relativePath === 'index.json' ? 'api-nav-list' : relativePath.endsWith('.json') ? 'api-doc' : undefined;
  }
};

/**
 * Returns the folder of the layout that holds a file, the deepest one if folders are nested.
 * A path of the layout that is a file holds only that file.
 */
const folderOfFile = (relativePath: string, layout: OutputLayout): { output?: FolderFormat; folder: string } | undefined =>
  layout.folders
    .map((candidate) => ({ output: candidate.output, folder: pathFolder(candidate.path) }))
    .filter(({ folder }) => relativePath === folder || relativePath.startsWith(`${folder}/`))
    .sort((a, b) => b.folder.length - a.folder.length)[0];

/**
 * Returns the family of an output file from its path relative to the output folder,
 * or `undefined` for a file that belongs to no family.
 *
 * The routes file and the search entries in the `search-index` folder of a top folder have their own families.
 * Any other file belongs to the folder of the layout that holds it, the deepest one if folders are nested,
 * and the folder's `output` says its family.
 */
export const classifyOutputFile = (relativePath: string, layout: OutputLayout): OutputFamily | undefined => {
  if (relativePath === layout.routesFile) {
    return 'routes';
  }
  if (outputTopFolders(layout).some((top) => relativePath.startsWith(`${top}/search-index/`))) {
    return relativePath.endsWith('.json') ? 'search-entry' : undefined;
  }
  const owner = folderOfFile(relativePath, layout);
  return owner?.output ? folderFamily(owner.output, relativePath.slice(owner.folder.length + 1)) : undefined;
};

/**
 * Whether a file belongs to a folder of a builder that writes its own format, which the folder leaves out of `output`.
 * The check leaves such files alone, since the compiler doesn't know what they should contain.
 * The routes file and the search entries are never such files.
 */
export const isOwnFormatFile = (relativePath: string, layout: OutputLayout): boolean => {
  if (relativePath === layout.routesFile || outputTopFolders(layout).some((top) => relativePath.startsWith(`${top}/search-index/`))) {
    return false;
  }
  const owner = folderOfFile(relativePath, layout);
  return !!owner && !owner.output;
};

/**
 * The validator of each JSON family.
 */
export const JSON_VALIDATORS: Readonly<Record<Exclude<OutputFamily, 'routes'>, (json: unknown) => Array<string>>> = {
  page: validatePageDoc,
  'nav-index': validateNavIndex,
  'search-entry': validateSearchEntry,
  'api-doc': validateApiDoc,
  'api-nav-list': validateApiNavList,
};

/**
 * Returns the problems of an output file of a family.
 *
 * @param file the path of the file relative to the output folder.
 * Search index entries are checked for their location when it is given.
 */
export const validateOutputFile = (family: OutputFamily, content: string, file?: string): Array<string> => {
  if (family === 'routes') {
    return validateRoutes(content);
  }
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch (error) {
    return [`not valid JSON: ${error instanceof Error ? error.message : String(error)}`];
  }
  return [
    ...JSON_VALIDATORS[family](json),
    ...family === 'search-entry' && file !== undefined ? validateSearchEntryLocation(json, file) : [],
  ];
};
