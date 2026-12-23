import * as fs from 'node:fs';
import * as path from 'node:path';

import { daffDocsBuilderSchemas } from './builder-schemas.ts';

/**
 * Writes the `schema.json` of each docs builder that wraps an Angular builder,
 * to the folder of the builder in `outDir`.
 * A schema that is already there with the same content is left alone.
 *
 * Returns the files it wrote.
 */
export const daffDocsWriteBuilderSchemas = (outDir: string): Array<string> =>
  Object.entries(daffDocsBuilderSchemas()).flatMap(([builder, schema]) => {
    const file = path.join(outDir, builder, 'schema.json');
    const content = `${JSON.stringify(schema, null, 2)}\n`;
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) {
      return [];
    }

    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    return [file];
  });
