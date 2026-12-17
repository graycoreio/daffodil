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

import { exampleCollections } from './index';
import { examples } from './plugin';
import { daffDocsCreateCompiler } from '../../../pipeline/compile';
import { daffDocsRoutes } from '../../../plugins/routes';
import { daffDocsSearchIndex } from '../../../plugins/search-index';


describe('examples', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-examples-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should embed each example in the docs that show its source and write no file for it', async () => {
    fs.mkdirSync(path.join(root, 'libs/design-examples/button/src/basic-button'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/button'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.ts'), 'const a = 1;');
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.html'), '<p>Hi</p>');
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/public_api.ts'), 'export {};');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n\n<example name="basic-button"></example>\n');
    const sections = [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }];

    const result = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [
        { name: 'design', base: 'libs/design', include: ['**/*.md'], fields: (record) => ({ examples: record.examples }) },
        ...exampleCollections(sections),
      ],
      plugins: [examples(sections)],
    }).build();

    expect(result.written).toEqual(['design/button.json']);
    expect(JSON.parse(fs.readFileSync(path.join(root, 'dist/design/button.json'), 'utf8')).examples).toEqual({
      'basic-button': {
        id: 'basic-button',
        docType: 'design-example',
        name: 'basic-button',
        element: 'basic-button-example',
        files: [
          {
            name: 'basic-button.component.html',
            content: '<span class="hljs-tag">&lt;<span class="hljs-name">p</span>&gt;</span>Hi<span class="hljs-tag">&lt;/<span class="hljs-name">p</span>&gt;</span>',
            language: 'html',
          },
          {
            name: 'basic-button.component.ts',
            content: '<span class="hljs-keyword">const</span> a = <span class="hljs-number">1</span>;',
            language: 'typescript',
          },
        ],
      },
    });
  });

  it('should fail the build when a doc shows an example that does not exist', async () => {
    fs.mkdirSync(path.join(root, 'libs/design-examples/button/src/basic-button'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/button'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.ts'), 'const a = 1;');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n\n<example name="round-button"></example>\n');
    const sections = [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }];

    await expect(daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'design', base: 'libs/design', include: ['**/*.md']}, ...exampleCollections(sections)],
      plugins: [examples(sections)],
    }).build()).rejects.toThrow('/libs/design/button/README.md shows the example "round-button", which does not exist');
  });

  it('should not add examples to the search index or the routes', async () => {
    fs.mkdirSync(path.join(root, 'libs/design-examples/button/src/basic-button'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.ts'), 'const a = 1;');
    const sections = [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }];

    const result = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: exampleCollections(sections),
      plugins: [
        examples(sections),
        daffDocsSearchIndex({ output: (record) => `search-index/${record.outputPath}` }),
        daffDocsRoutes({ output: 'routes.txt' }),
      ],
    }).build();

    expect(result.written).toEqual(['routes.txt']);
    expect(fs.readFileSync(path.join(root, 'dist/routes.txt'), 'utf8')).toEqual('\n');
  });

  it('should only read the example file that changed and only write the docs that show it', async () => {
    fs.mkdirSync(path.join(root, 'libs/design-examples/button/src/basic-button'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design-examples/button/src/disabled-button'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/button'), { recursive: true });
    fs.mkdirSync(path.join(root, 'libs/design/badge'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.ts'), 'const a = 1;');
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/disabled-button/disabled-button.component.ts'), 'const b = 2;');
    fs.writeFileSync(path.join(root, 'libs/design/button/README.md'), '# Button\n\n<example name="basic-button"></example>\n');
    fs.writeFileSync(path.join(root, 'libs/design/badge/README.md'), '# Badge\n\n<example name="disabled-button"></example>\n');
    const sections = [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }];
    const compiler = daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [
        { name: 'design', base: 'libs/design', include: ['**/*.md'], fields: (record) => ({ examples: record.examples }) },
        ...exampleCollections(sections),
      ],
      plugins: [examples(sections)],
    });
    await compiler.build();

    const unchanged = await compiler.build();
    fs.writeFileSync(path.join(root, 'libs/design-examples/button/src/basic-button/basic-button.component.ts'), 'const a = 10;');
    const changed = await compiler.build();

    expect(unchanged.written).toEqual([]);
    expect(changed.stats.extracted).toEqual(1);
    expect(changed.written).toEqual(['design/button.json']);
  });
});
