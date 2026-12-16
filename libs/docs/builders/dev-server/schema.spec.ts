import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  describe,
  expect,
  it,
} from 'vitest';

describe('the @daffodil/docs:dev-server schema', () => {
  // schema.json is the schema of @angular/build:dev-server with docsConfig added.
  // When @angular/build changes its schema, update schema.json with `vitest run -u`.
  it('is the schema of @angular/build:dev-server with docsConfig', async () => {
    const angularBuild = path.dirname(require.resolve('@angular/build/package.json'));
    const angular = JSON.parse(fs.readFileSync(path.join(angularBuild, 'src/builders/dev-server/schema.json'), 'utf8'));
    const schema = {
      ...angular,
      title: 'Docs dev server target',
      description: 'Compiles the docs, watches their sources and runs the Angular dev server. Takes the options of @angular/build:dev-server and docsConfig.',
      properties: {
        docsConfig: {
          type: 'string',
          description: 'The docs config file, relative to the workspace root. Defaults to a docs.config.ts, .mts, .mjs, .js or .json in the root of the project.',
        },
        ...angular.properties,
      },
    };

    await expect(`${JSON.stringify(schema, null, 2)}\n`).toMatchFileSnapshot('./schema.json');
  });
});
