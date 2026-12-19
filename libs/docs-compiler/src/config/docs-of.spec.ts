import {
  describe,
  expectTypeOf,
  it,
} from 'vitest';

import { defineDocsBuilder } from './builder';
import type { DaffDocsOf } from './docs-of';
import {
  daffDocsOutput,
  daffDocsTree,
  defineDocsConfig,
} from './site';
import {
  daffDocsDaffodilApi,
  daffDocsMarkdown,
  daffDocsSource,
} from './source';
import type {
  DaffApiDoc,
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
  DaffApiPackageDoc,
  DaffArticleDoc,
  DaffDocsNavIndex,
} from '../contract';

interface ChangelogDoc {
  version: string;
}

interface MatrixDoc {
  rows: Array<string>;
}

const changelog = defineDocsBuilder<{ since: string }, ChangelogDoc>({
  name: 'changelog',
  setup: () => ({}),
});

const matrix = defineDocsBuilder<object, MatrixDoc>({
  name: 'matrix',
  setup: () => ({}),
});

describe('DaffDocsOf', () => {
  it('should be the docs of the builders of the sources of every tree and output', () => {
    const config = defineDocsConfig({
      outDir: 'dist',
      trees: [
        daffDocsTree({ path: '/guides', sources: [daffDocsMarkdown({ source: 'docs/guides' })]}),
        daffDocsTree({ path: '/changes', sources: [daffDocsSource(changelog, { source: 'CHANGELOG.md', since: '1.0.0' })]}),
      ],
      outputs: [
        daffDocsOutput('/matrix.json', daffDocsSource(matrix, { source: 'libs/*' })),
      ],
    });

    expectTypeOf<DaffDocsOf<typeof config>>().toEqualTypeOf<DaffArticleDoc | DaffDocsNavIndex | ChangelogDoc | MatrixDoc>();
    expectTypeOf<DaffApiDoc>().not.toExtend<DaffDocsOf<typeof config>>();
  });

  it('should be the docs of trees and sources that are written out', () => {
    const config = defineDocsConfig({
      outDir: 'dist',
      trees: [
        { path: '/api', sources: [{ builder: '@daffodil/docs-compiler/daffodil-api', source: 'libs/*' }]},
        { path: '/changes', sources: [daffDocsSource(changelog, { source: 'CHANGELOG.md', since: '1.0.0' })]},
      ],
    });

    expectTypeOf<DaffDocsOf<typeof config>>().toEqualTypeOf<
      DaffApiDoc | DaffApiPackageDoc | DaffDocsNavIndex<DaffApiNavDoc | DaffApiNavPackageDoc> | ChangelogDoc
    >();
  });

  it('should be the docs of the built-in builders of the source functions', () => {
    const config = defineDocsConfig({
      outDir: 'dist',
      trees: [daffDocsTree({ path: '/api', sources: [daffDocsDaffodilApi({ source: 'libs/*' })]})],
    });

    expectTypeOf<DaffDocsOf<typeof config>>().toEqualTypeOf<
      DaffApiDoc | DaffApiPackageDoc | DaffDocsNavIndex<DaffApiNavDoc | DaffApiNavPackageDoc>
    >();
  });
});

describe('the sources of a config', () => {
  it('should check the options of a built-in builder', () => {
    // @ts-expect-error a misspelled option
    daffDocsMarkdown({ source: 'docs', kidn: 'GUIDE' });
    // @ts-expect-error a kind that is not a doc kind
    daffDocsMarkdown({ source: 'docs', kind: 'NOPE' });
    // @ts-expect-error the tree gives the path
    daffDocsMarkdown({ source: 'docs', path: '/docs' });
    defineDocsConfig({
      outDir: 'dist',
      // @ts-expect-error a kind that is not a doc kind, in a source that is written out
      trees: [{ path: '/docs', sources: [{ builder: '@daffodil/docs-compiler/markdown', source: 'docs', kind: 'NOPE' }]}],
    });
    defineDocsConfig({
      outDir: 'dist',
      trees: [{ path: '/docs', sources: [{ builder: '@daffodil/docs-compiler/markdown', source: 'docs', kind: 'GUIDE' }]}],
    });
    defineDocsConfig({
      outDir: 'dist',
      // @ts-expect-error a misspelled built-in builder
      trees: [{ path: '/docs', sources: [{ builder: '@daffodil/docs-compiler/markdwn', source: 'docs' }]}],
    });
  });

  it('should check the options of a builder of your own', () => {
    // @ts-expect-error the wrong type of option
    daffDocsSource(changelog, { source: 'CHANGELOG.md', since: 1 });
    // @ts-expect-error a missing option
    daffDocsSource(changelog, { source: 'CHANGELOG.md' });
  });

  it('should check the keys of a config and its trees', () => {
    // @ts-expect-error a misspelled key of the config
    defineDocsConfig({ outDir: 'dist', trees: [], deadLinkz: 'error' });
    // @ts-expect-error a misspelled key of a tree
    daffDocsTree({ path: '/docs', titel: 'Docs', sources: []});
  });
});
