import type { ApiDoc } from './config';
import type {
  TS,
  TsModule,
} from '../ts/typescript';

/**
 * Prints the return type of a method or function doc.
 * Dgeni quirk: the doc itself is passed to the checker as the signature. The checker reads its `declaration`,
 * and stores the return type on the doc.
 */
export const inferMethodType = (doc: ApiDoc): string =>
  doc.typeChecker.typeToString(doc.typeChecker.getReturnTypeOfSignature(<TS.Signature><unknown>doc));

/**
 * Returns the declared type of a symbol.
 *
 * Dgeni quirk: Dgeni asked for the type of the symbol at a location, but passed a type as the location.
 * TypeScript 3.9 answered with the declared type of the symbol. Newer versions fail on it,
 * and have a method that returns the declared type.
 */
const declaredType = (checker: TS.TypeChecker, symbol: TS.Symbol, location: TS.Type): TS.Type =>
  typeof checker.getTypeOfSymbol === 'function'
    ? checker.getTypeOfSymbol(symbol)
    : checker.getTypeOfSymbolAtLocation(symbol, <TS.Node><unknown>location);

/**
 * Returns the default of a type parameter, or else its constraint.
 * Returns the type itself when it is not a type parameter, or when the type parameter has neither.
 */
const bindTypeParameter = (checker: TS.TypeChecker, ts: TsModule, type: TS.Type): TS.Type => {
  // eslint-disable-next-line no-bitwise
  if (!(type.getFlags() & ts.TypeFlags.TypeParameter)) {
    return type;
  }
  return checker.getDefaultFromTypeParameter(<TS.TypeParameter>type) ?? type.getConstraint() ?? type;
};

/**
 * Prints the type of a property, as a property of its container when one is given.
 * A type that is `any` falls back to the type that the property was declared with.
 *
 * @param bindTypeParameters whether a type that is a type parameter of the container prints as its default or constraint.
 * A host directive's members need this, since a host directive can't be given type arguments.
 */
export const inferPropType = (prop: ApiDoc, container?: TS.Declaration, bindTypeParameters = false): string => {
  const checker: TS.TypeChecker = prop.typeChecker;
  let inferredType: TS.Type;
  if (container) {
    const klass = checker.getTypeAtLocation(container);
    const property = klass.getProperty(prop.name);
    inferredType = property
      ? declaredType(checker, property, klass)
      : checker.getTypeAtLocation(prop.declaration);
  } else {
    inferredType = checker.getTypeAtLocation(prop.declaration);
  }
  if (bindTypeParameters) {
    inferredType = bindTypeParameter(checker, prop.host.ts, inferredType);
  }
  // eslint-disable-next-line no-bitwise
  return inferredType.getFlags() & prop.host.ts.TypeFlags.Any ? prop.type : checker.typeToString(inferredType);
};
