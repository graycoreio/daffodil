import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

import verifyDriversExecutor from './executor.ts';

describe('@daffodil/tools-drivers | verifyDriversExecutor', () => {
  const run = (workspace: string) => verifyDriversExecutor(
    { platform: 'magento', packages: 'packages' },
    { root: join(import.meta.dirname, 'test-data', workspace) },
  );
  /**
   * The lines that a spy was called with, without their colors.
   */
  const lines = (spy: jasmine.Spy): Array<string> => spy.calls.allArgs().map(([line]) => stripVTControlCharacters(line));
  let log: jasmine.Spy;
  let error: jasmine.Spy;

  beforeEach(() => {
    log = spyOn(process.stdout, 'write');
    error = spyOn(console, 'error');
  });

  it('succeeds when a driver compiles with the types of every version that it serves', async () => {
    expect(await run('compatible')).toEqual({ success: true });
    expect(lines(log)).toEqual([
      '✔ @daffodil/product 2.4.7: compiles with the types of magento 2.4.7\n',
      '✔ @daffodil/product 2.4.7: compiles with the types of magento 2.4.8\n',
    ]);
  });

  it('fails when a driver does not compile with the types of a version that it serves', async () => {
    expect(await run('incompatible')).toEqual({ success: false });
    expect(lines(log)).toEqual([
      '✔ @daffodil/product 2.4.7: compiles with the types of magento 2.4.7\n',
    ]);
    expect(lines(error)[0]).toContain('! @daffodil/product 2.4.7: does not compile with the types of magento 2.4.8');
    expect(lines(error)[0]).toContain('TS2322');
  });

  it('fails when no driver of a package serves a supported version', async () => {
    expect(await run('unserved')).toEqual({ success: false });
    expect(lines(error)).toEqual([
      '! @daffodil/product: no driver serves magento 2.4.7',
      '! A driver does not meet the compatibility rule.',
    ]);
    expect(lines(log)).toEqual([
      '✔ @daffodil/product 2.4.8: compiles with the types of magento 2.4.8\n',
    ]);
  });

  it('does not verify a package that does not import the types of the platform', async () => {
    expect(await run('unused')).toEqual({ success: true });
    expect(lines(log)).toEqual([
      '⚠ @daffodil/product: not verified, does not import @daffodil/platform-types-magento/auto\n',
    ]);
  });
});
