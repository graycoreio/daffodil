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

import { daffDocsApiBuilder } from './builder';
import type { ApiPipelineConfig } from './daffodil/config';

describe('daffDocsApiBuilder', () => {
  let root: string;
  let pipelines: Array<ApiPipelineConfig>;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-api-builder-'));
    fs.mkdirSync(path.join(root, 'libs/driver/shopify/src'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/driver/shopify/types/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/driver/package.json'), JSON.stringify({ name: '@daffodil/driver' }));
    fs.writeFileSync(path.join(root, 'libs/driver/shopify/src/index.ts'), 'export const a = 1;\n');
    fs.writeFileSync(path.join(root, 'libs/driver/shopify/types/src/index.ts'), 'export interface B {}\n');
    pipelines = [];
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const setup = (exclude?: Array<string>) => daffDocsApiBuilder('api').setup(
    { source: 'libs/*', path: '/docs/api', exclude },
    {
      root,
      outputFolder: 'docs/api',
      name: '/docs/api',
      shared: (name, create) => name === 'api-docs'
        ? <any>{ addPipeline: (config: ApiPipelineConfig) => pipelines.push(config), routes: () => []}
        : create(),
    },
  );

  it('passes the entry points that exclude matches to the pipeline, relative to the folder of the packages', () => {
    setup(['libs/driver/shopify/types']);

    expect(pipelines[0].exclude).toEqual(['driver/shopify/types/src/index.ts']);
  });

  it('excludes nothing without exclude', () => {
    setup();

    expect(pipelines[0].exclude).toEqual([]);
  });

  it('throws for a glob outside the folder of the packages', () => {
    expect(() => setup(['tools/**/types'])).toThrowError(
      'The API source of /docs/api excludes tools/**/types, which is not in libs, the folder of its packages',
    );
  });

  it('throws when exclude leaves out every entry point', () => {
    expect(() => setup(['libs/driver/**'])).toThrowError(
      'The source of /docs/api found no src/index.ts files in its source, libs/*',
    );
  });
});
