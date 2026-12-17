import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { daffDocsLogBuild } from './log';

describe('daffDocsLogBuild', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should print a summary and then each warning', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    daffDocsLogBuild({
      graph: { records: []},
      files: [],
      written: ['guides/a.json', 'guides/b.json'],
      removed: [],
      warnings: ['first warning', 'second warning'],
      upToDate: false,
      stats: { files: 201, extracted: 1, rendered: 1, outputs: 201, durationMs: 35 },
    });

    expect(log).toHaveBeenCalledWith('docs: 2 written, 0 removed, 1 of 201 files read, 1 rendered in 35ms');
    expect(warn.mock.calls).toEqual([['first warning'], ['second warning']]);
  });

  it('should say that the docs were up to date, and print the warnings of the build that wrote them', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    daffDocsLogBuild({
      graph: { records: []},
      files: ['/work/docs/a.md'],
      written: [],
      removed: [],
      warnings: ['a dead link'],
      upToDate: true,
      stats: { files: 1, extracted: 0, rendered: 0, outputs: 3, durationMs: 12 },
    });

    expect(log).toHaveBeenCalledWith('docs: up to date, checked the inputs and 3 outputs in 12ms');
    expect(warn.mock.calls).toEqual([['a dead link']]);
  });
});
