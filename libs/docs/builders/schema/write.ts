// Writes the schema.json of each docs builder that wraps an Angular builder.
// The build-schemas target runs it from libs/docs: node builders/schema/write.ts builders
// The schemas are written next to the builders, since Nx reads the builders of this workspace from libs/docs.
// Git ignores them. The Nx plugin in nx-plugin.ts also writes them, before Nx runs tasks.

import { daffDocsWriteBuilderSchemas } from './write-builder-schemas.ts';

const outDir = process.argv[2];
if (!outDir) {
  throw new Error('Pass the folder of the builders.');
}

daffDocsWriteBuilderSchemas(outDir);
