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

import { daffDocsCreateCompiler } from './compile';
import { daffDocsResolveConfig } from '../config/resolve';
import { daffDocsTypeScriptApi } from '../config/source';

describe('the Open Graph values of a page', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-open-graph-'));
    fs.mkdirSync(path.join(root, 'docs/guides'), { recursive: true });
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should have the path of its image if the config has openGraph', async () => {
    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      openGraph: { title: 'Acme', fonts: []},
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8')).og).toEqual({ image: 'og/guides/drivers.webp' });
  });

  it('should have the path of its image on an API page', async () => {
    fs.mkdirSync(path.join(root, 'libs/kit/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/kit/package.json'), '{ "name": "@acme/kit" }');
    fs.writeFileSync(path.join(root, 'libs/kit/src/index.ts'), '/**\n * A parser.\n */\nexport class Parser {}\n');
    await daffDocsCreateCompiler(await daffDocsResolveConfig({
      root,
      outDir: 'dist',
      trees: [{ path: '/api', sources: [daffDocsTypeScriptApi({ source: 'libs/*' })]}],
      openGraph: { title: 'Acme', fonts: []},
    }, path.join(root, 'docs.config.ts'))).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/api/kit/p_arser.json'), 'utf8')).og).toEqual({ image: 'og/api/kit/p_arser.webp' });
    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/api/kit.json'), 'utf8')).og).toEqual({ image: 'og/api/kit.webp' });
  });

  it('should be left out if the config has no openGraph', async () => {
    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8'))).not.toHaveProperty('og');
  });
});
