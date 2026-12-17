import {
  apiDocBase,
  getTypeString,
} from './api-doc';
import type {
  TsParameterContainer,
  TsParameterDoc,
} from './model';
import { nodeToString } from './type-text';
import type { TS } from './typescript';

const paramText = (doc: TsParameterDoc): string => {
  let text = '';
  if (doc.isRestParam) {
    text += '...';
  }
  text += doc.name;
  if (doc.isOptional) {
    text += '?';
  }
  if (doc.type) {
    text += `: ${doc.type}`;
  }
  if (doc.defaultValue) {
    text += ` = ${doc.defaultValue}`;
  }
  return text.trim();
};

/**
 * Creates the doc of a parameter of a function or method.
 * Its type is printed by the type checker.
 */
export const createParameterDoc = (container: TsParameterContainer, symbol: TS.Symbol, declaration: TS.ParameterDeclaration): TsParameterDoc => {
  const host = container.host;
  const doc = <TsParameterDoc>{
    ...apiDocBase(host, container.moduleDoc, symbol, declaration),
    container,
    docType: 'parameter',
    type: getTypeString(host, declaration),
    isOptional: !!declaration.questionToken,
    isRestParam: !!declaration.dotDotDotToken,
    defaultValue: declaration.initializer && nodeToString(host.ts, declaration.initializer),
  };
  doc.paramText = paramText(doc);
  doc.description = doc.content;
  doc.id = `${container.id}~${doc.name}`;
  doc.aliases = (container.aliases || []).map((alias) => `${alias}~${doc.name}`);
  return doc;
};

/**
 * Creates the docs of the parameters of a callable doc, from the signature of its declaration.
 */
export const getParameters = (container: TsParameterContainer): Array<TsParameterDoc> => {
  const { checker } = container.host;
  const declaration = <TS.SignatureDeclaration>container.declaration;
  const signature = checker.getSignatureFromDeclaration(declaration);
  if (!signature) {
    throw new Error(`Invalid call signature in ${declaration.getSourceFile().fileName} at ${declaration.getStart()}`);
  }
  return signature.getParameters().map((parameter) =>
    createParameterDoc(container, parameter, <TS.ParameterDeclaration>parameter.valueDeclaration));
};
