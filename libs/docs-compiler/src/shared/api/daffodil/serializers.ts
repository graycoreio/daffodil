
import type { ApiDoc } from './config';
import {
  type ApiLinkState,
  linkSymbols,
} from './links';
import type {
  DaffApiConstant,
  DaffApiDirective,
  DaffApiDirectiveInputDoc,
  DaffApiDocBase,
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
  DaffApiPackageDoc,
  DaffApiService,
  DaffBaseDoc,
  DaffApiType,
  DaffDoc,
  DaffDocsApiClass,
  DaffDocsApiClassProperty,
  DaffDocsApiFunction,
  DaffDocsApiFunctionParam,
  DaffDocsApiHeritageInfo,
  DaffDocsApiTypeMethod,
  DaffDocsApiTypeProperty,
  DaffDocsNavIndex,
  DaffDocsSearchEntry,
  DaffDocsTsDecorator,
} from '../../../contract';
import {
  daffDocsDescribeHtml,
  daffDocsShortenDescription,
} from '../../../render/description';
import {
  arraySerializer,
  type Indexer,
  indexerFactory,
  serializeFactory,
  type Serializer,
  type SourceDoc,
} from '../serialize';
import type { TsFunctionDoc } from '../ts/model';

/**
 * Replaces angle brackets with HTML entities.
 */
export const htmlEncodeBrackets = (str: string): string => str?.replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Replaces the HTML entities of angle brackets with the brackets.
 */
export const htmlDecodeBrackets = (str: string): string => str?.replaceAll('&lt;', '<').replaceAll('&gt;', '>');

/**
 * What a serializer writes for an API doc.
 * The pipeline adds `type` when it writes the file, since only the API docs of `/docs/api` are pages and have one.
 */
export type ApiDocContents<T> = Omit<T, 'type'>;

/**
 * Each type of a union without its `type`.
 */
export type ApiDocContentsOfEach<T> = T extends unknown ? Omit<T, 'type'> : never;

/**
 * Any API export doc, one type for each serializer.
 */
export type ApiExportDoc =
  | DaffApiType
  | DaffDocsApiClass
  | DaffApiService
  | DaffApiDirective
  | DaffDocsApiFunction
  | DaffApiConstant;

/**
 * What the package serializer writes. The pipeline adds `type` when it writes the file.
 */
export type ApiPackageContents = ApiDocContents<DaffApiPackageDoc>;

/**
 * What the nav list serializer writes, the list of top level packages in `api/index.json`.
 */
export type ApiNavListContents = DaffDocsNavIndex<DaffApiNavDoc | DaffApiNavPackageDoc>;

/**
 * What a serializer of the API pipelines writes for a doc.
 * `DaffDoc` is what the default serializer writes for a doc without a serializer of its own.
 */
export type ApiSerializerContents = ApiDocContentsOfEach<ApiExportDoc> | ApiPackageContents | ApiNavListContents | ApiDocContents<DaffDoc>;

/**
 * What the API pipelines write to a file.
 */
export type ApiFileContents =
  | ApiExportDoc
  | DaffApiPackageDoc
  | ApiNavListContents
  | ApiDocContents<DaffDoc>;

/**
 * Serializes an API doc that has a file of its own.
 */
export type ApiFileSerializer = Serializer<SourceDoc, ApiSerializerContents>;

/**
 * The search index entry of an API export doc, which has the fields of its symbol.
 */
export type ApiSearchEntry = Omit<DaffDocsSearchEntry, 'contents' | 'symbols'>
  & Required<Pick<DaffDocsSearchEntry, 'name' | 'docType' | 'role' | 'slug' | 'description' | 'package'>>;

/**
 * Writes the search index entry of an API doc.
 */
export type ApiSearchIndexer = Indexer<SourceDoc, ApiSearchEntry>;

/**
 * The fields of a function doc that a const doc takes when it is documented as a function.
 */
export type ConstFunctionFields = Pick<TsFunctionDoc, 'declaration' | 'docType' | 'overloads' | 'parameterDocs' | 'parameters' | 'symbol' | 'type' | 'typeParameters'>;

/**
 * What is written for each kind of API doc, and what is written to the search index.
 */
