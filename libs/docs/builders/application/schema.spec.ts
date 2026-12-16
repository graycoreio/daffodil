import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  describe,
  expect,
  it,
} from 'vitest';

describe('the @daffodil/docs:application schema', () => {
  // schema.json is the schema of @angular/build:application with the docs options added.
  // When @angular/build changes its schema, update schema.json with `vitest run -u`.
  it('is the schema of @angular/build:application with the docs options', async () => {
    const angularBuild = path.dirname(require.resolve('@angular/build/package.json'));
    const angular = JSON.parse(fs.readFileSync(path.join(angularBuild, 'src/builders/application/schema.json'), 'utf8'));
    const schema = {
      ...angular,
      title: 'Docs application target',
      description: 'Compiles the docs, then builds the app with the docs as assets. Takes the options of @angular/build:application and the docs options.',
      properties: {
        docsConfig: {
          type: 'string',
          description: 'The docs config file, relative to the workspace root. Defaults to a docs.config.ts, .mts, .mjs, .js or .json in the root of the project.',
        },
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
        ...angular.properties,
      },
    };

    await expect(`${JSON.stringify(schema, null, 2)}\n`).toMatchFileSnapshot('./schema.json');
  });
});
