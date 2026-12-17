import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  exampleFileExtractor,
  extractExampleFile,
} from './extractor';

describe('extractExampleFile', () => {
  it('should make a record with the highlighted file', () => {
    expect(extractExampleFile({
      collection: 'design-examples',
      type: 'example-file',
      path: '/libs/design-examples/button/src/basic-button/basic-button.component.html',
      relativePath: 'button/src/basic-button/basic-button.component.html',
      content: '<p>Hi</p>',
    })).toEqual([{
      collection: 'design-examples',
      type: 'example-file',
      id: 'button/src/basic-button/basic-button.component.html',
      title: 'basic-button.component.html',
      sourcePath: '/libs/design-examples/button/src/basic-button/basic-button.component.html',
      relativePath: 'button/src/basic-button/basic-button.component.html',
      example: 'basic-button',
      file: {
        name: 'basic-button.component.html',
        content: '<span class="hljs-tag">&lt;<span class="hljs-name">p</span>&gt;</span>Hi<span class="hljs-tag">&lt;/<span class="hljs-name">p</span>&gt;</span>',
        language: 'html',
      },
    }]);
  });

  it('should make no record for a file outside an example folder', () => {
    expect(extractExampleFile({
      collection: 'design-examples',
      type: 'example-file',
      path: '/libs/design-examples/button/src/public_api.ts',
      relativePath: 'button/src/public_api.ts',
      content: 'export {};',
    })).toEqual([]);
  });
});

describe('exampleFileExtractor', () => {
  it('should only handle files in the example folders of the sections', () => {
    const extractor = exampleFileExtractor([
      { collection: 'design-examples', base: 'libs/design-examples', docs: 'design' },
    ]);

    expect(extractor.test('/libs/design-examples/button/src/basic-button/basic-button.component.ts')).toEqual(true);
    expect(extractor.test('/libs/design-examples/README.md')).toEqual(false);
    expect(extractor.test('/libs/design-examples/button/src/public_api.ts')).toEqual(false);
    expect(extractor.test('/libs/storefront-examples/carousel/src/basic-carousel/basic-carousel.component.ts')).toEqual(false);
  });
});
