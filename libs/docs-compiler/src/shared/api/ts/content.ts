import type {
  TS,
  TsModule,
} from './typescript';

const LEADING_STAR = /^[^\S\r\n]*\*[^\S\n\r]?/gm;
const ASTERISK = 42;
const SLASH = 47;

/**
 * Whether a comment range is a JSDoc comment, `/** ... *\/`, and not `/* ... *\/` or `/**\/`.
 */
const isJsDocCommentRange = (ts: TsModule, text: string, range: TS.CommentRange): boolean =>
  range.kind === ts.SyntaxKind.MultiLineCommentTrivia
  && text.charCodeAt(range.pos + 1) === ASTERISK
  && text.charCodeAt(range.pos + 2) === ASTERISK
  && text.charCodeAt(range.pos + 3) !== SLASH;

/**
 * Returns the text of the JSDoc comments of a node, without the comment markers and leading stars.
 *
 * All leading JSDoc comments are joined, like license comments before the real one.
 * Parameters, type parameters and function expressions also take their trailing comments.
 */
export const getContent = (ts: TsModule, declaration: TS.Node | undefined): string => {
  if (!declaration) {
    return '';
  }
  let node = declaration;

  if (ts.isModuleDeclaration(node)) {
    let moduleDeclaration = node;
    // the left side of a dotted module declaration has no comment
    if (moduleDeclaration.body && ts.isModuleDeclaration(moduleDeclaration.body)) {
      return '';
    }
    while (moduleDeclaration.parent && ts.isModuleDeclaration(moduleDeclaration.parent)) {
      moduleDeclaration = moduleDeclaration.parent;
    }
    node = moduleDeclaration;
  }

  // a variable takes the comments of its statement
  if (ts.isVariableDeclaration(node)) {
    node = node.parent?.parent ?? node;
  }

  const text = node.getSourceFile().text;
  const ranges = [
    ...(ts.getLeadingCommentRanges(text, node.pos) ?? []).filter((range) => isJsDocCommentRange(ts, text, range)),
    ...[ts.SyntaxKind.Parameter, ts.SyntaxKind.TypeParameter, ts.SyntaxKind.FunctionExpression, ts.SyntaxKind.ArrowFunction].includes(node.kind)
      ? (ts.getTrailingCommentRanges(text, node.pos) ?? []).filter((range) => isJsDocCommentRange(ts, text, range))
      : [],
  ];

  return ranges.reduce((acc, range) => {
    const comment = text
      .substring(range.pos + '/**'.length, range.end - '*/'.length)
      .replace(LEADING_STAR, '')
      .trim();
    return `${acc}${comment}${range.hasTrailingNewLine ? '\n' : ''}`;
  }, '').trim();
};
