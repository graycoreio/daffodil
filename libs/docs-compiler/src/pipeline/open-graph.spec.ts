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

  it('should be left out for a kind of page that uses the default image', async () => {
    await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md'], fields: () => ({ kind: 'EXPLANATION' }) }],
      openGraph: { title: 'Acme', fonts: []},
    }).build();

    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8'))).not.toHaveProperty('og');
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
