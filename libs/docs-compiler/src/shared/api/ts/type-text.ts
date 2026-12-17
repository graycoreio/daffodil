import type {
  TS,
  TsModule,
} from './typescript';

const printers = new WeakMap<TsModule, TS.Printer>();

/**
 * A printer that uses line feeds on every platform and leaves out comments.
 */
const printer = (ts: TsModule): TS.Printer => {
  let existing = printers.get(ts);
  if (!existing) {
    existing = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed, removeComments: true });
    printers.set(ts, existing);
  }
  return existing;
};

/**
 * Prints a node as TypeScript, without comments.
 */
export const nodeToString = (ts: TsModule, node: TS.Node): string =>
  printer(ts).printNode(ts.EmitHint.Unspecified, node, node.getSourceFile());

/**
 * Prints an expression as TypeScript, without comments.
 */
export const expressionToString = (ts: TsModule, node: TS.Expression, sourceFile: TS.SourceFile): string =>
  printer(ts).printNode(ts.EmitHint.Expression, node, sourceFile);

/**
 * Returns the text of a declaration's type as it is written:
 * its type annotation, the declaration itself for a type parameter,
 * or else its initializer, without the arguments of a `new` expression.
 */
export const getDeclarationTypeText = (ts: TsModule, declaration: TS.Node): string => {
  const type = (<{ type?: TS.TypeNode }>declaration).type;
  if (type) {
    return nodeToString(ts, type);
  }
  if (ts.isTypeParameterDeclaration(declaration)) {
    return nodeToString(ts, declaration);
  }
  const initializer = (<{ initializer?: TS.Expression }>declaration).initializer;
  if (initializer) {
    if (ts.isNewExpression(initializer)) {
      const typeArguments = initializer.typeArguments
        ? `<${initializer.typeArguments.map((typeArgument) => nodeToString(ts, typeArgument)).join(', ')}>`
        : '';
      return nodeToString(ts, initializer.expression) + typeArguments;
    }
    return nodeToString(ts, initializer);
  }
  return '';
};

/**
 * Returns the type parameters of a declaration, such as `<T, U>`, or `''` if it has none.
 */
export const getTypeParametersText = (ts: TsModule, declaration: TS.Node): string => {
  const typeParameters = (<{ typeParameters?: ReadonlyArray<TS.TypeParameterDeclaration> }>declaration).typeParameters;
  return typeParameters
    ? `<${typeParameters.map((typeParameter) => getDeclarationTypeText(ts, typeParameter)).join(', ')}>`
    : '';
};
