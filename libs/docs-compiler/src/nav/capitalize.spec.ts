import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsCapitalize } from './capitalize';

describe('daffDocsCapitalize', () => {
  it('should capitalize the first letter of a string', () => {
    expect(daffDocsCapitalize('myword')).toEqual('Myword');
  });

  it('should not crash if the string is null', () => {
    expect(daffDocsCapitalize(<string><unknown>null)).toEqual(null);
  });
});
