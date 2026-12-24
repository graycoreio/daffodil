import {
  daffVersioningParseJsonText,
  daffVersioningUpdateJsonText,
} from './json-text';

describe('@daffodil/commerce/versioning | json-text', () => {
  describe('daffVersioningParseJsonText', () => {
    it('parses comments and trailing commas', () => {
      expect(daffVersioningParseJsonText('{\n  // a comment\n  "a": [1, 2,],\n  "b": { "c": true, },\n}\n')).toEqual({ a: [1, 2], b: { c: true }});
    });

    it('throws when the text is not valid JSON', () => {
      expect(() => daffVersioningParseJsonText('{ "a": ')).toThrow();
    });

    it('throws when the text is not a JSON object', () => {
      expect(() => daffVersioningParseJsonText('[]')).toThrowError('The file does not contain a JSON object.');
    });
  });

  describe('daffVersioningUpdateJsonText', () => {
    it('replaces the value of an existing property', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": {\n    "b": ["x"], // keep\n  },\n}\n', [{ path: ['a', 'b'], value: ['y', 'z']}]))
        .toEqual('{\n  "a": {\n    "b": [\n      "y",\n      "z"\n    ], // keep\n  },\n}\n');
    });

    it('adds a property after the last property of its object', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": {\n    "b": 1\n  }\n}\n', [{ path: ['a', 'c'], value: ['y']}]))
        .toEqual('{\n  "a": {\n    "b": 1,\n    "c": [\n      "y"\n    ]\n  }\n}\n');
    });

    it('adds a property to an empty object', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": {}\n}\n', [{ path: ['a', 'c'], value: []}]))
        .toEqual('{\n  "a": {\n    "c": []\n  }\n}\n');
    });

    it('creates the objects of the path that do not exist', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": 1\n}\n', [{ path: ['b', 'c', 'd'], value: ['y']}]))
        .toEqual('{\n  "a": 1,\n  "b": {\n    "c": {\n      "d": [\n        "y"\n      ]\n    }\n  }\n}\n');
    });

    it('indents with tabs when the file does', () => {
      expect(daffVersioningUpdateJsonText('{\n\t"a": 1\n}\n', [{ path: ['b'], value: ['y']}]))
        .toEqual('{\n\t"a": 1,\n\t"b": [\n\t\t"y"\n\t]\n}\n');
    });

    it('removes a property that is followed by another', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": 1,\n  "b": 2\n}\n', [{ path: ['a'], value: undefined }]))
        .toEqual('{\n  "b": 2\n}\n');
    });

    it('removes the last property of an object', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": 1,\n  "b": 2,\n}\n', [{ path: ['b'], value: undefined }]))
        .toEqual('{\n  "a": 1,\n}\n');
    });

    it('removes the only property of an object', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": {\n    "b": 2\n  }\n}\n', [{ path: ['a', 'b'], value: undefined }]))
        .toEqual('{\n  "a": {}\n}\n');
    });

    it('leaves the text alone when the property to remove does not exist', () => {
      expect(daffVersioningUpdateJsonText('{ "a": 1 }', [{ path: ['b', 'c'], value: undefined }])).toEqual('{ "a": 1 }');
    });

    it('applies the edits in order', () => {
      expect(daffVersioningUpdateJsonText('{\n  "a": 1\n}\n', [{ path: ['b'], value: 2 }, { path: ['a'], value: undefined }]))
        .toEqual('{\n  "b": 2\n}\n');
    });

    it('throws when the path goes through a value that is not an object', () => {
      expect(() => daffVersioningUpdateJsonText('{ "a": 1 }', [{ path: ['a', 'b'], value: 2 }])).toThrowError('a is not an object.');
    });
  });
});
