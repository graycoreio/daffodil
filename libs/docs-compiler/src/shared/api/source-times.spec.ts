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
  haveSourcesChanged,
  sourceTimes,
} from './source-times';

describe('sourceTimes', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-source-times-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should tell when a file changes, appears or goes away', () => {
    const packageJson = path.join(root, 'package.json');
    const readme = path.join(root, 'README.md');
    fs.writeFileSync(packageJson, '{}');
    fs.utimesSync(packageJson, 1000, 1000);

    const times = sourceTimes(root, [], [packageJson, readme], 2000000);

    expect(Array.from(times)).toEqual([[readme, -1], [packageJson, 1000000]]);
    expect(haveSourcesChanged(times)).toBe(false);

    fs.writeFileSync(readme, '# Button\n');
    expect(haveSourcesChanged(times)).toBe(true);

    fs.rmSync(readme);
    expect(haveSourcesChanged(times)).toBe(false);

    fs.utimesSync(packageJson, 1500, 1500);
    expect(haveSourcesChanged(times)).toBe(true);

    fs.rmSync(packageJson);
    expect(haveSourcesChanged(times)).toBe(true);
  });

  it('should count a file that was saved while the files were read as changed', () => {
    const packageJson = path.join(root, 'package.json');
    fs.writeFileSync(packageJson, '{}');
    fs.utimesSync(packageJson, 1001, 1001);

    expect(haveSourcesChanged(sourceTimes(root, [], [packageJson], 1000000))).toBe(true);
  });
});
