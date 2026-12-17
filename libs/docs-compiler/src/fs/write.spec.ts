import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  daffDocsWriteOutput,
  DaffDocsWriteCache,
} from './write';

describe('daffDocsWriteOutput', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-write-'));
  });

  afterEach(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('should write new files', () => {
    const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);

    expect(result).toEqual({ written: ['guides/a.json'], removed: []});
    expect(fs.readFileSync(path.join(outDir, 'guides/a.json'), 'utf8')).toEqual('{"a":1}');
  });

  it('should not write a file whose content is already on disk', () => {
    daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);
    const before = fs.statSync(path.join(outDir, 'guides/a.json')).mtimeMs;

    const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);

    expect(result).toEqual({ written: [], removed: []});
    expect(fs.statSync(path.join(outDir, 'guides/a.json')).mtimeMs).toEqual(before);
  });

  it('should write a file whose content changed', () => {
    daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);

    const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":2}' }]);

    expect(result).toEqual({ written: ['guides/a.json'], removed: []});
  });

  it('should write a file again if it was deleted', () => {
    daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);
    fs.rmSync(path.join(outDir, 'guides/a.json'));

    const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);

    expect(result).toEqual({ written: ['guides/a.json'], removed: []});
  });

  it('should remove files that the last build wrote and this one did not', () => {
    daffDocsWriteOutput(outDir, [
      { path: 'guides/a.json', content: '{"a":1}' },
      { path: 'guides/b.json', content: '{"b":1}' },
    ]);

    const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);

    expect(result).toEqual({ written: [], removed: ['guides/b.json']});
    expect(fs.existsSync(path.join(outDir, 'guides/b.json'))).toBe(false);
  });

  it('should leave files alone that it did not write', () => {
    fs.mkdirSync(path.join(outDir, 'api'));
    fs.writeFileSync(path.join(outDir, 'api/symbol.json'), '{}');

    daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }]);
    daffDocsWriteOutput(outDir, []);

    expect(fs.existsSync(path.join(outDir, 'api/symbol.json'))).toBe(true);
  });

  describe('with a cache', () => {
    it('should not write a file that it wrote before with the same content', () => {
      const cache: DaffDocsWriteCache = new Map();
      daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);

      const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);

      expect(result).toEqual({ written: [], removed: []});
      expect(cache.get(path.join(outDir, 'guides/a.json'))?.content).toEqual('{"a":1}');
    });

    it('should write a file again that changed on disk since it wrote it', () => {
      const cache: DaffDocsWriteCache = new Map();
      const target = path.join(outDir, 'guides/a.json');
      daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);
      fs.writeFileSync(target, '{"a":22}');

      const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);

      expect(result).toEqual({ written: ['guides/a.json'], removed: []});
      expect(fs.readFileSync(target, 'utf8')).toEqual('{"a":1}');
    });

    it('should remember a file that was already on disk with the same content', () => {
      const cache: DaffDocsWriteCache = new Map();
      fs.mkdirSync(path.join(outDir, 'guides'));
      fs.writeFileSync(path.join(outDir, 'guides/a.json'), '{"a":1}');

      const result = daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);

      expect(result).toEqual({ written: [], removed: []});
      expect(cache.has(path.join(outDir, 'guides/a.json'))).toBe(true);
    });

    it('should forget a file that it removed', () => {
      const cache: DaffDocsWriteCache = new Map();
      daffDocsWriteOutput(outDir, [{ path: 'guides/a.json', content: '{"a":1}' }], cache);

      daffDocsWriteOutput(outDir, [], cache);

      expect(cache.size).toEqual(0);
    });
  });
});
