import {
  parse,
  type DefinitionNode,
  type FragmentDefinitionNode,
} from 'graphql';
import {
  existsSync,
  readFileSync,
} from 'node:fs';
import {
  dirname,
  join,
  resolve,
} from 'node:path';
import * as ts from 'typescript';

/**
 * A GraphQL document that is written as a `gql` template in a TypeScript file.
 */
export interface GraphqlDocument {
  file: string;
  /**
   * The operations and fragments that the template itself has.
   */
  definitions: ReadonlyArray<DefinitionNode>;
  /**
   * The fragments that the document can spread, by name: its own and those of the documents that it interpolates.
   */
  fragments: Map<string, FragmentDefinitionNode>;
  /**
   * Why the document could not be read without running the file that has it.
   */
  unreadable?: string;
  /**
   * Gives the line and the column in the file of an offset in the document, both from 1.
   */
  position: (offset: number) => { line: number; column: number };
}

/**
 * The functions that build the extension points of a document.
 * What they add is not known before the driver runs, so the document is read without it.
 */
const EXTENSION_POINTS = ['daffBuildFragmentNameSpread', 'daffBuildFragmentDefinition'];

const OPERATION_NAME = /\b(query|mutation|subscription|fragment)\s*$/;

interface Declaration {
  file: ts.SourceFile;
  node: ts.Node;
}

/**
 * Reads the `gql` templates of TypeScript files as GraphQL documents, without running the files.
 *
 * An interpolation in a template is resolved by what it refers to:
 * - Another document, or a function that returns one, adds its fragments to the document. Imports and exports are followed to find it.
 * - An extension point is left out.
 * - Anything else in the place of the name of an operation or fragment is replaced with a placeholder.
 * - Anything else makes the document unreadable.
 *
 * @param packages - The directory that has the packages of the workspace.
 * @param scope - The npm scope of the packages, such as `@daffodil`.
 * @param contents - The contents of the files to read from here and not from the disk, by path. An editor has those of a file that is not saved.
 */
