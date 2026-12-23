import {
  json,
  schema,
} from '@angular-devkit/core';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsBuilderSchemas } from './builder-schemas.ts';

/**
 * Validates options against a schema the way Architect validates the options of a target.
 */
const validate = async (builderSchema: object, options: json.JsonObject) => {
  const validator = await new schema.CoreSchemaRegistry().compile(<json.JsonObject>builderSchema);
  return validator(options);
};

describe('daffDocsBuilderSchemas', () => {
  const schemas = daffDocsBuilderSchemas();

  it('should accept the options of @angular/build:application and the docs options for application', async () => {
    const result = await validate(schemas['application'], {
      browser: 'src/main.ts',
      tsConfig: 'tsconfig.app.json',
      docsConfig: 'docs.config.ts',
      docsAssetsOutput: '/docs-assets',
      docsAssetsIgnore: ['docs/search-index/**'],
    });

    expect(result.success).toEqual(true);
  });

  it('should reject an option that neither application nor @angular/build:application has', async () => {
    const result = await validate(schemas['application'], {
      browser: 'src/main.ts',
      tsConfig: 'tsconfig.app.json',
      docsConfg: 'docs.config.ts',
    });

    expect(result.success).toEqual(false);
  });

  it('should accept the options of @angular/build:dev-server and docsConfig for dev-server', async () => {
    const result = await validate(schemas['dev-server'], {
      buildTarget: 'app:build',
      port: 4200,
      docsConfig: 'docs.config.ts',
    });

    expect(result.success).toEqual(true);
  });

  it('should reject an option that neither dev-server nor @angular/build:dev-server has', async () => {
    const result = await validate(schemas['dev-server'], {
      buildTarget: 'app:build',
      docsAssetsOutput: '/assets',
    });

    expect(result.success).toEqual(false);
  });

  it('should be the committed schema.json of application', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'application', 'schema.json'), 'utf8'));

    expect(committed).toEqual(JSON.parse(JSON.stringify(schemas['application'])));
  });

  it('should be the committed schema.json of dev-server', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dev-server', 'schema.json'), 'utf8'));

    expect(committed).toEqual(JSON.parse(JSON.stringify(schemas['dev-server'])));
  });
});
