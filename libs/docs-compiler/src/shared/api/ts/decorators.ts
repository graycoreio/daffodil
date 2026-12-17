import {
  expressionToString,
  nodeToString,
} from './type-text';
import type {
  TS,
  TsModule,
} from './typescript';

/**
 * The value of a decorator argument: a printed expression,
 * the printed elements of an array literal, or the properties of an object literal.
 */
export type DecoratorArgumentInfo = string | Array<string> | { [key: string]: DecoratorArgumentInfo };

export interface ParsedDecorator {
  argumentInfo?: Array<DecoratorArgumentInfo>;
  arguments?: Array<string>;
  expression: TS.Decorator;
  isCallExpression: boolean;
  name: string;
}

/**
 * Returns the decorator nodes of a declaration.
 * TypeScript 4.8 moved decorators into the modifiers, older versions keep them in `decorators`.
 */
const decoratorNodes = (ts: TsModule, declaration: TS.Node): ReadonlyArray<TS.Decorator> | undefined => {
  if (typeof ts.getDecorators === 'function') {
    const decorators = ts.canHaveDecorators(declaration) ? ts.getDecorators(declaration) : undefined;
    // a declaration without decorators has none, like `decorators` was undefined before 4.8
    return decorators && decorators.length > 0 ? decorators : undefined;
  }
  return (<{ decorators?: ReadonlyArray<TS.Decorator> }>declaration).decorators;
};

const parseArgument = (ts: TsModule, argument: TS.Expression): DecoratorArgumentInfo => {
  if (ts.isObjectLiteralExpression(argument)) {
    return argument.properties.reduce<{ [key: string]: DecoratorArgumentInfo }>((acc, property) => {
      if (ts.isPropertyAssignment(property)) {
        acc[nodeToString(ts, property.name)] = parseArgument(ts, property.initializer);
      }
      return acc;
    }, {});
  }
  if (ts.isArrayLiteralExpression(argument)) {
    return argument.elements.map((element) => nodeToString(ts, element));
  }
  return nodeToString(ts, argument);
};

/**
 * Returns the decorators of a declaration with their names and arguments,
 * or `undefined` if it has none.
 */
export const getDecorators = (ts: TsModule, declaration: TS.Node): Array<ParsedDecorator> | undefined =>
  decoratorNodes(ts, declaration)?.map((decorator) => {
    const expression = decorator.expression;
    if (ts.isCallExpression(expression)) {
      return {
        argumentInfo: expression.arguments.map((argument) => parseArgument(ts, argument)),
        arguments: expression.arguments.map((argument) => expressionToString(ts, argument, declaration.getSourceFile())),
        expression: decorator,
        isCallExpression: true,
        name: nodeToString(ts, expression.expression),
      };
    }
    return {
      expression: decorator,
      isCallExpression: false,
      name: nodeToString(ts, expression),
    };
  });
