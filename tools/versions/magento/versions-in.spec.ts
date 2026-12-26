import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  isMagentoVersionString,
  magentoVersionsIn,
} from './versions-in.ts';

describe('isMagentoVersionString', () => {
  it('should accept a version and a patch of a version', () => {
    expect(isMagentoVersionString('2.4.7')).toBeTrue();
    expect(isMagentoVersionString('2.4.7-p3')).toBeTrue();
  });

  it('should reject anything else', () => {
    expect(isMagentoVersionString('auto')).toBeFalse();
    expect(isMagentoVersionString('2.4')).toBeFalse();
  });
});

describe('magentoVersionsIn', () => {
  let directory: string;

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'versions-in-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true });
  });

  it('should list the directories that are named for a version, oldest first', () => {
    ['2.4.10', '2.4.9', '2.4.9-p1', 'auto', 'src'].forEach((name) => mkdirSync(join(directory, name)));
    writeFileSync(join(directory, '2.4.8'), '');

    expect(magentoVersionsIn(directory)).toEqual(['2.4.9', '2.4.9-p1', '2.4.10']);
  });

  it('should give nothing for a directory that does not exist', () => {
    expect(magentoVersionsIn(join(directory, 'missing'))).toEqual([]);
  });
});
