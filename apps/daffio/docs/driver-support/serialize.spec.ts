import {
  describe,
  expect,
  it,
} from 'vitest';

import { serializeDriverSupport } from './serialize';

describe('serializeDriverSupport', () => {
  it('should add the title after the matrix', () => {
    const json = JSON.stringify(serializeDriverSupport({
      areas: [],
      platforms: [{ id: 'magento', label: 'Magento', selected: true }],
    }));

    expect(json).toEqual('{"platforms":[{"id":"magento","label":"Magento","selected":true}],"areas":[],"title":"Driver support"}');
  });
});
