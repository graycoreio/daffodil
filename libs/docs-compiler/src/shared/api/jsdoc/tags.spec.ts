import {
  describe,
  expect,
  it,
} from 'vitest';

import { JSDOC_TAG_DEFINITIONS } from './tag-defs';
import {
  createTagExtractor,
  createTagParser,
} from './tags';

describe('createTagParser', () => {
  it('should split the description from the tags', () => {
    const parse = createTagParser(JSDOC_TAG_DEFINITIONS);

    const tags = parse('Adds an item.\n\n@param item the item to add\n@returns the cart', 3);

    // the blank line before the first tag stays in the description
    expect(tags.description).toEqual('Adds an item.\n');
    expect(tags.tags.map((tag) => [tag.tagName, tag.description, tag.startingLine])).toEqual([
      ['param', 'item the item to add', 5],
      ['returns', 'the cart', 6],
    ]);
  });

  it('should not find tags in fenced code', () => {
    const parse = createTagParser(JSDOC_TAG_DEFINITIONS);

    const tags = parse('Use it like this:\n```ts\n@Component({})\n```', 1);

    expect(tags.tags).toEqual([]);
    expect(tags.description).toEqual('Use it like this:\n```ts\n@Component({})\n```');
  });

  it('should keep unknown tags as bad tags', () => {
    const parse = createTagParser(JSDOC_TAG_DEFINITIONS);

    const tags = parse('@notatag text', 1);

    expect(tags.tags).toEqual([]);
    expect(tags.badTags.map((tag) => tag.tagName)).toEqual(['notatag']);
  });
});

describe('createTagExtractor', () => {
  it('should set the values of the tags on the doc', () => {
    const parse = createTagParser(JSDOC_TAG_DEFINITIONS);
    const extract = createTagExtractor(JSDOC_TAG_DEFINITIONS, []);
    const doc: Record<string, any> = { id: 'cart', tags: parse('A cart.\n@deprecated use the order\n@see DaffOrder', 1) };

    extract(doc);

    expect(doc.deprecated).toEqual('use the order');
    expect(doc.see).toEqual(['DaffOrder']);
  });
});
