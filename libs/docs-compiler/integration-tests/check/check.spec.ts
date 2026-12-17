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
  checkOutput,
  formatOutputCheck,
} from './check';
import type { OutputLayout } from './validate';

describe('checkOutput', () => {
  let outDir: string;
  let docs: string;
  const layout: OutputLayout = {
    sections: [{ path: '/docs/guides', output: 'pages' }],
    routesFile: 'docs/renderableRoutes.txt',
  };

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-check-'));
    docs = path.join(outDir, 'docs');
    fs.mkdirSync(docs);
  });

  afterEach(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should count the files of each family and report problems and unclassified files', () => {
    fs.mkdirSync(path.join(docs, 'guides'));
    fs.writeFileSync(path.join(docs, 'guides/index.json'), '{"children":[]}');
    fs.writeFileSync(path.join(docs, 'guides/intro.json'), '{"kind":"GUIDE"}');
    fs.writeFileSync(path.join(docs, 'renderableRoutes.txt'), '/docs/guides/intro\n');
    fs.writeFileSync(path.join(docs, 'notes.txt'), 'hi');

    const check = checkOutput(outDir, layout);

    expect(check.counts).toEqual({ 'nav-index': 1, page: 1, routes: 1 });
    expect(check.problems).toEqual([
      { file: 'docs/guides/intro.json', message: 'id: missing required key' },
      { file: 'docs/guides/intro.json', message: 'type: missing required key' },
      { file: 'docs/guides/intro.json', message: 'title: missing required key' },
      { file: 'docs/guides/intro.json', message: 'breadcrumbs: missing required key' },
      { file: 'docs/guides/intro.json', message: 'path: missing required key' },
      { file: 'docs/guides/intro.json', message: 'sourcePath: missing required key' },
      { file: 'docs/guides/intro.json', message: 'contents: missing required key' },
      { file: 'docs/guides/intro.json', message: 'tableOfContents: missing required key' },
      { file: 'docs/guides/intro.json', message: 'type: expected one of article, component, got undefined' },
    ]);
    expect(check.unclassified).toEqual(['docs/notes.txt']);
  });

  it('should leave the files of a section without an output alone and still report a file outside every section', () => {
    fs.writeFileSync(path.join(docs, 'matrix.json'), 'not JSON');
    fs.writeFileSync(path.join(docs, 'renderableRoutes.txt'), '/docs/guides/intro\n');
    fs.writeFileSync(path.join(docs, 'notes.txt'), 'hi');

    const check = checkOutput(outDir, {
      sections: [{ path: '/docs/guides', output: 'pages' }, { path: '/docs/matrix.json' }],
      routesFile: 'docs/renderableRoutes.txt',
    });

    expect(check.counts).toEqual({ routes: 1 });
    expect(check.problems).toEqual([]);
    expect(check.ownFormat).toEqual(['docs/matrix.json']);
    expect(check.unclassified).toEqual(['docs/notes.txt']);
    expect(formatOutputCheck(check)).toEqual([
      'routes: 1',
      'not checked, written in a builder\'s own format: 1',
      'docs/notes.txt: belongs to no family',
      '0 problems, 1 unclassified files',
    ].join('\n'));
  });

  it('should report a file that contains the absolute path of the repo', () => {
    fs.writeFileSync(path.join(docs, 'renderableRoutes.txt'), '/docs/guides/intro\n/home/someone/daffodil/libs/cart\n');

    const check = checkOutput(outDir, layout, '/home/someone/daffodil');

    expect(check.problems).toContainEqual({
      file: 'docs/renderableRoutes.txt',
      message: 'contains the absolute path of the repo, /home/someone/daffodil',
    });
  });

  it('should format a clean check as its counts', () => {
    fs.writeFileSync(path.join(docs, 'renderableRoutes.txt'), '/docs/guides/intro\n');

    expect(formatOutputCheck(checkOutput(outDir, layout))).toEqual('routes: 1\n0 problems, 0 unclassified files');
  });

  it('should check the folders of the sections of the layout, and a routes file in the output folder', () => {
    fs.mkdirSync(path.join(outDir, 'handbook'));
    fs.writeFileSync(path.join(outDir, 'handbook/index.json'), '{"children":[]}');
    fs.writeFileSync(path.join(outDir, 'routes.txt'), '/handbook/intro\n');
    fs.mkdirSync(path.join(outDir, 'other'));
    fs.writeFileSync(path.join(outDir, 'other/notes.txt'), 'hi');

    const check = checkOutput(outDir, { sections: [{ path: '/handbook', output: 'pages' }], routesFile: 'routes.txt' });

    expect(check.counts).toEqual({ 'nav-index': 1, routes: 1 });
    expect(check.problems).toEqual([]);
    expect(check.unclassified).toEqual([]);
  });
});
