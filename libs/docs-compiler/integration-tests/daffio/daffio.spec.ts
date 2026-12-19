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

import type { DaffDocsSiteConfig } from '../../src/config/section';
import { daffDocsWithTypeScript } from '../../src/config/typescript';
import { daffDocsCreateCompiler } from '../../src/pipeline/compile';
import { daffDocsLoadConfig } from '../../src/watch/load-config';
import { checkOutput } from '../check/check';
import type {
  OutputLayout,
  SectionFormat,
} from '../check/validate';

/**
 * The format of the files of each built-in builder.
 */
const FORMATS: Readonly<Record<string, SectionFormat>> = {
  '@daffodil/docs-compiler/markdown': 'pages',
  '@daffodil/docs-compiler/packages': 'pages',
  '@daffodil/docs-compiler/angular-components': 'pages',
  '@daffodil/docs-compiler/typescript-api': 'api',
  '@daffodil/docs-compiler/angular-api': 'api',
  '@daffodil/docs-compiler/daffodil-api': 'api',
};

const ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const CONFIG = path.join(ROOT, 'apps/daffio/docs.config.ts');

describe('the docs of daff.io', () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-daffio-'));

  afterAll(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should match the contract', async () => {
    const site = await daffDocsWithTypeScript(CONFIG, async (): Promise<DaffDocsSiteConfig> => (await import(pathToFileURL(CONFIG).href)).default);
    const config = await daffDocsLoadConfig(CONFIG, ROOT);
    await daffDocsCreateCompiler({ ...config, outDir }, { force: true }).build();
    // the checker checks each source's files at the path of its tree, and an output's file at its path
    const layout: OutputLayout = {
      sections: [
        ...site.trees.flatMap((tree) => tree.sources.map((source) => ({ path: tree.path, builder: source.builder }))),
        ...(site.outputs ?? []).map((output) => ({ path: output.path, builder: output.builder })),
      ].map(({ path: urlPath, builder }) => ({
        path: urlPath,
        output: typeof builder === 'string' ? FORMATS[builder] : undefined,
      })),
      routesFile: config.routesFile,
    };

    const check = checkOutput(outDir, layout, ROOT);

    // the problems and the unclassified files are listed when the test fails
    expect({ problems: check.problems, unclassified: check.unclassified }).toEqual({ problems: [], unclassified: []});
    expect(Object.keys(check.counts).sort()).toEqual(['api-doc', 'api-nav-list', 'nav-index', 'page', 'routes', 'search-entry']);
  }, 180_000);
});
