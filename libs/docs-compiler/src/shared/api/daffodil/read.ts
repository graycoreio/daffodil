import type { ApiDoc } from './config';
import {
  DaffDocKind,
  DaffDocsApiType,
} from '../../../contract';
import { createFunctionDoc } from '../ts/export-docs';
import type { TsReaderHost } from '../ts/model';

/**
 * The doc types of exports.
 */
export const EXPORT_DOC_TYPES: ReadonlyArray<string> = [
  'class',
  'interface',
  'function',
  'var',
  'const',
  'let',
  'enum',
  'type-alias',
  'value-module',
];

/**
 * Replaces the doc of a const that is an arrow function with a function doc.
 */
export const constFunctions = (host: TsReaderHost, docs: Array<ApiDoc>): Array<ApiDoc> =>
  docs.flatMap((doc) => {
    if (doc.docType === DaffDocsApiType.CONST
      && doc.variableDeclaration.initializer
      && doc.variableDeclaration.initializer.kind === host.ts.SyntaxKind.ArrowFunction) {
      const functionDoc: ApiDoc = createFunctionDoc(
        doc.host,
        doc.moduleDoc,
        doc.variableDeclaration?.initializer?.symbol || doc.typeChecker.getTypeAtLocation(doc.variableDeclaration.name).getSymbol(),
        doc.aliasSymbol,
      );
      // Dgeni quirk: the doc is named after the const, but keeps the id and aliases of the arrow function's symbol, `__function`
      functionDoc.name = doc.name;
      functionDoc.content = doc.content;
      doc.moduleDoc.exports.splice(doc.moduleDoc.exports.indexOf(doc), 1, functionDoc);
      return [functionDoc, ...functionDoc.parameterDocs];
    }
    return [doc];
  });

/**
 * Adds the kind of the API docs, `API`.
 */
export const addKind = (docs: ReadonlyArray<ApiDoc>): void => {
  const docTypes = [...EXPORT_DOC_TYPES, DaffDocsApiType.PACKAGE, 'module'];
  docs.forEach((doc) => {
    if (docTypes.includes(doc.docType)) {
      doc.kind = DaffDocKind.API;
    }
  });
};

/**
 * Keeps the first doc of each id.
 */
export const removeDuplicates = (docs: ReadonlyArray<ApiDoc>): Array<ApiDoc> => {
  const seen = new Set<string>();
  return docs.filter((doc) => {
    if (seen.has(doc.id)) {
      return false;
    }
    seen.add(doc.id);
    return true;
  });
};

const CONTAINED_DOC_TYPES = [
  'member',
  'function-overload',
  'get-accessor-info',
  'set-accessor-info',
  'parameter',
];

/**
 * Drops the docs that belong to another doc, like members and parameters.
 */
export const filterContainedDocs = (docs: ReadonlyArray<ApiDoc>): Array<ApiDoc> =>
  docs.filter((doc) => !CONTAINED_DOC_TYPES.includes(doc.docType));
