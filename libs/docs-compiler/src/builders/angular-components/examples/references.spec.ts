import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  exampleReferences,
  oldExampleTags,
  sourceExampleIds,
} from './references';

describe('exampleReferences', () => {
  it('should list the example elements in order with whether they are simple', () => {
    expect(exampleReferences([
      '<p>Hi</p>',
      '<example name="basic-button"></example>',
      '<example name="mappia" simple></example>',
      '<example simple name="color-palettes"></example>',
    ].join('\n'))).toEqual([
      { id: 'basic-button', simple: false },
      { id: 'mappia', simple: true },
      { id: 'color-palettes', simple: true },
    ]);
  });

  it('should skip an example element without a name', () => {
    expect(exampleReferences('<example></example>')).toEqual([]);
  });

  it('should not take an attribute that only starts with simple for simple', () => {
    expect(exampleReferences('<example name="a" simpler></example>')).toEqual([
      { id: 'a', simple: false },
    ]);
  });

  it('should not read other elements whose name starts with example', () => {
    expect(exampleReferences('<examples name="a"></examples><example-viewer name="b"></example-viewer>')).toEqual([]);
  });

  it('should not read an attribute that only ends with name', () => {
    expect(exampleReferences('<example data-name="a"></example>')).toEqual([]);
  });

  it('should not read the old tag', () => {
    expect(exampleReferences('<daff-docs-example-viewer example="basic-button"></daff-docs-example-viewer>')).toEqual([]);
  });
});

describe('sourceExampleIds', () => {
  it('should list each example whose source is shown once and leave out simple examples', () => {
    expect(sourceExampleIds([
      '<example name="b"></example>',
      '<example name="a"></example>',
      '<example name="b"></example>',
      '<example name="c" simple></example>',
    ].join(''))).toEqual(['b', 'a']);
  });
});

describe('oldExampleTags', () => {
  it('should give the example element to write for each old tag', () => {
    expect(oldExampleTags([
      '<p><daff-docs-example-viewer example="basic-button"></daff-docs-example-viewer></p>',
      '<p><daff-docs-example-viewer example="mappia" simple></daff-docs-example-viewer></p>',
    ].join('\n'))).toEqual([
      { tag: '<daff-docs-example-viewer example="basic-button">', replacement: '<example name="basic-button"></example>' },
      { tag: '<daff-docs-example-viewer example="mappia" simple>', replacement: '<example name="mappia" simple></example>' },
    ]);
  });

  it('should find nothing in the escaped tag of a code sample', () => {
    expect(oldExampleTags('<code>&lt;daff-docs-example-viewer example=&quot;a&quot;&gt;</code>')).toEqual([]);
  });
});
