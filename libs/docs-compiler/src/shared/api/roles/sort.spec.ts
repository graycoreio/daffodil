import {
  describe,
  expect,
  it,
} from 'vitest';

import { sortByRole } from './sort';

describe('sortByRole', () => {
  it('should list the docs in the order of their roles, and keep the order of docs with the same role', () => {
    expect(sortByRole([
      { name: 'DaffButtonModule', role: 'module' },
      { name: 'DaffIconButtonComponent', role: 'component' },
      { name: 'DaffButtonSize', role: 'type' },
      { name: 'DaffButtonComponent', role: 'component' },
    ])).toEqual([
      { name: 'DaffIconButtonComponent', role: 'component' },
      { name: 'DaffButtonComponent', role: 'component' },
      { name: 'DaffButtonModule', role: 'module' },
      { name: 'DaffButtonSize', role: 'type' },
    ]);
  });

  it('should list docs without a role, or with a role that a builder added, last', () => {
    expect(sortByRole([
      { name: 'testing' },
      { name: 'EmailValidator', role: 'validator' },
      { name: 'MockCart', role: 'mock' },
    ])).toEqual([
      { name: 'MockCart', role: 'mock' },
      { name: 'testing' },
      { name: 'EmailValidator', role: 'validator' },
    ]);
  });

  it('should not change the docs that it is given', () => {
    const docs = [{ role: 'type' }, { role: 'component' }];

    sortByRole(docs);

    expect(docs).toEqual([{ role: 'type' }, { role: 'component' }]);
  });
});
