import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  fileURLToPath,
  pathToFileURL,
} from 'node:url';
import {
  afterAll,
  describe,
  expect,
  it,
} from 'vitest';

import type { DaffDocsBuilder } from '../../src/config/builder';
import type { DaffDocsSiteConfig } from '../../src/config/site';
import { daffDocsWithTypeScript } from '../../src/config/typescript';
import { daffDocsCreateCompiler } from '../../src/pipeline/compile';
import { daffDocsLoadConfig } from '../../src/watch/load-config';
import { checkOutput } from '../check/check';
import type {
  OutputLayout,
  FolderFormat,
} from '../check/validate';

const ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const CONFIG = path.join(ROOT, 'apps/daffio/docs.config.ts');
/**
 * The entry of the compiler that daff.io's config imports. Each entry of the built compiler has its own copy of
 * the builders, so the builders of the config's sources are those that the functions of this entry return.
 */
const COMPILER = path.join(ROOT, 'node_modules/@daffodil/docs-compiler/index.mjs');

/**
 * Returns the format of the files of each built-in builder, by the builder.
 */
const builderFormats = async (): Promise<ReadonlyMap<DaffDocsBuilder<any>, FolderFormat>> => {
  const compiler: typeof import('../../src/index') = await daffDocsWithTypeScript(CONFIG, () => import(pathToFileURL(COMPILER).href));
  const source = { source: '' };
  return new Map<DaffDocsBuilder<any>, FolderFormat>([
    [compiler.daffDocsMarkdown(source).builder, 'pages'],
    [compiler.daffDocsPackages(source).builder, 'pages'],
    [compiler.daffDocsAngularComponents(source).builder, 'pages'],
    [compiler.daffDocsTypeScriptApi(source).builder, 'api'],
    [compiler.daffDocsAngularApi(source).builder, 'api'],
    [compiler.daffDocsDaffodilApi(source).builder, 'api'],
  ]);
};

describe('the docs of daff.io', () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-daffio-'));

  afterAll(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should match the contract', async () => {
    const site = await daffDocsWithTypeScript(CONFIG, async (): Promise<DaffDocsSiteConfig> => (await import(pathToFileURL(CONFIG).href)).default);
    const config = await daffDocsLoadConfig(CONFIG, ROOT);
    const formats = await builderFormats();
    await daffDocsCreateCompiler({ ...config, outDir }, { force: true }).build();
    // the files of each source are in the folder of its tree, and the file of an output is at its path
    const layout: OutputLayout = {
      folders: [
        ...site.trees.flatMap((tree) => tree.sources.map((source) => ({ path: tree.path, builder: source.builder }))),
        ...(site.outputs ?? []).map((output) => ({ path: output.path, builder: output.builder })),
      ].map(({ path: urlPath, builder }) => ({
        path: urlPath,
        output: formats.get(builder),
      })),
      routesFile: config.routesFile,
    };

    const check = checkOutput(outDir, layout, ROOT);

    // the problems and the unclassified files are listed when the test fails
    expect({ problems: check.problems, unclassified: check.unclassified }).toEqual({ problems: [], unclassified: []});
    expect(Object.keys(check.counts).sort()).toEqual(['api-doc', 'api-nav-list', 'nav-index', 'nav-list', 'page', 'routes', 'search-entry']);
  }, 180_000);
});
