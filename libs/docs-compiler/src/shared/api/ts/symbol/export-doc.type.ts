import { DaffDocsTsBaseDoc } from './base-doc.type';
import {
  DaffDocsTsMemberDoc,
  DaffDocsTsMethodMemberDoc,
} from './member-doc.type';
import { DaffDocsTsParameterDoc } from './parameter-doc.type';
import type {
  DaffDocsApiType,
  DaffDocsTsDecorator,
} from '../../../../contract';

/**
 * A class or interface that a class-like doc extends or implements.
 */
export interface DaffDocsTsHeritageInfo {
  /**
   * The source text of the heritage clause, like `DaffError`.
   */
  text: string;
}

/**
 * An export that contains members, like a class, an interface, or an enum.
 */
export interface DaffDocsTsContainerDoc extends DaffDocsTsBaseDoc {
  members: Array<DaffDocsTsMemberDoc>;
}

/**
 * A class or interface.
 * These can have members, heritage, type parameters, and decorators.
 */
export interface DaffDocsTsClassLikeDoc extends DaffDocsTsContainerDoc {
  decorators: Array<DaffDocsTsDecorator> | undefined;
  extendsClauses: Array<DaffDocsTsHeritageInfo>;
  implementsClauses: Array<DaffDocsTsHeritageInfo>;
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParams: string;
}

/**
 * An exported class.
 */
export interface DaffDocsTsClassDoc extends DaffDocsTsClassLikeDoc {
  docType: DaffDocsApiType.CLASS;
  constructorDoc: DaffDocsTsMethodMemberDoc | undefined;
  statics: Array<DaffDocsTsMemberDoc>;
  isAbstract: boolean | undefined;
}

/**
 * An exported interface.
 */
export interface DaffDocsTsInterfaceDoc extends DaffDocsTsClassLikeDoc {
  docType: DaffDocsApiType.INTERFACE;
}

/**
 * An exported enum.
 */
export interface DaffDocsTsEnumDoc extends DaffDocsTsContainerDoc {
  docType: DaffDocsApiType.ENUM;
}

/**
 * An exported function.
 */
export interface DaffDocsTsFunctionDoc extends DaffDocsTsBaseDoc {
  docType: DaffDocsApiType.FUNCTION;
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParameters: string;
  /**
   * The return type.
   */
  type: string;
  parameterDocs: Array<DaffDocsTsParameterDoc>;
  /**
   * The source text of each parameter.
   */
  parameters: Array<string>;
}

/**
 * An exported type alias.
 */
export interface DaffDocsTsTypeAliasDoc extends DaffDocsTsBaseDoc {
  docType: DaffDocsApiType.TYPE_ALIAS;
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParameters: string;
  /**
   * The source text of the aliased type.
   */
  typeDefinition: string;
}

/**
 * The part of the TypeScript type checker that is used to tell what a const is.
 * It is typed here so that this package does not depend on `typescript`.
 */
export interface DaffDocsTsTypeChecker {
  getTypeOfSymbolAtLocation(symbol: unknown, node: unknown): {
    symbol?: {
      escapedName: string;
    };
  };
}

/**
 * An exported const.
 */
export interface DaffDocsTsConstDoc extends DaffDocsTsBaseDoc {
  docType: DaffDocsApiType.CONST;
  type: string | undefined;
  /**
   * The type checker of the program that the const was read from.
   */
  typeChecker: DaffDocsTsTypeChecker;
  /**
   * The TS symbol of the const.
   */
  symbol: unknown;
  /**
   * The TS variable declaration of the const.
   */
  variableDeclaration: unknown;
}
