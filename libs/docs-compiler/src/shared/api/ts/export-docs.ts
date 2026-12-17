import {
  apiDocBase,
  getTypeString,
} from './api-doc';
import { getDecorators } from './decorators';
import {
  createMethodDoc,
  getMemberDocs,
} from './members';
import type {
  TsApiDoc,
  TsClassDoc,
  TsClassLikeDoc,
  TsContainerDoc,
  TsFunctionDoc,
  TsHeritageInfo,
  TsMethodDoc,
  TsModuleDoc,
  TsOverloadDoc,
  TsReaderHost,
} from './model';
import { getModifiers } from './modifiers';
import { getParameters } from './parameters';
import {
  getDeclarationTypeText,
  getTypeParametersText,
  nodeToString,
} from './type-text';
import type { TS } from './typescript';

/**
 * The type parameters of a class or interface, such as `<T>`, from the type parameter symbols among its members.
 */
const classTypeParams = (host: TsReaderHost, symbol: TS.Symbol): string => {
  const typeParams: Array<string> = [];
  symbol.members?.forEach((member) => {
    // eslint-disable-next-line no-bitwise
    if (member.getFlags() & host.ts.SymbolFlags.TypeParameter) {
      member.declarations?.forEach((declaration) => typeParams.push(getDeclarationTypeText(host.ts, declaration)));
    }
  });
  return typeParams.length ? `<${typeParams.join(', ')}>` : '';
};

/**
 * The keys of a class or interface doc, and its heritage from all its declarations.
 */
const classLikeBase = (
  host: TsReaderHost,
  moduleDoc: TsModuleDoc,
  symbol: TS.Symbol,
  declaration: TS.Declaration,
  aliasSymbol?: TS.Symbol,
): TsClassLikeDoc => {
  // the caller adds the doc type after these keys
  const doc = <TsClassLikeDoc><unknown>{
    ...apiDocBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    members: [],
    decorators: getDecorators(host.ts, declaration),
    extendsClauses: [],
    implementsClauses: [],
    descendants: [],
    typeParams: classTypeParams(host, symbol),
  };
  (symbol.getDeclarations() ?? []).forEach((d) => {
    ((<{ heritageClauses?: ReadonlyArray<TS.HeritageClause> }>d).heritageClauses ?? []).forEach((clause) => {
      const infos = clause.types.map((type): TsHeritageInfo => ({ type, text: nodeToString(host.ts, type) }));
      if (clause.token === host.ts.SyntaxKind.ExtendsKeyword) {
        doc.extendsClauses = doc.extendsClauses.concat(infos);
      } else {
        doc.implementsClauses = doc.implementsClauses.concat(infos);
      }
    });
  });
  if (doc.typeParams) {
    doc.aliases.push(doc.name + doc.typeParams);
    doc.aliases.push(`${moduleDoc.id}/${doc.name}${doc.typeParams}`);
  }
  return doc;
};

const constructorDocOf = (host: TsReaderHost, doc: TsClassDoc, constructorSymbol: TS.Symbol): TsMethodDoc | undefined => {
  let constructorDoc: TsMethodDoc | undefined;
  const overloads: Array<TsMethodDoc> = [];
  (constructorSymbol.getDeclarations() ?? []).forEach((declaration) => {
    if ((<TS.FunctionLikeDeclaration>declaration).body) {
      constructorDoc = createMethodDoc(host, doc, constructorSymbol, declaration, overloads);
    } else {
      overloads.push(createMethodDoc(host, doc, constructorSymbol, declaration, overloads));
    }
  });
  return constructorDoc || overloads.shift();
};

/**
 * Creates the doc of a class with its members, static members and constructor.
 */
export const createClassDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsClassDoc => {
  const declaration = <TS.ClassDeclaration>symbol.valueDeclaration;
  const doc = <TsClassDoc>{
    ...classLikeBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    docType: 'class',
    statics: [],
    // Dgeni quirk: undefined rather than false for a class without modifiers
    isAbstract: getModifiers(host.ts, declaration)?.some((modifier) => modifier.kind === host.ts.SyntaxKind.AbstractKeyword),
  };
  if (symbol.exports) {
    doc.statics = getMemberDocs(host, doc, symbol.exports, moduleDoc.hidePrivateMembers);
  }
  if (symbol.members) {
    const constructorSymbol = symbol.members.get(<TS.__String>'__constructor');
    // eslint-disable-next-line no-bitwise
    if (constructorSymbol && constructorSymbol.getFlags() & host.ts.SymbolFlags.Constructor) {
      doc.constructorDoc = constructorDocOf(host, doc, constructorSymbol);
    }
    doc.members = getMemberDocs(host, doc, symbol.members, moduleDoc.hidePrivateMembers);
  }
  return doc;
};

