import {
  type DaffDocsBuilderSchema,
  daffDocsExtendAngularSchema,
  daffDocsReadAngularSchema,
  type DaffDocsSchemaExtension,
} from './extend-angular-schema.ts';

const docsConfig = {
  type: 'string',
  description: 'The docs config file, relative to the workspace root. Defaults to a docs.config.ts, .mts, .mjs, .js or .json in the root of the project.',
};

/**
 * The options that each docs builder adds to the Angular builder of the same name.
 * They match the types in the builder's `schema.ts`.
 */
export const DAFF_DOCS_BUILDER_SCHEMA_EXTENSIONS: Record<string, DaffDocsSchemaExtension> = {
  'dev-server': {
    title: 'Docs dev server target',
    description: 'Compiles the docs, watches their sources and runs the Angular dev server. Takes the options of @angular/build:dev-server and docsConfig.',
    properties: {
      docsConfig,
    },
  },
  application: {
    title: 'Docs application target',
    description: 'Compiles the docs, then builds the app with the docs as assets. Takes the options of @angular/build:application and the docs options.',
    properties: {
      docsConfig,
      docsAssetsOutput: {
        type: 'string',
        description: 'Where the outDir of the docs config is copied to in the output of the app.',
        default: '/assets',
      },
      docsAssetsIgnore: {
        type: 'array',
        description: 'Globs of the files in the outDir of the docs config that are not copied to the app, relative to the outDir, like docs/search-index/**.',
        items: { type: 'string' },
        default: [],
      },
    },
  },
};

/**
 * The schemas of the docs builders that wrap an Angular builder,
 * by builder name, made from the schemas of the installed `@angular/build`.
 */
export const daffDocsBuilderSchemas = (): Record<string, DaffDocsBuilderSchema> =>
  Object.fromEntries(Object.entries(DAFF_DOCS_BUILDER_SCHEMA_EXTENSIONS).map(([builder, extension]) => [
    builder,
    daffDocsExtendAngularSchema(daffDocsReadAngularSchema(builder), extension),
  ]));