export const createDocumentReader = (packages: string, scope: string, contents = new Map<string, string>()): (file: string) => Array<GraphqlDocument> => {
  const sources = new Map<string, ts.SourceFile | undefined>();
  const documents = new Map<ts.Node, GraphqlDocument>();

  const sourceOf = (file: string): ts.SourceFile | undefined => {
    if (!sources.has(file)) {
      const text = contents.has(file) || !existsSync(file) ? contents.get(file) : readFileSync(file, 'utf-8');
      sources.set(file, text === undefined ? undefined : ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
    }
    return sources.get(file);
  };

  const entryPointOf = (directory: string): string => {
    const config = join(directory, 'ng-package.json');
    const entryFile = existsSync(config) ? JSON.parse(readFileSync(config, 'utf-8')).lib?.entryFile : undefined;
    return join(directory, entryFile || 'src/index.ts');
  };

  const moduleOf = (from: string, specifier: string): ts.SourceFile | undefined => {
    if (specifier.startsWith('.')) {
      const path = resolve(dirname(from), specifier);
      return sourceOf(`${path}.ts`) || sourceOf(join(path, 'index.ts'));
    }
    return specifier.startsWith(`${scope}/`)
      ? sourceOf(entryPointOf(join(packages, specifier.slice(scope.length + 1))))
      : undefined;
  };

  const specifierOf = (declaration: ts.ImportDeclaration | ts.ExportDeclaration): string =>
    ts.isStringLiteral(declaration.moduleSpecifier) ? declaration.moduleSpecifier.text : '';

  const declaredIn = (file: ts.SourceFile, name: string): Declaration | undefined => {
    const node = file.statements
      .flatMap((statement): Array<ts.Node> => ts.isVariableStatement(statement) ? [...statement.declarationList.declarations] : [statement])
      .find((statement) => (ts.isVariableDeclaration(statement) || ts.isFunctionDeclaration(statement)) && statement.name?.getText() === name);
    return node ? { file, node } : undefined;
  };

  const exportedFrom = (file: ts.SourceFile | undefined, name: string, seen = new Set<string>()): Declaration | undefined => {
    if (!file || seen.has(file.fileName)) {
      return undefined;
    }
    seen.add(file.fileName);

    const local = declaredIn(file, name);
    if (local) {
      return local;
    }
    for (const statement of file.statements) {
      if (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier) {
        continue;
      }
      const target = moduleOf(file.fileName, specifierOf(statement));
      const clause = statement.exportClause;
      if (!clause) {
        const found = exportedFrom(target, name, seen);
        if (found) {
          return found;
        }
      } else if (ts.isNamedExports(clause)) {
        const element = clause.elements.find((candidate) => candidate.name.text === name);
        if (element) {
          return exportedFrom(target, (element.propertyName || element.name).text, seen);
        }
      }
    }
    return undefined;
  };

  /**
   * Finds what a name in a file refers to: a declaration of the file, or one that the file imports.
   */
  const declarationOf = (file: ts.SourceFile, name: string): Declaration | undefined => {
    const local = declaredIn(file, name);
    if (local) {
      return local;
    }
    for (const statement of file.statements) {
      if (!ts.isImportDeclaration(statement)) {
        continue;
      }
      const bindings = statement.importClause?.namedBindings;
      const element = bindings && ts.isNamedImports(bindings)
        ? bindings.elements.find((candidate) => candidate.name.text === name)
        : undefined;
      if (element) {
        return exportedFrom(moduleOf(file.fileName, specifierOf(statement)), (element.propertyName || element.name).text);
      }
    }
    return undefined;
  };

  const isTemplate = (node: ts.Node): node is ts.TaggedTemplateExpression =>
    ts.isTaggedTemplateExpression(node) && node.tag.getText() === 'gql';

  const templatesIn = (node: ts.Node): Array<ts.TaggedTemplateExpression> =>
    isTemplate(node) ? [node] : node.getChildren().flatMap(templatesIn);

  const read = (file: ts.SourceFile, node: ts.TaggedTemplateExpression): GraphqlDocument => {
    if (documents.has(node)) {
      return documents.get(node);
    }
    const start = node.template.getStart() + 1;
    const document: GraphqlDocument = {
      file: file.fileName,
      definitions: [],
      fragments: new Map(),
      position: (offset) => {
        const { line, character } = file.getLineAndCharacterOfPosition(start + offset);
        return { line: line + 1, column: character + 1 };
      },
    };
    documents.set(node, document);

    let text = file.text.slice(start, node.template.getEnd() - 1);
    const interpolated: Array<GraphqlDocument> = [];

    if (ts.isTemplateExpression(node.template)) {
      let previous: ts.Node = node.template.head;
      node.template.templateSpans.forEach((span) => {
        // An interpolation is replaced by text of the same length, so that offsets in the document are offsets in the file.
        const from = previous.getEnd() - 2 - start;
        const to = span.literal.getStart() + 1 - start;
        const blank = text.slice(from, to).replace(/[^\n]/g, ' ');
        const expression = ts.isCallExpression(span.expression) ? span.expression.expression : span.expression;
        const declaration = ts.isIdentifier(expression) ? declarationOf(file, expression.text) : undefined;
        const [template] = declaration ? templatesIn(declaration.node) : [];
        let replacement = blank;

        if (template) {
          interpolated.push(read(declaration.file, template));
        } else if (OPERATION_NAME.test(text.slice(0, from))) {
          replacement = `x${blank.slice(1)}`;
        } else if (!EXTENSION_POINTS.includes(expression.getText())) {
          document.unreadable = `\${${span.expression.getText()}} cannot be read without running it`;
        }
        text = text.slice(0, from) + replacement + text.slice(to);
        previous = span.literal;
      });
    }
    if (document.unreadable) {
      return document;
    }

    try {
      document.definitions = parse(text).definitions;
    } catch (error) {
      document.unreadable = error.message;
      return document;
    }
    document.definitions.forEach((definition) => {
      if (definition.kind === 'FragmentDefinition') {
        document.fragments.set(definition.name.value, definition);
      }
    });
    interpolated.forEach((other) => {
      other.fragments.forEach((fragment, name) => {
        if (!document.fragments.has(name)) {
          document.fragments.set(name, fragment);
        }
      });
    });

    return document;
  };

  return (file) => {
    const source = sourceOf(file);
    return source ? templatesIn(source).map((template) => read(source, template)) : [];
  };
};
