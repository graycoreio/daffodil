import {
  DaffDocsTsClassDoc,
  DaffDocsTsConstDoc,
  DaffDocsTsEnumDoc,
  DaffDocsTsFunctionDoc,
  DaffDocsTsInterfaceDoc,
  DaffDocsTsTypeAliasDoc,
} from './export-doc.type';

/**
 * A union of the various kinds of typescript documents that can be generated.
 * Each kind has its own `docType` so that the union can be narrowed.
 */
export type DaffDocsTsDocument =
| DaffDocsTsClassDoc
| DaffDocsTsTypeAliasDoc
| DaffDocsTsInterfaceDoc
| DaffDocsTsFunctionDoc
| DaffDocsTsConstDoc
| DaffDocsTsEnumDoc;
