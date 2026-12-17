import { getContent } from './content';
import { getDecorators } from './decorators';
import { fileInfo } from './file-info';
import type {
  TsContainerDoc,
  TsMemberDoc,
  TsMethodDoc,
  TsPropertyDoc,
  TsReaderHost,
} from './model';
import { getModifiers } from './modifiers';
import { getParameters } from './parameters';
import {
  getDeclarationTypeText,
  getTypeParametersText,
} from './type-text';
import type {
  TS,
  TsModule,
} from './typescript';

/**
 * Returns the accessibility of a declaration from its modifiers.
 */
export const getAccessibility = (ts: TsModule, declaration: TS.Declaration | undefined): 'public' | 'protected' | 'private' => {
  if (declaration) {
    const flags = ts.getCombinedModifierFlags(declaration);
    // eslint-disable-next-line no-bitwise
    if (flags & ts.ModifierFlags.Private) {
      return 'private';
    }
    // eslint-disable-next-line no-bitwise
    if (flags & ts.ModifierFlags.Protected) {
      return 'protected';
    }
  }
  return 'public';
};

const hasModifier = (ts: TsModule, declaration: TS.Declaration, kind: TS.SyntaxKind): boolean =>
  !!getModifiers(ts, declaration)?.some((modifier) => modifier.kind === kind);

/**
 * The keys that every member has.
 */
const memberBase = (
  host: TsReaderHost,
  containerDoc: TsContainerDoc,
  symbol: TS.Symbol,
  declaration: TS.Declaration,
) => {
  const { ts } = host;
  const info = fileInfo(declaration, containerDoc.basePath);
  return {
    host,
    containerDoc,
    symbol,
    declaration,
    docType: 'member',
    path: '',
    outputPath: '',
    content: getContent(ts, declaration),
    basePath: containerDoc.basePath,
    fileInfo: info,
    startingLine: info.startLine + (info.startCharacter ? 1 : 0),
    endingLine: info.endLine,
    typeChecker: containerDoc.typeChecker,
    moduleDoc: containerDoc.moduleDoc,
    accessibility: getAccessibility(ts, declaration),
    decorators: getDecorators(ts, declaration),
    type: getDeclarationTypeText(ts, declaration),
    /* eslint-disable no-bitwise */
    isOptional: !!(symbol.flags & ts.SymbolFlags.Optional),
    isGetAccessor: !!(symbol.flags & ts.SymbolFlags.GetAccessor),
    isSetAccessor: !!(symbol.flags & ts.SymbolFlags.SetAccessor),
    isCallMember: !!(symbol.flags & ts.SymbolFlags.Signature && symbol.name === '__call'),
    isNewMember: !!(symbol.flags & ts.SymbolFlags.Signature && symbol.name === '__new'),
    /* eslint-enable no-bitwise */
    isReadonly: hasModifier(ts, declaration, ts.SyntaxKind.ReadonlyKeyword),
    isAbstract: hasModifier(ts, declaration, ts.SyntaxKind.AbstractKeyword),
    isStatic: hasModifier(ts, declaration, ts.SyntaxKind.StaticKeyword),
  };
};

const methodName = (symbol: TS.Symbol): string => {
  switch (symbol.name) {
    case '__new':
      return 'new ';
    case '__constructor':
      return 'constructor';
    case '__call':
      return '';
    default:
      return symbol.name;
  }
};

/**
 * Creates the doc of a method, a constructor, a call signature, or one of their overloads.
 * Overloads get an index in their anchor, like `method_1()`.
 */
export const createMethodDoc = (
  host: TsReaderHost,
  containerDoc: TsContainerDoc,
  symbol: TS.Symbol,
  declaration: TS.Declaration,
  overloads: Array<TsMethodDoc> = [],
): TsMethodDoc => {
  const doc = <TsMethodDoc><unknown>{
    ...memberBase(host, containerDoc, symbol, declaration),
    overloads,
    name: methodName(symbol),
  };
  // the parameters are created before the method has an id, they get theirs below
  doc.parameterDocs = getParameters(doc);
  doc.parameters = doc.parameterDocs.map((param) => param.paramText);
  const isOverload = !(<TS.FunctionLikeDeclaration>declaration).body;
  const overloadIndex = isOverload ? (symbol.getDeclarations() ?? []).indexOf(declaration) : -1;
  doc.anchor = `${doc.name.trim() || 'call'}${overloadIndex >= 0 ? `_${overloadIndex}` : ''}()`;
  doc.id = `${containerDoc.id}.${doc.anchor}`;
  doc.aliases = [doc.anchor, ...containerDoc.aliases.map((alias) => `${alias}.${doc.anchor}`)];
  doc.typeParameters = getTypeParametersText(host.ts, declaration);
  doc.parameterDocs.forEach((param) => {
    param.id = `${doc.id}~${param.name}`;
    param.aliases = doc.aliases.map((alias) => `${alias}~${param.name}`);
  });
  return doc;
};

