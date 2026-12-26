import * as ts from 'typescript';

/**
 * The key fields of a type: the fields that the cache builds the identity of an object from.
 */
export interface KeyFields {
  /**
   * The sets of fields that identify an object. A selection has to have every field of one of them.
   * A type that always has the same identity has none.
   */
  alternatives: Array<Array<string>>;
  /**
   * Whether the key fields could not be read from the type policy.
   */
  unreadable?: boolean;
}

const strings = (array: ts.ArrayLiteralExpression): Array<string> => array.elements.filter(ts.isStringLiteral).map((element) => element.text);

const arraysIn = (node: ts.Node): Array<Array<string>> => ts.isArrayLiteralExpression(node)
  ? [strings(node)]
  : node.getChildren().flatMap(arraysIn);

/**
 * Reads the key fields of a `keyFields` function without running it.
 * - A function that takes nothing gives every object the same identity.
 * - A function that destructures its argument uses the fields that it names.
 * - Any other function uses one of the arrays that it has.
 */
const keyFieldsOfFunction = (fn: ts.ArrowFunction | ts.FunctionExpression): KeyFields => {
  const [parameter] = fn.parameters;
  if (!parameter) {
    return { alternatives: []};
  }
  if (ts.isObjectBindingPattern(parameter.name)) {
    return { alternatives: [parameter.name.elements.map((element) => (element.propertyName || element.name).getText())]};
  }
  const alternatives = arraysIn(fn.body);
  return alternatives.length ? { alternatives } : { alternatives: [], unreadable: true };
};

/**
 * Reads the key fields of each type from the type policies of a driver, without running them.
 *
 * @param source - The contents of the file that defines the type policies.
 */
export const parseKeyFields = (source: string): Map<string, KeyFields> => {
  const file = ts.createSourceFile('type-policies.ts', source, ts.ScriptTarget.Latest, true);
  const keyFields = new Map<string, KeyFields>();

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node)
      && node.name.getText() === 'keyFields'
      && ts.isObjectLiteralExpression(node.parent)
      && ts.isPropertyAssignment(node.parent.parent)
    ) {
      const type = node.parent.parent.name.getText();
      const value = node.initializer;
      if (ts.isArrayLiteralExpression(value)) {
        keyFields.set(type, { alternatives: [strings(value)]});
      } else if (ts.isArrowFunction(value) || ts.isFunctionExpression(value)) {
        keyFields.set(type, keyFieldsOfFunction(value));
      } else {
        keyFields.set(type, { alternatives: [], unreadable: true });
      }
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  return keyFields;
};
