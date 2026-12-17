import {
  describe,
  expect,
  it,
} from 'vitest';

import { embedExamples } from './embed';

describe('embedExamples', () => {
  it('should embed the examples of the doc collection by id, in the order the doc shows them', () => {
    const records = embedExamples([
      {
        collection: 'design',
        type: 'component',
        id: '/docs/design/components/button',
        title: 'Button',
        contents: '<example name="disabled-button"></example><example name="basic-button"></example>',
      },
      {
        collection: 'design-examples',
        type: 'example',
        id: 'basic-button',
        title: 'basic-button',
        example: { id: 'basic-button', docType: 'design-example', name: 'basic-button', element: 'basic-button-example', files: []},
      },
      {
        collection: 'design-examples',
        type: 'example',
        id: 'disabled-button',
        title: 'disabled-button',
        example: { id: 'disabled-button', docType: 'design-example', name: 'disabled-button', element: 'disabled-button-example', files: []},
      },
    ], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }]);

    expect(records[0]).toEqual({
      collection: 'design',
      type: 'component',
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '<example name="disabled-button"></example><example name="basic-button"></example>',
      examples: {
        'disabled-button': { id: 'disabled-button', docType: 'design-example', name: 'disabled-button', element: 'disabled-button-example', files: []},
        'basic-button': { id: 'basic-button', docType: 'design-example', name: 'basic-button', element: 'basic-button-example', files: []},
      },
    });
    expect(Object.keys(<object>records[0].examples)).toEqual(['disabled-button', 'basic-button']);
  });

  it('should leave a doc alone that shows no source', () => {
    const doc = {
      collection: 'guides',
      type: 'article',
      id: '/docs/guides/platforms/magento',
      title: 'Magento',
      contents: '<example name="mappia" simple></example>',
    };

    expect(embedExamples([doc], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }])).toEqual([doc]);
  });

  it('should leave a guide alone that shows an example of a component library', () => {
    const guide = {
      collection: 'guides',
      type: 'article',
      id: '/docs/guides/buttons',
      title: 'Buttons',
      contents: '<example name="basic-button"></example>',
    };
    const example = {
      collection: 'design-examples',
      type: 'example',
      id: 'basic-button',
      title: 'basic-button',
      example: { id: 'basic-button', docType: 'design-example', name: 'basic-button', element: 'basic-button-example', files: []},
    };

    expect(embedExamples([guide, example], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }])[0]).toEqual(guide);
  });

  it('should fail when a guide shows an example that does not exist', () => {
    expect(() => embedExamples([
      {
        collection: 'guides',
        type: 'article',
        id: '/docs/guides/buttons',
        title: 'Buttons',
        sourcePath: '/docs/guides/buttons.md',
        contents: '<example name="basic-buton"></example>',
      },
    ], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }])).toThrowError('/docs/guides/buttons.md shows the example "basic-buton", which does not exist');
  });

  it('should fail with the doc and the id of every example that does not exist', () => {
    expect(() => embedExamples([
      {
        collection: 'design',
        type: 'component',
        id: '/docs/design/components/sidebar',
        title: 'Sidebar',
        sourcePath: '/libs/design/sidebar/README.md',
        contents: '<example name="fixed-and-over-sidebar"></example>',
      },
      {
        collection: 'storefront',
        type: 'component',
        id: '/docs/storefront/components/carousel',
        title: 'Carousel',
        sourcePath: '/libs/storefront/carousel/README.md',
        contents: '<example name="basic-button"></example>',
      },
      {
        collection: 'design-examples',
        type: 'example',
        id: 'basic-button',
        title: 'basic-button',
        example: { id: 'basic-button', docType: 'design-example', name: 'basic-button', element: 'basic-button-example', files: []},
      },
    ], [
      { collection: 'design-examples', base: 'libs/design-examples', docs: 'design' },
      { collection: 'storefront-examples', base: 'libs/storefront-examples', docs: 'storefront' },
    ])).toThrow([
      'Docs show examples that do not exist:',
      '  /libs/design/sidebar/README.md shows the example "fixed-and-over-sidebar", which does not exist',
      '  /libs/storefront/carousel/README.md shows the example "basic-button", which does not exist',
    ].join('\n'));
  });

  it('should fail with the doc and the element to write instead for every old example tag', () => {
    expect(() => embedExamples([
      {
        collection: 'design',
        type: 'component',
        id: '/docs/design/components/button',
        title: 'Button',
        sourcePath: '/libs/design/button/README.md',
        contents: '<p><daff-docs-example-viewer example="basic-button"></daff-docs-example-viewer></p>',
      },
      {
        collection: 'guides',
        type: 'article',
        id: '/docs/guides/platforms/magento',
        title: 'Magento',
        sourcePath: '/docs/guides/platforms/magento.md',
        contents: '<p><daff-docs-example-viewer example="mappia" simple></daff-docs-example-viewer></p>',
      },
    ], [{ collection: 'design-examples', base: 'libs/design-examples', docs: 'design' }])).toThrow([
      'Docs use the old example tag:',
      '  /libs/design/button/README.md uses <daff-docs-example-viewer example="basic-button">, which is no longer read. Write <example name="basic-button"></example> instead',
      '  /docs/guides/platforms/magento.md uses <daff-docs-example-viewer example="mappia" simple>, which is no longer read. Write <example name="mappia" simple></example> instead',
    ].join('\n'));
  });
});