export interface ApiSerializers {
  type: Serializer<SourceDoc, ApiDocContents<DaffApiType>>;
  klass: Serializer<SourceDoc, ApiDocContents<DaffDocsApiClass>>;
  service: Serializer<SourceDoc, ApiDocContents<DaffApiService>>;
  directive: Serializer<SourceDoc, ApiDocContents<DaffApiDirective>>;
  func: Serializer<SourceDoc, ApiDocContents<DaffDocsApiFunction>>;
  constant: Serializer<SourceDoc, ApiDocContents<DaffApiConstant>>;
  /**
   * Copies the fields of a function doc that a const doc takes when it is documented as a function.
   */
  constFunc: Serializer<SourceDoc, ConstFunctionFields>;
  baseSearchIndex: ApiSearchIndexer;
  typeSearchIndex: ApiSearchIndexer;
  directiveSearchIndex: ApiSearchIndexer;
}

/**
 * Creates a serializer that writes the source file of a doc, relative to the project root.
 *
 * @param projectRoot the absolute path that source paths are made relative to.
 */
const sourcePathSerializer = (projectRoot: string): Serializer<ApiDoc, Pick<DaffBaseDoc, 'sourcePath'>> => (doc) => ({
  sourcePath: doc.fileInfo.filePath?.replace(projectRoot, '') || '',
});

/**
 * Creates the serializers of the API docs.
 *
 * @param renderMarkdown renders a description.
 * @param links the symbols that types are linked to.
 * @param projectRoot the absolute path that source paths are made relative to.
 */
