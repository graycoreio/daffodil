import {
  describe,
  expect,
  it,
} from 'vitest';

import { deriveExamples } from './derive';

describe('deriveExamples', () => {
  it('should group the files of an example in the order of their paths', () => {
    const records = deriveExamples([
      {
        collection: 'design-examples',
        type: 'example-file',
        id: 'modal/src/basic-modal/modal-content.component.ts',
        title: 'modal-content.component.ts',
        relativePath: 'modal/src/basic-modal/modal-content.component.ts',
        example: 'basic-modal',
        file: { name: 'modal-content.component.ts', content: 'b', language: 'typescript' },
      },
      {
        collection: 'design-examples',
        type: 'example-file',
        id: 'modal/src/basic-modal/basic-modal.component.ts',
        title: 'basic-modal.component.ts',
        relativePath: 'modal/src/basic-modal/basic-modal.component.ts',
        example: 'basic-modal',
        file: { name: 'basic-modal.component.ts', content: 'a', language: 'typescript' },
      },
    ], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }]);

    expect(records).toEqual([{
      collection: 'design-examples',
      type: 'example',
      id: 'basic-modal',
      title: 'basic-modal',
      example: {
        id: 'basic-modal',
        docType: 'design-example',
        name: 'basic-modal',
        element: 'basic-modal-example',
        files: [
          { name: 'basic-modal.component.ts', content: 'a', language: 'typescript' },
          { name: 'modal-content.component.ts', content: 'b', language: 'typescript' },
        ],
      },
    }]);
  });

  it('should keep each section in its own collection and skip other records', () => {
    const records = deriveExamples([
      {
        collection: 'design-examples',
        type: 'example-file',
        id: 'button/src/basic-button/basic-button.component.ts',
        title: 'basic-button.component.ts',
        relativePath: 'button/src/basic-button/basic-button.component.ts',
        example: 'basic-button',
        file: { name: 'basic-button.component.ts', content: 'a', language: 'typescript' },
      },
      {
        collection: 'storefront-examples',
        type: 'example-file',
        id: 'carousel/src/basic-carousel/basic-carousel.component.ts',
        title: 'basic-carousel.component.ts',
        relativePath: 'carousel/src/basic-carousel/basic-carousel.component.ts',
        example: 'basic-carousel',
        file: { name: 'basic-carousel.component.ts', content: 'b', language: 'typescript' },
      },
      { collection: 'guides', type: 'article', id: 'drivers', title: 'Drivers' },
    ], [
      { collection: 'design-examples', base: 'libs/design-examples', docs: 'design' },
      { collection: 'storefront-examples', base: 'libs/storefront-examples', docs: 'storefront' },
    ]);

    expect(records.map((record) => [record.collection, record.id, record.outputPath])).toEqual([
      ['design-examples', 'basic-button', undefined],
      ['storefront-examples', 'basic-carousel', undefined],
    ]);
  });
});
