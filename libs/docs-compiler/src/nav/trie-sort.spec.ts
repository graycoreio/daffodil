import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsSortTrie } from './trie-sort';

describe('daffDocsSortTrie', () => {
  it('should sort each level by the sort data for its path', () => {
    const trie = {
      id: '',
      children: [
        { id: 'a', children: []},
        {
          id: 'b',
          children: [
            { id: 'x', children: []},
            { id: 'y', children: []},
          ],
        },
      ],
    };

    expect(daffDocsSortTrie(trie, { '': ['b', 'a'], b: ['y', 'x']})).toEqual({
      id: '',
      children: [
        {
          id: 'b',
          children: [
            { id: 'y', children: []},
            { id: 'x', children: []},
          ],
        },
        { id: 'a', children: []},
      ],
    });
  });

  it('should leave a level without sort data in its order', () => {
    const trie = {
      id: '',
      children: [
        { id: 'b', children: []},
        { id: 'a', children: []},
      ],
    };

    expect(daffDocsSortTrie(trie, {})).toEqual({
      id: '',
      children: [
        { id: 'b', children: []},
        { id: 'a', children: []},
      ],
    });
  });

  it('should throw if the sort data does not list a child', () => {
    const trie = {
      id: '',
      children: [
        { id: 'a', children: []},
        { id: 'b', children: []},
      ],
    };

    expect(() => daffDocsSortTrie(trie, { '': ['a']})).toThrowError('Sort data does not contain a reference to b');
  });
});
