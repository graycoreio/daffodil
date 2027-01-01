import * as ts from 'typescript';

/**
 * A change to a property of a JSON document.
 */
export interface DaffVersioningJsonEdit {
  /**
   * The keys that lead to the property, starting from the root object.
   */
  path: Array<string>;
  /**
   * The new value of the property, or `undefined` to remove it.
   */
  value: unknown;
}

const parse = (text: string): { source: ts.JsonSourceFile; root: ts.ObjectLiteralExpression } => {
  const source = ts.parseJsonText('file.json', text);
  const root = source.statements[0]?.expression;
  const diagnostics: ReadonlyArray<ts.Diagnostic> = (source as any).parseDiagnostics ?? [];
  if (diagnostics.length) {
    throw new Error(ts.flattenDiagnosticMessageText(diagnostics[0].messageText, '\n'));
  }
  if (!root || !ts.isObjectLiteralExpression(root)) {
    throw new Error('The file does not contain a JSON object.');
  }
  return { source, root };
};

export const findProperty = (object: ts.ObjectLiteralExpression, name: string): ts.PropertyAssignment | undefined =>
  object.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && ts.isStringLiteral(p.name) && p.name.text === name);

export const lineIndent = (text: string, position: number): string => {
  const lineStart = text.lastIndexOf('\n', position - 1) + 1;
  return text.slice(lineStart).match(/^[ \t]*/)?.[0] ?? '';
};

export const splice = (text: string, start: number, end: number, insert: string) => text.slice(0, start) + insert + text.slice(end);

const format = (value: unknown, indent: string, unit: string) => JSON.stringify(value, null, unit).replace(/\n/g, `\n${indent}`);

const applyEdit = (text: string, edit: DaffVersioningJsonEdit, unit: string): string => {
  const { source, root } = parse(text);

  let object = root;
  let property: ts.PropertyAssignment | undefined;
  let depth = 0;
  for (; depth < edit.path.length; depth++) {
    property = findProperty(object, edit.path[depth]);
    if (!property || depth === edit.path.length - 1) {
      break;
    }
    if (!ts.isObjectLiteralExpression(property.initializer)) {
      throw new Error(`${edit.path.slice(0, depth + 1).join('.')} is not an object.`);
    }
    object = property.initializer;
  }

  if (edit.value === undefined) {
    if (!property) {
      return text;
    }
    const index = object.properties.indexOf(property);
    const next = object.properties[index + 1];
    const previous = object.properties[index - 1];
    if (next) {
      return splice(text, property.getStart(source), next.getStart(source), '');
    }
    if (previous) {
      return splice(text, previous.end, property.end, '');
    }
    return splice(text, object.getStart(source), object.end, '{}');
  }

  if (property) {
    return splice(text, property.initializer.getStart(source), property.initializer.end, format(edit.value, lineIndent(text, property.getStart(source)), unit));
  }

  // nest the value under the part of the path that does not exist yet
  const name = edit.path[depth];
  const value = edit.path.slice(depth + 1).reduceRight((acc, key) => ({ [key]: acc }), edit.value);
  const last = object.properties[object.properties.length - 1];
  if (last) {
    const lastIndent = lineIndent(text, last.getStart(source));
    return splice(text, last.end, last.end, `,\n${lastIndent}${JSON.stringify(name)}: ${format(value, lastIndent, unit)}`);
  }
  const objectIndent = lineIndent(text, object.getStart(source));
  const indent = objectIndent + unit;
  return splice(text, object.getStart(source), object.end, `{\n${indent}${JSON.stringify(name)}: ${format(value, indent, unit)}\n${objectIndent}}`);
};

/**
 * Parses the text of a JSON file that may contain comments and trailing commas, as `project.json` and `tsconfig.json` files may.
 */
export const daffVersioningParseJsonText = <T = any>(text: string): T => {
  parse(text);
  return ts.parseConfigFileTextToJson('file.json', text).config;
};

/**
 * Sets or removes properties in the text of a JSON file.
 * Comments, trailing commas and formatting elsewhere in the file are preserved.
 */
export const daffVersioningUpdateJsonText = (text: string, edits: Array<DaffVersioningJsonEdit>): string => {
  const unit = text.includes('\n\t') ? '\t' : '  ';
  return edits.reduce((acc, edit) => applyEdit(acc, edit, unit), text);
};
