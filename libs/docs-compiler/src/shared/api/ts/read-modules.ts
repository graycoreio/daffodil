import {
  createClassDoc,
  createConstDoc,
  createEnumDoc,
  createFunctionDoc,
  createInterfaceDoc,
  createTypeAliasDoc,
} from './export-docs';
import { fileInfo } from './file-info';
import {
  isTsMethodDoc,
  type TsClassDoc,
  type TsDoc,
  type TsFunctionDoc,
  type TsMemberDoc,
  type TsModuleDoc,
  type TsPropertyDoc,
  type TsReaderHost,
} from './model';
import type { TS } from './typescript';

/**
 * Returns the kind of doc that an exported symbol becomes.
 */
export const getExportDocType = (host: TsReaderHost, symbol: TS.Symbol): string => {
  const { ts } = host;
  const flags = symbol.flags;
  /* eslint-disable no-bitwise */
  if (flags & ts.SymbolFlags.Function) {
    return 'function';
  }
  if (flags & ts.SymbolFlags.Class) {
    return 'class';
  }
  if (flags & ts.SymbolFlags.Interface) {
    return 'interface';
  }
  if (flags & ts.SymbolFlags.ConstEnum || flags & ts.SymbolFlags.RegularEnum) {
    return 'enum';
  }
  if (flags & ts.SymbolFlags.Property) {
    return 'module-property';
  }
  if (flags & ts.SymbolFlags.TypeAlias) {
    return 'type-alias';
  }
  if (flags & ts.SymbolFlags.FunctionScopedVariable) {
    return 'var';
  }
  if (flags & ts.SymbolFlags.BlockScopedVariable) {
    let node: TS.Node | undefined = symbol.valueDeclaration || (symbol.getDeclarations() ?? [])[0];
    while (node) {
      if (node.flags & ts.NodeFlags.Const) {
        return 'const';
      }
      node = node.parent;
    }
    return 'let';
  }
  if (flags & ts.SymbolFlags.ValueModule) {
    return 'value-module';
  }
  if (flags & ts.SymbolFlags.NamespaceModule) {
    return 'namespace';
  }
  /* eslint-enable no-bitwise */
  throw new Error(`Unknown symbol type for ${symbol.name}`);
};

/**
 * Creates the doc of a source file. Its id is its file name without the extension and without `/index`.
 */
export const createModuleDoc = (host: TsReaderHost, symbol: TS.Symbol, basePath: string, hidePrivateMembers: boolean): TsModuleDoc => {
  const id = symbol.name.replace(/^"|"$/g, '').replace(/\/index$/, '');
  const name = <string>id.split('/').pop();
  const declaration = <TS.Declaration>symbol.valueDeclaration;
  const info = fileInfo(declaration, basePath);
  return {
    symbol,
    basePath,
    hidePrivateMembers,
    typeChecker: host.checker,
    docType: 'module',
    id,
    name,
    declaration,
    aliases: [id, name],
    exports: [],
    fileInfo: info,
    startingLine: info.startLine + (info.startCharacter ? 1 : 0),
    endingLine: info.endLine,
    path: '',
    outputPath: '',
    content: '',
  };
};

export interface TsReadOptions {
  /**
   * The file names of the modules to document, in order. A file may be listed more than once.
   */
  fileNames: ReadonlyArray<string>;
  /**
   * The folder that file names and paths are relative to.
   */
  basePath: string;
  /**
   * Whether private class members are left out.
   */
  hidePrivateMembers: boolean;
  /**
   * Exports whose names match one of these are left out.
   */
  ignoreExportsMatching?: ReadonlyArray<RegExp>;
}

export interface TsReadResult {
  /**
   * The docs in the order they were created: each module, then for each of its exports
   * the docs of its members, parameters and overloads, followed by the export's own doc.
   */
  docs: Array<TsDoc>;
  /**
   * The doc of each exported symbol. A symbol that is exported by two modules maps to the doc that was created last.
   */
  exportSymbolsToDocs: Map<TS.Symbol, TsDoc>;
}

const pushMembers = (docs: Array<TsDoc>, members: ReadonlyArray<TsMemberDoc>): void => {
  members.forEach((member) => {
    docs.push(member);
    if (isTsMethodDoc(member)) {
      docs.push(...member.parameterDocs);
      member.overloads.forEach((overload) => {
        docs.push(overload, ...overload.parameterDocs);
      });
    } else {
      const property = <TsPropertyDoc>member;
      if (property.getAccessor) {
        docs.push(property.getAccessor);
      }
      if (property.setAccessor) {
        docs.push(property.setAccessor, ...property.setAccessor.parameterDocs);
      }
    }
  });
};

