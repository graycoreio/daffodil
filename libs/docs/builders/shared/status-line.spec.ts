import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { daffDocsStatusLine } from './status-line.ts';

describe('daffDocsStatusLine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('animates the dots on one line in a terminal, and clears it before the next write', () => {
    const written: Array<string> = [];
    const errors: Array<string> = [];
    const out = <NodeJS.WriteStream><unknown>{ isTTY: true, write: (text: string) => written.push(text) };
    const err = <NodeJS.WriteStream><unknown>{ isTTY: true, write: (text: string) => errors.push(text) };
    const status = daffDocsStatusLine(out, [err], {});

    status.start('Reloading docs');
    vi.advanceTimersByTime(900);
    err.write('Docs config failed to load\n');
    vi.advanceTimersByTime(900);
    out.write('docs: up to date\n');

    expect(written).toEqual([
      '\r\x1b[2K\x1b[34mReloading docs\x1b[39m.',
      '\r\x1b[2K\x1b[34mReloading docs\x1b[39m..',
      '\r\x1b[2K\x1b[34mReloading docs\x1b[39m...',
      '\r\x1b[2K\x1b[34mReloading docs\x1b[39m.',
      '\r\x1b[2K',
      'docs: up to date\n',
    ]);
    expect(errors).toEqual(['Docs config failed to load\n']);
    expect(vi.getTimerCount()).toEqual(0);
  });

  it('does not color the text in a terminal when NO_COLOR is set, and clears its line when it stops', () => {
    const written: Array<string> = [];
    const out = <NodeJS.WriteStream><unknown>{ isTTY: true, write: (text: string) => written.push(text) };
    const status = daffDocsStatusLine(out, [], { NO_COLOR: '1' });

    status.start('Reloading docs');
    status.stop();
    status.stop();

    expect(written).toEqual(['\r\x1b[2KReloading docs.', '\r\x1b[2K']);
    expect(vi.getTimerCount()).toEqual(0);
  });

  it('prints one plain line outside a terminal', () => {
    const written: Array<string> = [];
    const out = <NodeJS.WriteStream><unknown>{ isTTY: false, write: (text: string) => written.push(text) };
    const status = daffDocsStatusLine(out, [], {});

    status.start('Reloading docs');
    vi.advanceTimersByTime(900);
    status.stop();

    expect(written).toEqual(['Reloading docs...\n']);
    expect(vi.getTimerCount()).toEqual(0);
  });
});
