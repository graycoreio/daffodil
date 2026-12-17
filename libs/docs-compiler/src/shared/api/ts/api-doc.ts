import { getContent } from './content';
import { fileInfo } from './file-info';
import type {
  TsApiDoc,
  TsModuleDoc,
  TsReaderHost,
} from './model';
import type { TS } from './typescript';

/**
 * The named keys of a type, without its index signature, which `Omit` would otherwise keep alone.
 */
type KnownKeys<T> = {
  [K in keyof T as string extends K ? never : number extends K ? never : K]: T[K];
};

/**
 * A doc without its doc type, which each kind of doc adds after the shared keys.
 */
export type TsApiDocBase = Omit<KnownKeys<TsApiDoc>, 'docType'>;

/**
 * The keys of a doc that comes from a symbol of a module.
 * The name is the export name when the symbol is exported under another name.
 */
export const apiDocBase = (
  host: TsReaderHost,
  moduleDoc: TsModuleDoc,
  symbol: TS.Symbol,
  declaration: TS.Declaration,
  aliasSymbol?: TS.Symbol,
): TsApiDocBase => {
  const name = aliasSymbol ? aliasSymbol.name : symbol.name;
  const info = fileInfo(declaration, moduleDoc.basePath);
  return {
    host,
    moduleDoc,
    symbol,
    declaration,
    aliasSymbol,
    name,
    aliases: [name, `${moduleDoc.id}/${name}`],
    id: `${moduleDoc.id}/${name}`,
    basePath: moduleDoc.basePath,
    fileInfo: info,
    startingLine: info.startLine + (info.startCharacter ? 1 : 0),
    endingLine: info.endLine,
    content: getContent(host.ts, declaration),
    path: '',
    outputPath: '',
    // Dgeni quirk: the dot is not escaped, so any character before the extension is removed.
    originalModule: info.projectRelativePath.replace(new RegExp(`.${info.extension}$`), ''),
    typeChecker: moduleDoc.typeChecker,
  };
};

/**
 * Prints the type of a variable, property or parameter with the type checker:
 * the type of its annotation, or else the type inferred from its initializer.
 * Returns `undefined` for other declarations and for declarations with neither.
 */
export const getTypeString = (host: TsReaderHost, declaration: TS.Declaration): string | undefined => {
  const { ts, checker } = host;
  if (!ts.isVariableDeclaration(declaration) && !ts.isPropertyDeclaration(declaration) && !ts.isParameter(declaration)) {
    return undefined;
  }
  if (!declaration.type && !declaration.initializer) {
    return undefined;
  }
  const type = declaration.type
    ? checker.getTypeFromTypeNode(declaration.type)
    : checker.getTypeAtLocation(declaration);
  return checker.typeToString(type, undefined, ts.TypeFormatFlags.None);
};
