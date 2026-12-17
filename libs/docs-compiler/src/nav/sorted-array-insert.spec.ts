import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsSortedArrayInsert } from './sorted-array-insert';

describe('daffDocsSortedArrayInsert', () => {
  it('inserts an element into a sorted array', () => {
    const array = [0,1,2,3,4,5];
    const element = 6;
    expect(daffDocsSortedArrayInsert(element, array)).toEqual([0,1,2,3,4,5,6]);
  });

  it('sorts least to greatest by default', () => {
    const array = [0,1,2,3];
    const element = 6;
    expect(daffDocsSortedArrayInsert(element, array)).toEqual([0,1,2,3,6]);
  });

  it('sorts strings', () => {
    const array = ['a','b','c'];
    const element = 'd';
    expect(daffDocsSortedArrayInsert(element, array)).toEqual(['a','b','c','d']);
  });

  it('inserts an element into a sorted array with a configurable comparison', () => {
    const array = [0,1,2,3,4,5];
    const element = 6;
    const comparer = (a: number, b: number) => {
      if (a > b) {
        return -1;
      }
      if (a === b) {
        return 0;
      }
      if (a < b) {
        return 1;
      }
      return undefined;
    };
    expect(daffDocsSortedArrayInsert(element, array, comparer)).toEqual([6,0,1,2,3,4,5]);
  });
});
