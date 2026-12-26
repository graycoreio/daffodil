import {
  existsSync,
  readdirSync,
} from 'node:fs';

import { magentoCompareVersions } from './compare.ts';
import { parseMagentoVersion } from './parse.ts';
import type { MagentoVersionString } from './type.ts';

/**
 * Whether a string, such as the name of a directory, is a version of Magento.
 */
export const isMagentoVersionString = (version: string): version is MagentoVersionString => !!parseMagentoVersion(version);

/**
 * Lists the versions of Magento that a directory has an entry point for, oldest first.
 * An entry point is a directory that is named for a version, such as `2.4.7` or `2.4.7-p1`.
 * Gives nothing when the directory does not exist.
 */
export const magentoVersionsIn = (directory: string): Array<MagentoVersionString> => existsSync(directory)
  ? readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter(isMagentoVersionString)
    .sort((a, b) => magentoCompareVersions(parseMagentoVersion(a), parseMagentoVersion(b)))
  : [];
