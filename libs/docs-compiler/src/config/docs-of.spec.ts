import {
  describe,
  expectTypeOf,
  it,
} from 'vitest';

import type { DaffDocsOf } from './docs-of';
import {
  defineDocsBuilder,
  defineDocsConfig,
} from './section';
import type {
  DaffApiDoc,
  DaffArticleDoc,
  DaffDocsNavIndex,
} from '../contract';

interface ChangelogDoc {
  version: string;
}

const changelog = defineDocsBuilder<object, ChangelogDoc>({
  name: 'changelog',
  setup: () => ({}),
});

describe('DaffDocsOf', () => {
  it('should be the docs of the builders of the sections', () => {
    const config = defineDocsConfig({
      outDir: 'dist',
      sections: [
        { builder: '@daffodil/docs-compiler/markdown', source: 'docs/guides', path: '/guides' },
        { builder: changelog, source: 'CHANGELOG.md', path: '/changes' },
      ],
    });

    expectTypeOf<DaffDocsOf<typeof config>>().toEqualTypeOf<DaffArticleDoc | DaffDocsNavIndex | ChangelogDoc>();
    expectTypeOf<DaffApiDoc>().not.toExtend<DaffDocsOf<typeof config>>();
  });

  it('should leave out a builder that a section names by its module', () => {
    const config = defineDocsConfig({
      outDir: 'dist',
      sections: [
        { builder: '@daffodil/docs-compiler/markdown', source: 'docs/guides', path: '/guides' },
        { builder: './changelog', source: 'CHANGELOG.md', path: '/changes' },
      ],
    });

    expectTypeOf<DaffDocsOf<typeof config>>().toEqualTypeOf<DaffArticleDoc | DaffDocsNavIndex>();
  });
});
