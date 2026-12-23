// Writes the schema.json of each docs builder that wraps an Angular builder.
// The build-schemas target runs it from libs/docs: node builders/schema/write.ts builders
// The schemas are written next to the builders, since Nx reads the builders of this workspace from libs/docs.
// They are committed, since Nx reads the schema of every builder of a run before it runs a task.
// Run the target and commit the result when @angular/build changes its schemas.

import * as fs from 'node:fs';
import * as path from 'node:path';

import { daffDocsBuilderSchemas } from './builder-schemas.ts';

const outDir = process.argv[2];
if (!outDir) {
  throw new Error('Pass the folder of the builders.');
}

Object.entries(daffDocsBuilderSchemas()).forEach(([builder, schema]) => {
  fs.mkdirSync(path.join(outDir, builder), { recursive: true });
  fs.writeFileSync(path.join(outDir, builder, 'schema.json'), `${JSON.stringify(schema, null, 2)}\n`);
});
