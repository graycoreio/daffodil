import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  arraySerializer,
  indexerFactory,
  serializeFactory,
} from './serialize';

describe('serializeFactory', () => {
  it('should copy the listed fields and the composed fields, and leave out the rest', () => {
    interface Out {
      kind: string;
      a: number;
      b: number;
    }
    const serialize = serializeFactory<Out>()(['b', 'a'], {}, [() => ({ kind: 'API' })]);

    expect(serialize({ a: 1, c: 3, b: 2 })).toEqual({ kind: 'API', a: 1, b: 2 });
  });

  it('should keep a field as it is when its child serializer returns a falsy value', () => {
    interface Out {
      children: string;
      items: number;
    }
    const serialize = serializeFactory<Out>()([], { children: () => '', items: (items: Array<number>) => items.length }, []);

    expect(serialize({ children: ['x'], items: [1, 2]})).toEqual({ children: ['x'], items: 2 });
  });

  it('should leave out a listed field that the doc does not have', () => {
    interface Out {
      name: string;
      deprecated?: string;
    }
    const serialize = serializeFactory<Out>()(['name', 'deprecated'], {}, []);

    expect(serialize({ name: 'DaffCart' })).toEqual({ name: 'DaffCart' });
  });

  it('should not compile when a required key of the output is not covered', () => {
    interface Out {
      name: string;
      slug: string;
    }

    // @ts-expect-error `slug` is required and neither listed nor composed
    const serialize = serializeFactory<Out>()(['name'], {}, []);

    expect(serialize({ name: 'DaffCart', slug: 'daff-cart' })).toEqual({ name: 'DaffCart' });
  });

  it('should not compile when a listed field is not a key of the output', () => {
    interface Out {
      name: string;
    }

    // @ts-expect-error `title` is not a key of the output
    const serialize = serializeFactory<Out>()(['name', 'title'], {}, []);

    expect(serialize({ name: 'DaffCart', title: 'Cart' })).toEqual({ name: 'DaffCart', title: 'Cart' });
  });
});

describe('arraySerializer', () => {
  it('should turn a missing list into an empty one', () => {
    expect(arraySerializer((n: number) => n * 2)(undefined)).toEqual([]);
    expect(arraySerializer((n: number) => n * 2)([1, 2])).toEqual([2, 4]);
  });
});

describe('indexerFactory', () => {
  it('should collect the extra indices of the children', () => {
    interface Entry {
      name: string;
      members?: number;
    }
    const index = indexerFactory<Entry>()(['name'], {
      members: (members: Array<string>) => ({ doc: members.length, extraIndices: members.map((name) => ({ name })) }),
    }, []);

    expect(index({ name: 'DaffCart', members: ['id', 'items'], other: true })).toEqual({
      doc: { name: 'DaffCart', members: 2 },
      extraIndices: [{ name: 'id' }, { name: 'items' }],
    });
  });

  it('should not compile when a required key of the entry is not covered', () => {
    interface Entry {
      id: string;
      title: string;
    }

    // @ts-expect-error `title` is required and neither listed nor composed
    const index = indexerFactory<Entry>()(['id'], {}, []);

    expect(index({ id: 'cart', title: 'Cart' })).toEqual({ doc: { id: 'cart' }, extraIndices: []});
  });
});