/**
 * Creates the doc of an interface with the members of all its declarations.
 * Private members are always left out.
 */
export const createInterfaceDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsClassLikeDoc => {
  const declaration = symbol.valueDeclaration || (symbol.getDeclarations() ?? [])[0];
  const doc = <TsClassLikeDoc>{
    ...classLikeBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    docType: 'interface',
    additionalDeclarations: [],
  };
  if (symbol.members) {
    doc.members = getMemberDocs(host, doc, symbol.members, true);
  }
  doc.additionalDeclarations = (symbol.getDeclarations() ?? []).filter((d) => d !== doc.declaration);
  return doc;
};

/**
 * Creates the doc of an enum with its members.
 */
export const createEnumDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsApiDoc => {
  const declaration = <TS.Declaration>symbol.valueDeclaration;
  const doc = <TsContainerDoc>{
    ...apiDocBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    members: [],
    docType: 'enum',
    additionalDeclarations: (symbol.getDeclarations() ?? []).filter((d) => d !== declaration),
  };
  if (symbol.exports) {
    doc.members = getMemberDocs(host, doc, symbol.exports, true);
  }
  return doc;
};

/**
 * Creates the doc of an exported variable. Its type is printed by the type checker.
 */
export const createConstDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsApiDoc => {
  const declaration = <TS.Declaration>symbol.valueDeclaration;
  return <TsApiDoc>{
    ...apiDocBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    docType: 'const',
    variableDeclaration: declaration,
    type: getTypeString(host, declaration),
  };
};

/**
 * Creates the doc of a type alias.
 */
export const createTypeAliasDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsApiDoc => {
  const declaration = <TS.Declaration>(symbol.getDeclarations() ?? []).find((d) => host.ts.isTypeAliasDeclaration(d));
  return <TsApiDoc>{
    ...apiDocBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    typeParameters: getTypeParametersText(host.ts, declaration),
    docType: 'type-alias',
    typeDefinition: getDeclarationTypeText(host.ts, declaration),
  };
};

const createOverloadDoc = (functionDoc: TsFunctionDoc, declaration: TS.Declaration): TsOverloadDoc => {
  const doc = <TsOverloadDoc>{
    ...apiDocBase(functionDoc.host, functionDoc.moduleDoc, functionDoc.symbol, declaration),
    functionDoc,
    docType: 'function-overload',
  };
  doc.parameterDocs = getParameters(doc);
  doc.parameters = doc.parameterDocs.map((param) => param.paramText);
  doc.type = getDeclarationTypeText(functionDoc.host.ts, declaration);
  doc.containerDoc = functionDoc.containerDoc;
  const paramString = `(${doc.parameters.join(', ')})`;
  doc.id += paramString;
  doc.aliases = doc.aliases.map((alias) => alias + paramString);
  return doc;
};

/**
 * Creates the doc of a function. The declaration with a body is the function, the others are its overloads.
 */
export const createFunctionDoc = (host: TsReaderHost, moduleDoc: TsModuleDoc, symbol: TS.Symbol, aliasSymbol?: TS.Symbol): TsFunctionDoc => {
  const declarations = symbol.getDeclarations() ?? [];
  const declaration = declarations.find((d) => !!(<TS.FunctionLikeDeclaration>d).body) || declarations[0];
  const doc = <TsFunctionDoc>{
    ...apiDocBase(host, moduleDoc, symbol, declaration, aliasSymbol),
    typeParameters: getTypeParametersText(host.ts, declaration),
    containerDoc: moduleDoc,
    docType: 'function',
    type: getDeclarationTypeText(host.ts, declaration),
  };
  doc.overloads = declarations.filter((d) => d !== declaration).map((d) => createOverloadDoc(doc, d));
  doc.parameterDocs = getParameters(doc);
  doc.parameters = doc.parameterDocs.map((param) => param.paramText);
  return doc;
};
