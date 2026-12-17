import type { ParsedDecorator } from './decorators';
import type { FileInfo } from './file-info';
import type {
  TS,
  TsModule,
} from './typescript';

/**
 * What every doc of a program shares: the `typescript` module and the program's type checker.
 */
export interface TsReaderHost {
  ts: TsModule;
  checker: TS.TypeChecker;
}

/**
 * The docs read from a TypeScript program.
 *
 * The docs are plain mutable objects, like the ones the doc generators built on them expect.
 * Later stages add their own keys to them.
 */
export interface TsDoc {
  docType: string;
  name: string;
  id: string;
  aliases: Array<string>;
  path: string;
  outputPath: string;
  content: string;
  fileInfo: FileInfo;
  startingLine: number;
  endingLine: number;
  basePath: string;
  typeChecker: TS.TypeChecker;
  declaration: TS.Declaration;
  [key: string]: any;
}

/**
 * A source file of the program that was asked for, and the docs of its exports.
 */
export interface TsModuleDoc extends TsDoc {
  symbol: TS.Symbol;
  hidePrivateMembers: boolean;
  exports: Array<TsDoc>;
}

/**
 * The parts of a doc that come from an exported symbol, or from a parameter of a callable.
 */
export interface TsApiDoc extends TsDoc {
  host: TsReaderHost;
  moduleDoc: TsModuleDoc;
  symbol: TS.Symbol;
  aliasSymbol?: TS.Symbol;
  originalModule: string;
}

/**
 * A class or interface that a class-like doc extends or implements.
 */
export interface TsHeritageInfo {
  type: TS.ExpressionWithTypeArguments;
  text: string;
  symbol?: TS.Symbol;
  doc?: TsClassLikeDoc;
}

export interface TsContainerDoc extends TsApiDoc {
  members: Array<TsMemberDoc>;
}

export interface TsClassLikeDoc extends TsContainerDoc {
  decorators: Array<ParsedDecorator> | undefined;
  extendsClauses: Array<TsHeritageInfo>;
  implementsClauses: Array<TsHeritageInfo>;
  descendants: Array<TsClassLikeDoc>;
  typeParams: string;
}

export interface TsClassDoc extends TsClassLikeDoc {
  statics: Array<TsMemberDoc>;
  isAbstract: boolean | undefined;
  constructorDoc?: TsMethodDoc;
}

export interface TsParameterContainer extends TsDoc {
  host: TsReaderHost;
  moduleDoc: TsModuleDoc;
  parameterDocs: Array<TsParameterDoc>;
  parameters: Array<string>;
}

export interface TsParameterDoc extends TsApiDoc {
  container: TsParameterContainer;
  type: string | undefined;
  isOptional: boolean;
  isRestParam: boolean;
  defaultValue: string | undefined;
  paramText: string;
  description: string;
}

export interface TsFunctionDoc extends TsApiDoc, TsParameterContainer {
  typeParameters: string;
  containerDoc: TsModuleDoc;
  type: string;
  overloads: Array<TsOverloadDoc>;
}

export interface TsOverloadDoc extends TsApiDoc, TsParameterContainer {
  functionDoc: TsFunctionDoc;
  type: string;
  containerDoc: TsModuleDoc;
}

export interface TsMemberDoc extends TsDoc {
  host: TsReaderHost;
  containerDoc: TsContainerDoc;
  symbol: TS.Symbol;
  moduleDoc: TsModuleDoc;
  accessibility: 'public' | 'protected' | 'private';
  decorators: Array<ParsedDecorator> | undefined;
  type: string;
  isOptional: boolean;
  isGetAccessor: boolean;
  isSetAccessor: boolean;
  isReadonly: boolean;
  isAbstract: boolean;
  isStatic: boolean;
  anchor: string;
}

export interface TsPropertyDoc extends TsMemberDoc {
  getAccessor: TsMethodDoc | null;
  setAccessor: TsMethodDoc | null;
}

/**
 * Whether a member doc is a method, a constructor, a call signature or an accessor, rather than a property.
 */
export const isTsMethodDoc = (doc: TsMemberDoc): doc is TsMethodDoc => 'parameterDocs' in doc;

export interface TsMethodDoc extends TsMemberDoc, TsParameterContainer {
  overloads: Array<TsMethodDoc>;
  typeParameters: string;
}
