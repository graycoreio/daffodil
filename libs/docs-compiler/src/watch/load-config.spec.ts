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

import {
  daffDocsConfigFiles,
  daffDocsLoadConfig,
} from './load-config';

describe('daffDocsLoadConfig', () => {
  let cwd: string;

  beforeEach(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-config-'));
  });

  afterEach(() => {
    fs.rmSync(cwd, { recursive: true, force: true });
  });

  it('should load the default export of the given file', async () => {
    fs.writeFileSync(path.join(cwd, 'my.config.mjs'), 'export default { outDir: \'custom\', sections: [] };\n');

    expect(await daffDocsLoadConfig('my.config.mjs', cwd)).toMatchObject({ outDir: 'custom' });
  });

  it('should find docs.config.mjs if no file is given', async () => {
    fs.writeFileSync(path.join(cwd, 'docs.config.mjs'), 'export default { outDir: \'mjs\', sections: [] };\n');
    fs.writeFileSync(path.join(cwd, 'docs.config.js'), 'module.exports = { outDir: \'js\', sections: [] };\n');

    expect(await daffDocsLoadConfig(undefined, cwd)).toMatchObject({ outDir: 'mjs' });
  });

  it('should use a default export that is nested by CommonJS interop', async () => {
    fs.writeFileSync(path.join(cwd, 'docs.config.cjs'), 'exports.default = { outDir: \'cjs\', sections: [] };\n');

    expect(await daffDocsLoadConfig('docs.config.cjs', cwd)).toMatchObject({ outDir: 'cjs' });
  });

  it('should find docs.config.mts before docs.config.mjs', async () => {
    fs.writeFileSync(path.join(cwd, 'docs.config.mts'), 'const outDir: string = \'mts\';\nexport default { outDir, sections: [] };\n');
    fs.writeFileSync(path.join(cwd, 'docs.config.mjs'), 'export default { outDir: \'mjs\', sections: [] };\n');

    expect(await daffDocsLoadConfig(undefined, cwd)).toMatchObject({ outDir: 'mts' });
  });

  it('should read a JSON config', async () => {
    fs.writeFileSync(path.join(cwd, 'docs.config.json'), '{ "outDir": "json", "sections": [] }\n');

    expect(await daffDocsLoadConfig(undefined, cwd)).toMatchObject({ outDir: 'json' });
  });

  it('should load a TypeScript builder that a TypeScript config names by relative path', async () => {
    fs.mkdirSync(path.join(cwd, 'builder'));
    fs.writeFileSync(path.join(cwd, 'builder', 'kind.ts'), 'export enum Kind { Page = \'page\' }\nexport interface Options { name: string }\n');
    fs.writeFileSync(
      path.join(cwd, 'builder', 'index.ts'),
      'import { Kind, Options } from \'./kind\';\n'
      + 'class Builder {\n  constructor(private readonly kind: Kind) {}\n'
      + '  setup = (section: Options) => ({ routes: () => [`/${this.kind}/${section.name}`] });\n}\n'
      + 'export default new Builder(Kind.Page);\n',
    );
    fs.writeFileSync(
      path.join(cwd, 'docs.config.ts'),
      'const outDir: string = \'out\';\n'
      + 'export default { outDir, sections: [{ builder: \'./builder\', source: \'src\', path: \'/docs\', name: \'one\' }] };\n',
    );

    const config = await daffDocsLoadConfig(undefined, cwd);

    expect(config.outDir).toEqual('out');
    expect(config.root).toEqual(cwd);
  });

  it('should fail if the config has no sections', async () => {
    fs.writeFileSync(path.join(cwd, 'docs.config.mjs'), 'export default { outDir: \'out\', collections: [] };\n');

    await expect(daffDocsLoadConfig(undefined, cwd)).rejects.toThrowError('docs.config.mjs has no sections');
  });

  it('should fail if no config file is found', async () => {
    await expect(daffDocsLoadConfig(undefined, cwd)).rejects.toThrowError('No config file found');
  });

  it('should fail if the given file does not exist', async () => {
    await expect(daffDocsLoadConfig('missing.mjs', cwd)).rejects.toThrowError('Config file not found');
  });

  // vitest loads the modules that the config imports itself, so the docs-thread specs of @daffodil/docs, which load a config in a worker, cover them
  it('should list the config file, the tsconfig and the lockfile as the files of the config', async () => {
    fs.writeFileSync(path.join(cwd, 'tsconfig.json'), '{ "compilerOptions": {} }\n');
    fs.writeFileSync(path.join(cwd, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(cwd, 'docs.config.ts'), 'const outDir: string = \'out\';\nexport default { outDir, sections: [] };\n');

    const config = await daffDocsLoadConfig(undefined, cwd);

    expect(daffDocsConfigFiles(config).sort()).toEqual([
      path.join(cwd, 'docs.config.ts'),
      path.join(cwd, 'package-lock.json'),
      path.join(cwd, 'tsconfig.json'),
    ]);
    expect(daffDocsConfigFiles({ ...config, outDir: 'other' })).toEqual(daffDocsConfigFiles(config));
    expect(daffDocsConfigFiles({ outDir: 'out', collections: []})).toEqual([]);
  });

  it('should list the files that a config read before it failed to load', async () => {
    fs.writeFileSync(path.join(cwd, 'tsconfig.json'), '{ "compilerOptions": {} }\n');
    fs.writeFileSync(path.join(cwd, 'docs.config.ts'), 'throw new Error(\'broken config\');\n');

    const error = await daffDocsLoadConfig(undefined, cwd).catch((thrown) => thrown);

    expect(error.message).toEqual('broken config');
    expect(daffDocsConfigFiles(error)).toContain(path.join(cwd, 'docs.config.ts'));
    expect(daffDocsConfigFiles(error)).toContain(path.join(cwd, 'tsconfig.json'));
  });

  it('should list the config file that does not exist for a config that is not found', async () => {
    const error = await daffDocsLoadConfig('missing.mjs', cwd).catch((thrown) => thrown);

    expect(daffDocsConfigFiles(error)).toEqual([path.join(cwd, 'missing.mjs')]);
  });
});
