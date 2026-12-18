import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as path from 'node:path';

/**
 * A JSON schema of builder options.
 */
export interface DaffDocsBuilderSchema {
  title?: string;
  description?: string;
  properties: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * What a docs builder adds to the schema of the Angular builder it wraps.
 */
export interface DaffDocsSchemaExtension {
  /**
   * The title of the docs builder's schema.
   */
  title: string;
  /**
   * The description of the docs builder's schema.
   */
  description: string;
  /**
   * The options that the docs builder adds, as JSON schema properties.
   */
  properties: Record<string, unknown>;
}

/**
 * Reads the schema of a builder of `@angular/build`, such as `application`.
 * `@angular/build` is resolved from the working directory, since this runs both as an ES module and as CommonJS.
 */
export const daffDocsReadAngularSchema = (builder: string): DaffDocsBuilderSchema => {
  const angularBuild = path.dirname(createRequire(path.join(process.cwd(), 'index.js')).resolve('@angular/build/package.json'));
  return JSON.parse(fs.readFileSync(path.join(angularBuild, 'src', 'builders', builder, 'schema.json'), 'utf8'));
};

/**
 * Adds the options of a docs builder to the schema of the Angular builder it wraps.
 * The Angular schema rejects options it doesn't list, so the docs options are added to its `properties`.
 *
 * Throws if the Angular schema already has an option of the same name.
 */
export const daffDocsExtendAngularSchema = (
  angular: DaffDocsBuilderSchema,
  extension: DaffDocsSchemaExtension,
): DaffDocsBuilderSchema => {
  const taken = Object.keys(extension.properties).filter((name) => name in angular.properties);
  if (taken.length) {
    throw new Error(`The Angular builder already has the options ${taken.join(', ')}.`);
  }

  return {
    ...angular,
    title: extension.title,
    description: extension.description,
    properties: {
      ...extension.properties,
      ...angular.properties,
    },
  };
};
