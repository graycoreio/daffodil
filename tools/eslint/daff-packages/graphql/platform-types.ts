import * as ts from 'typescript';

/**
 * The names of the types that the operations of a schema start on.
 */
export interface PlatformRootTypes {
  query: string;
  mutation: string;
  subscription: string;
}

/**
 * The names that GraphQL gives the root types of a schema that does not name them.
 */
export const DEFAULT_ROOT_TYPES: PlatformRootTypes = {
  query: 'Query',
  mutation: 'Mutation',
  subscription: 'Subscription',
};

/**
 * What the checks need from the GraphQL schema of a version of a platform.
 */
export interface PlatformSchema {
  /**
   * The type that each kind of operation starts on.
   */
  roots: PlatformRootTypes;
  /**
   * The type that each field of a type returns, by the name of the type and then of the field.
   * A field that returns a scalar or an enum has no type.
   */
  fields: Map<string, Map<string, string | undefined>>;
  /**
   * The object types that each interface or union can resolve to, by the name of the interface or union.
   * A union has no fields of its own.
   */
  possibleTypes: Map<string, Array<string>>;
}

/**
 * Reads the schema of a version of a platform from the types that were generated from it.
 *
 * @param source - The contents of the generated types, such as `generated-magento-types.ts`.
 * @param prefix - The prefix that the generated types add to the name of a GraphQL type, such as `Magento`.
 * @param roots - The types that the operations of the schema start on.
 */
export const parsePlatformTypes = (source: string, prefix: string, roots: PlatformRootTypes = DEFAULT_ROOT_TYPES): PlatformSchema => {
  const file = ts.createSourceFile('types.ts', source, ts.ScriptTarget.Latest, true);
  const interfaces = file.statements
    .filter(ts.isInterfaceDeclaration)
    .filter((declaration) => declaration.name.text.startsWith(prefix));
  const graphqlName = (name: string): string => name.slice(prefix.length);
  const firstReference = (node: ts.Node): string | undefined =>
    ts.isTypeReferenceNode(node) && node.typeName.getText().startsWith(prefix)
      ? graphqlName(node.typeName.getText())
      : ts.forEachChild(node, firstReference);
  const schema: PlatformSchema = { roots, fields: new Map(), possibleTypes: new Map() };

  interfaces.forEach((declaration) => {
    const name = graphqlName(declaration.name.text);

    schema.fields.set(name, new Map(declaration.members
      .filter(ts.isPropertySignature)
      .filter((member) => member.name.getText() !== '__typename')
      .map((member) => [member.name.getText(), member.type ? firstReference(member.type) : undefined])));

    declaration.heritageClauses?.flatMap((clause) => clause.types).forEach((parent) => {
      const parentName = graphqlName(parent.expression.getText());
      schema.possibleTypes.set(parentName, [...(schema.possibleTypes.get(parentName) || []), name]);
    });
  });

  file.statements
    .filter(ts.isTypeAliasDeclaration)
    .filter((declaration) => declaration.name.text.startsWith(prefix) && ts.isUnionTypeNode(declaration.type))
    .forEach((declaration) => {
      const members = ts.isUnionTypeNode(declaration.type) ? declaration.type.types : [];
      if (members.every((member) => ts.isTypeReferenceNode(member) && member.typeName.getText().startsWith(prefix))) {
        schema.fields.set(graphqlName(declaration.name.text), new Map());
        schema.possibleTypes.set(graphqlName(declaration.name.text), members.map((member) => graphqlName(member.getText())));
      }
    });

  return schema;
};