/**
 * Reads the docs of the exports of the given source files of a program.
 * Aliased exports, like `export { a as b } from './a'`, are documented under their export name.
 */
export const readTsModules = (host: TsReaderHost, program: TS.Program, options: TsReadOptions): TsReadResult => {
  const { ts, checker } = host;
  const docs: Array<TsDoc> = [];
  const exportSymbolsToDocs = new Map<TS.Symbol, TsDoc>();
  const ignore = options.ignoreExportsMatching ?? [/^__esModule$/];

  const moduleSymbols = options.fileNames.flatMap((fileName) => {
    const sourceFile = program.getSourceFile(fileName);
    if (!sourceFile) {
      throw new Error(`Invalid source file: ${fileName}`);
    }
    // a file with only comments has no module symbol
    const symbol = (<{ symbol?: TS.Symbol }><unknown>sourceFile).symbol;
    return symbol ? [symbol] : [];
  });

  // the exports of every module are resolved before any doc is created
  const moduleExports = moduleSymbols.map((moduleSymbol) => checker.getExportsOfModule(moduleSymbol).map((exportSymbol) => ({
    exportSymbol,
    // eslint-disable-next-line no-bitwise
    resolvedSymbol: exportSymbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exportSymbol) : undefined,
  })));

  moduleSymbols.forEach((moduleSymbol, i) => {
    const moduleDoc = createModuleDoc(host, moduleSymbol, options.basePath, options.hidePrivateMembers);
    docs.push(moduleDoc);

    const add = (doc: TsDoc): void => {
      moduleDoc.exports.push(doc);
      docs.push(doc);
      exportSymbolsToDocs.set(doc.symbol, doc);
    };

    moduleExports[i].forEach(({ exportSymbol, resolvedSymbol }) => {
      if (ignore.some((regex) => regex.test(exportSymbol.name))) {
        return;
      }
      const resolved = resolvedSymbol ?? exportSymbol;
      const aliasSymbol = resolvedSymbol ? exportSymbol : undefined;
      // a symbol without declarations can't be documented
      if (!resolved.declarations) {
        return;
      }

      switch (getExportDocType(host, resolved)) {
        case 'class': {
          const doc = <TsClassDoc>createClassDoc(host, moduleDoc, resolved, aliasSymbol);
          pushMembers(docs, doc.members);
          pushMembers(docs, doc.statics);
          if (doc.constructorDoc) {
            pushMembers(docs, [doc.constructorDoc]);
          }
          add(doc);
          break;
        }
        case 'interface': {
          const doc = createInterfaceDoc(host, moduleDoc, resolved, aliasSymbol);
          pushMembers(docs, doc.members);
          add(doc);
          break;
        }
        case 'enum': {
          const doc = createEnumDoc(host, moduleDoc, resolved, aliasSymbol);
          docs.push(...doc.members);
          add(doc);
          break;
        }
        case 'const':
        case 'let':
        case 'var':
          add(createConstDoc(host, moduleDoc, resolved, aliasSymbol));
          break;
        case 'type-alias':
          add(createTypeAliasDoc(host, moduleDoc, resolved, aliasSymbol));
          break;
        case 'function': {
          const doc = <TsFunctionDoc>createFunctionDoc(host, moduleDoc, resolved, aliasSymbol);
          add(doc);
          docs.push(...doc.parameterDocs);
          doc.overloads.forEach((overload) => docs.push(overload, ...overload.parameterDocs));
          break;
        }
        default:
          break;
      }
    });
  });

  return { docs, exportSymbolsToDocs };
};

/**
 * Links the heritage clauses of every class and interface to the symbol and the doc they refer to,
 * and adds each doc to the descendants of the docs it extends or implements.
 */
export const linkInheritedDocs = (host: TsReaderHost, docs: ReadonlyArray<TsDoc>, exportSymbolsToDocs: ReadonlyMap<TS.Symbol, TsDoc>): void => {
  docs
    .filter((doc) => doc.docType === 'class' || doc.docType === 'interface')
    .forEach((doc) => {
      [...doc.extendsClauses, ...doc.implementsClauses].forEach((clause) => {
        clause.symbol = host.checker.getTypeFromTypeNode(clause.type).getSymbol();
        clause.doc = clause.symbol && exportSymbolsToDocs.get(clause.symbol);
        if (clause.doc) {
          clause.doc.descendants.push(doc);
        }
      });
    });
};
