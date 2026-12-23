import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsWriteBuilderSchemas } from './write-builder-schemas.ts';

describe('daffDocsWriteBuilderSchemas', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'write-builder-schemas-'));
  });

  afterEach(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should write the schema of each builder to the folder of the builder', () => {
    const written = daffDocsWriteBuilderSchemas(outDir);

    expect(written).toEqual([
      path.join(outDir, 'dev-server', 'schema.json'),
      path.join(outDir, 'application', 'schema.json'),
    ]);
    expect(JSON.parse(fs.readFileSync(path.join(outDir, 'application', 'schema.json'), 'utf8')).title).toEqual('Docs application target');
    expect(JSON.parse(fs.readFileSync(path.join(outDir, 'dev-server', 'schema.json'), 'utf8')).title).toEqual('Docs dev server target');
  });

  it('should not write a schema that is already there', () => {
    daffDocsWriteBuilderSchemas(outDir);

    expect(daffDocsWriteBuilderSchemas(outDir)).toEqual([]);
  });

  it('should write a schema again when its content is different', () => {
    daffDocsWriteBuilderSchemas(outDir);
    fs.writeFileSync(path.join(outDir, 'application', 'schema.json'), '{}\n');

    expect(daffDocsWriteBuilderSchemas(outDir)).toEqual([
      path.join(outDir, 'application', 'schema.json'),
    ]);
  });
});