/**
 * Creates the doc of the getter or setter of an accessor property.
 */
const createAccessorDoc = (host: TsReaderHost, accessorType: 'get' | 'set', propertyDoc: TsPropertyDoc, declaration: TS.Declaration): TsMethodDoc => {
  const doc = createMethodDoc(host, propertyDoc.containerDoc, propertyDoc.symbol, declaration);
  doc.accessorType = accessorType;
  doc.propertyDoc = propertyDoc;
  doc.docType = `${accessorType}-accessor-info`;
  doc.name = `${propertyDoc.name}:${accessorType}`;
  doc.id = `${propertyDoc.id}:${accessorType}`;
  doc.aliases = propertyDoc.aliases.map((alias) => `${alias}:${accessorType}`);
  doc.anchor = doc.name;
  return doc;
};

/**
 * Creates the doc of a property, an enum member, or an accessor property.
 * An accessor property takes its declaration from its getter, and what the getter lacks from its setter.
 */
export const createPropertyDoc = (
  host: TsReaderHost,
  containerDoc: TsContainerDoc,
  symbol: TS.Symbol,
  declaration: TS.Declaration | null,
  getAccessorDeclaration: TS.GetAccessorDeclaration | null,
  setAccessorDeclaration: TS.SetAccessorDeclaration | null,
): TsPropertyDoc => {
  const name = symbol.name;
  const doc = <TsPropertyDoc><unknown>{
    ...memberBase(host, containerDoc, symbol, <TS.Declaration>(declaration || getAccessorDeclaration || setAccessorDeclaration)),
    name,
    anchor: name,
    id: `${containerDoc.id}.${name}`,
    aliases: [name, ...containerDoc.aliases.map((alias) => `${alias}.${name}`)],
  };
  doc.getAccessor = getAccessorDeclaration && createAccessorDoc(host, 'get', doc, getAccessorDeclaration);
  doc.setAccessor = setAccessorDeclaration && createAccessorDoc(host, 'set', doc, setAccessorDeclaration);
  if (doc.setAccessor) {
    doc.type = doc.type || doc.setAccessor.parameterDocs[0].type || '';
    doc.content = doc.content || doc.setAccessor.content || '';
    doc.decorators = doc.decorators || doc.setAccessor.decorators;
  }
  return doc;
};

/**
 * Creates the docs of the members of a class, interface or enum, in the order they are declared.
 * The prototype, type parameters and constructors are left out, and private members if `hidePrivateMembers` is set.
 * The overloads of a method are kept on the method's doc.
 */
export const getMemberDocs = (
  host: TsReaderHost,
  containerDoc: TsContainerDoc,
  members: TS.SymbolTable,
  hidePrivateMembers: boolean,
): Array<TsMemberDoc> => {
  const { ts } = host;
  /* eslint-disable no-bitwise */
  const methodFlags = ts.SymbolFlags.Method | ts.SymbolFlags.Signature | ts.SymbolFlags.Constructor | ts.SymbolFlags.Accessor;
  const propertyFlags = ts.SymbolFlags.Property | ts.SymbolFlags.EnumMember;
  const ignoredFlags = ts.SymbolFlags.Prototype | ts.SymbolFlags.TypeParameter | ts.SymbolFlags.Constructor;
  const memberDocs: Array<TsMemberDoc> = [];

  members.forEach((member) => {
    const flags = member.getFlags();
    if (flags & ignoredFlags) {
      return;
    }
    if (hidePrivateMembers && getAccessibility(ts, member.valueDeclaration) === 'private') {
      return;
    }

    const overloads: Array<TsMethodDoc> = [];
    let memberDoc: TsMemberDoc | null = null;
    let getAccessor: TS.GetAccessorDeclaration | null = null;
    let setAccessor: TS.SetAccessorDeclaration | null = null;

    for (const declaration of member.getDeclarations() ?? []) {
      if (flags & methodFlags) {
        if (ts.isGetAccessor(declaration)) {
          getAccessor = declaration;
        } else if (ts.isSetAccessor(declaration)) {
          setAccessor = declaration;
        } else if ((<TS.FunctionLikeDeclaration>declaration).body) {
          memberDoc = createMethodDoc(host, containerDoc, member, declaration, overloads);
        } else {
          overloads.push(createMethodDoc(host, containerDoc, member, declaration, overloads));
        }
      } else if (flags & propertyFlags) {
        memberDoc = createPropertyDoc(host, containerDoc, member, declaration, null, null);
      } else {
        throw new Error(`Unknown member type for member ${member.name}`);
      }
    }
    /* eslint-enable no-bitwise */

    if (getAccessor || setAccessor) {
      memberDoc = createPropertyDoc(host, containerDoc, member, null, getAccessor, setAccessor);
    }
    // an interface or abstract class method has no body, its first overload is the method
    memberDocs.push(<TsMemberDoc>(memberDoc || overloads.shift()));
  });

  return memberDocs;
};