export const createApiSerializers = (renderMarkdown: (markdown: string) => string, links: ApiLinkState, projectRoot: string): ApiSerializers => {
  const symbolSerialize: Serializer<string, string> = (t) => linkSymbols(htmlEncodeBrackets(t), links);
  const markdownSerialize: Serializer<string, string> = (str) => str ? renderMarkdown(str) : '';

  const baseFields = serializeFactory<Omit<DaffApiDocBase, 'title' | 'type'>>()(
    ['id', 'symbolId', 'breadcrumbs', 'tableOfContents', 'docType', 'role', 'examples', 'importExample', 'sourceApiBlock', 'slug', 'name', 'deprecated', 'path', 'package'],
    { description: markdownSerialize },
    [sourcePathSerializer(projectRoot)],
  );
  // the id of an export doc is the path of its page, its title is the name of its symbol,
  // and the description of its meta tags is the first paragraph of its rendered description
  const baseSerialize: Serializer<SourceDoc, ApiDocContents<DaffApiDocBase>> = (doc) => {
    const fields = baseFields(doc);
    const description = daffDocsDescribeHtml(fields.description ?? '');
    return {
      ...fields,
      id: <string>doc.path,
      title: <string>doc.name,
      ...description && { meta: { description }},
    };
  };

  const defaultIndexer: Indexer<ApiDoc, Pick<ApiSearchEntry, 'id' | 'title'>, ApiSearchEntry> = (doc) => ({
    doc: {
      id: doc.path,
      title: doc.title || doc.vFile?.title || doc.name || '',
    },
    extraIndices: [],
  });
  const baseSearchIndex = indexerFactory<ApiSearchEntry>()(['docType', 'role', 'slug', 'name', 'description', 'package'], {}, [defaultIndexer]);

  const decoratorSerialize = serializeFactory<DaffDocsTsDecorator>()(['argumentInfo', 'arguments', 'isCallExpression', 'name'], {}, []);
  const heritageInfoSerialize = serializeFactory<DaffDocsApiHeritageInfo>()(['text'], {}, []);
  const functionParamSerialize = serializeFactory<DaffDocsApiFunctionParam>()(
    ['name', 'defaultValue', 'isOptional', 'isRestParam', 'anchor'],
    { type: symbolSerialize, description: markdownSerialize },
    [],
  );
  // the type of a function or constant is not written as `type`, which says what shape a page doc has
  const symbolType = (doc: SourceDoc): string => symbolSerialize(<string>doc.type) || <string>doc.type;
  const functionFields = serializeFactory<Omit<ApiDocContents<DaffDocsApiFunction>, 'returnType'>>()(
    ['typeParameters'],
    { parameterDocs: arraySerializer(functionParamSerialize), description: markdownSerialize },
    [baseSerialize],
  );
  const functionSerialize: Serializer<SourceDoc, ApiDocContents<DaffDocsApiFunction>> = (doc) => ({
    ...functionFields(doc),
    returnType: symbolType(doc),
  });
  const memberFields = <const>['name', 'accessibility', 'isAbstract', 'isStatic', 'isReadonly', 'isOptional', 'isGetAccessor', 'isSetAccessor', 'deprecated', 'inheritedFrom', 'anchor'];
  // some ids of the module that declares a member are absolute file paths,
  // so the aliases are made relative to the base path, like the symbol ids of export docs
  const memberAliasesSerialize: Serializer<SourceDoc, Pick<DaffDocsApiTypeProperty, 'aliases'>> = (doc) => ({
    aliases: (<Array<string>>doc.aliases).map((alias) => alias.replace(`${<string>doc.basePath}/`, '')),
  });
  const propSerialize = serializeFactory<DaffDocsApiTypeProperty>()(
    memberFields,
    { decorators: arraySerializer(decoratorSerialize), type: symbolSerialize, description: markdownSerialize },
    [memberAliasesSerialize],
  );
  const classPropSerialize = serializeFactory<DaffDocsApiClassProperty>()(['default'], {}, [propSerialize]);
  // a method has no page, so it takes the fields of a function without those of an export doc
  const methodSerialize = serializeFactory<DaffDocsApiTypeMethod>()(
    [...memberFields, 'typeParameters'],
    { decorators: arraySerializer(decoratorSerialize), parameterDocs: arraySerializer(functionParamSerialize), type: symbolSerialize, description: markdownSerialize },
    [memberAliasesSerialize],
  );
  const typeSerialize = serializeFactory<ApiDocContents<DaffApiType>>()(
    ['name', 'typeParams'],
    {
      props: arraySerializer(propSerialize),
      methods: arraySerializer(methodSerialize),
      decorators: arraySerializer(decoratorSerialize),
      extendsClauses: arraySerializer(heritageInfoSerialize),
      implementsClauses: arraySerializer(heritageInfoSerialize),
    },
    [baseSerialize],
  );
  const typeSearchIndex = indexerFactory<ApiSearchEntry>()([], {}, [baseSearchIndex]);
  const constFields = serializeFactory<Omit<ApiDocContents<DaffApiConstant>, 'valueType'>>()(['name'], {}, [baseSerialize]);
  const constSerialize: Serializer<SourceDoc, ApiDocContents<DaffApiConstant>> = (doc) => ({
    ...constFields(doc),
    valueType: symbolType(doc),
  });
  const classSerialize = serializeFactory<ApiDocContents<DaffDocsApiClass>>()(
    ['isAbstract'],
    { props: arraySerializer(classPropSerialize), constructorDoc: methodSerialize },
    [typeSerialize],
  );
  const serviceSerialize: Serializer<ApiDoc, ApiDocContents<DaffApiService>> = (doc) => {
    const serialized = classSerialize(doc);
    return {
      ...serialized,
      decorators: serialized.decorators.filter(({ name }) => name !== 'Injectable'),
      providedIn: doc.providedIn,
    };
  };
  const inputSerialize = serializeFactory<DaffApiDirectiveInputDoc>()(['required'], {}, [classPropSerialize]);
  const directiveSerialize = serializeFactory<ApiDocContents<DaffApiDirective>>()(
    ['selector', 'hostDirectives'],
    { inputs: arraySerializer(inputSerialize), outputs: arraySerializer(propSerialize) },
    [classSerialize],
  );
  const directiveSearchIndex = indexerFactory<ApiSearchEntry>()(['selector', 'hostDirectives'], {}, [typeSearchIndex]);
  const constFunc = serializeFactory<ConstFunctionFields>()(['declaration', 'docType', 'overloads', 'parameterDocs', 'parameters', 'symbol', 'type', 'typeParameters'], {}, []);

  return {
    type: typeSerialize,
    klass: classSerialize,
    service: serviceSerialize,
    directive: directiveSerialize,
    func: functionSerialize,
    constant: constSerialize,
    constFunc,
    baseSearchIndex,
    typeSearchIndex,
    directiveSearchIndex,
  };
};

/**
 * Creates what is written for a package doc. Its id is the path of its page, and its source is its entry point.
 * The description of its meta tags is the description of the package, shortened to the sentences that fit.
 *
 * @param projectRoot the absolute path that source paths are made relative to.
 */
export const createPackageSerializer = (projectRoot: string): Serializer<SourceDoc, ApiPackageContents> => {
  const fields = serializeFactory<ApiPackageContents>()(
    ['id', 'title', 'path', 'docType', 'description', 'breadcrumbs', 'children'],
    {},
    [sourcePathSerializer(projectRoot)],
  );
  return (doc) => {
    const contents = fields(doc);
    return {
      ...contents,
      id: <string>doc.path,
      ...contents.description && { meta: { description: daffDocsShortenDescription(contents.description) }},
    };
  };
};

/**
 * What is written for a list of packages.
 */
export const navListSerialize = serializeFactory<ApiNavListContents>()(['children'], {}, []);
