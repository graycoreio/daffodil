import * as path from 'node:path';

import { createInstallReader } from './install';
import {
  type DaffDocInstall,
  type DaffDocInstalls,
  daffDocsInstallCommands,
} from '../../contract';
import type {
  DaffDocsPlugin,
  DaffDocsRecord,
} from '../../model/public_api';
import type { DaffDocsPackageFolder } from '../package-folders';
import type { DaffodilDocRecord } from '../record';

/**
 * The install plugin, which every source that writes pages adds.
 */
export interface InstallPlugin extends DaffDocsPlugin {
  /**
   * Adds package folders, whose packages an `install` element can show. Call it while the sources are set up.
   */
  addPackages: (root: string, folders: ReadonlyArray<DaffDocsPackageFolder>) => void;
  link: NonNullable<DaffDocsPlugin['link']>;
}

/**
 * Matches an `install` element, with the attributes of its opening tag and its contents.
 */
const INSTALL_ELEMENT = /<install\b([^>]*)>([\s\S]*?)<\/install>/g;

/**
 * The characters that a doc's HTML escapes in the text of a code block.
 */
const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': '\'',
};

/**
 * Matches the `package` attribute of an `install` element.
 */
const PACKAGE_ATTRIBUTE = /\bpackage\s*=\s*"([^"]*)"/;

/**
 * Matches the `select` attribute of an `install` element.
 */
const SELECT_ATTRIBUTE = /\bselect\s*=\s*"([^"]*)"/;

/**
 * An `install` element of a doc: the package it shows, `undefined` if it has none, and the options it selects.
 */
interface InstallElement {
  name: string | undefined;
  select: Array<string>;
  /**
   * The commands written in the element, for the sites that don't render it, one per line.
   */
  written: Array<string>;
}

/**
 * Returns the commands written in the contents of an `install` element, one per line, without their HTML.
 */
const writtenCommands = (html: string): Array<string> => html
  .replace(/<[^>]*>/g, '')
  .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
  .split('\n')
  .map((line) => line.trim().replace(/\s+/g, ' '))
  .filter(Boolean);

/**
 * Returns the npm commands that install a package with the features and driver that an element selects.
 */
const npmCommands = (data: DaffDocInstall, select: ReadonlyArray<string>): Array<string> => {
  const commands = daffDocsInstallCommands(data, {
    features: data.features.map((option) => option.id).filter((id) => select.includes(id)),
    driver: data.drivers.find((option) => select.includes(option.id))?.id,
    testing: false,
  }, 'npm');
  return [commands.install, commands.dev].filter((command): command is string => !!command);
};

/**
 * Gives each `install` element of a doc's contents a `package` attribute, the package that the doc belongs to,
 * if it doesn't have one. Returns the contents and the elements.
 */
const withPackages = (record: DaffodilDocRecord): [string, Array<InstallElement>] => {
  const packages: Array<InstallElement> = [];
  const contents = (<string>record.contents).replace(INSTALL_ELEMENT, (element, attributes: string, inner: string) => {
    const own = PACKAGE_ATTRIBUTE.exec(attributes)?.[1];
    packages.push({
      name: own ?? record.package,
      select: (SELECT_ATTRIBUTE.exec(attributes)?.[1] ?? '').split(/\s+/).filter(Boolean),
      written: writtenCommands(inner),
    });
    return own || !record.package ? element : `<install package="${record.package}"${attributes}>${inner}</install>`;
  });
  return [contents, packages];
};

/**
 * Embeds in each doc whose contents have `install` elements the install data of the packages they show, as `installs`.
 * Its page renders each element as the commands that install the package with npm, pnpm and Yarn.
 * An element shows the package of its `package` attribute, or the package that its doc belongs to, such as a package's README,
 * which the plugin then writes as its `package` attribute, so that every element of a page names its package.
 *
 * The contents of an element are what npm and GitHub show, which don't render it: a code block with the npm commands
 * for the features and driver that the element selects.
 *
 * The build fails when an element shows no package, a package that isn't one of the package folders,
 * selects a feature or driver that its package doesn't have, with the ones it has,
 * or writes commands other than the npm commands that the page shows first, with those commands.
 */
export const install = (): InstallPlugin => {
  const folders = new Map<string, string>();
  return {
    name: 'install',
    cacheable: true,
    addPackages: (root, added) => {
      added.forEach((pkg) => {
        if (pkg.packageJson?.name) {
          folders.set(pkg.packageJson.name, path.join(root, pkg.folder));
        }
      });
    },
    link: (graph, context) => {
      const reader = createInstallReader(context.root, folders);
      const errors: Array<string> = [];
      const records = graph.records.map((record: DaffodilDocRecord): DaffDocsRecord => {
        if (typeof record.contents !== 'string' || !record.contents.includes('<install')) {
          return record;
        }
        const [contents, packages] = withPackages(record);
        const installs: DaffDocInstalls = {};
        packages.forEach(({ name, select, written }) => {
          const data = name === undefined ? undefined : installs[name] ?? reader.read(name);
          const source = record.sourcePath ?? record.id;
          if (!data) {
            errors.push(name === undefined
              ? `${source} has an install element with no package attribute, and isn't a package's doc`
              : `${source} installs ${name}, which isn't a package of the docs`);
            return;
          }
          installs[data.name] = data;
          const ids = [...data.features, ...data.drivers].map((option) => option.id);
          const unknown = select.filter((id) => !ids.includes(id));
          unknown.forEach((id) =>
            errors.push(`${source} selects ${id}, which isn't a feature or driver of ${data.name}. It has ${ids.join(', ') || 'none'}`));
          const expected = npmCommands(data, select);
          if (!unknown.length && written.join('\n') !== expected.join('\n')) {
            errors.push(`${source} writes ${written.length ? written.map((command) => `\`${command}\``).join(', ') : 'no command'} in its install element of ${data.name}, `
              + `which npm and GitHub show. Write ${expected.map((command) => `\`${command}\``).join(', ')}`);
          }
        });
        return Object.keys(installs).length ? { ...record, contents, installs } : record;
      });
      if (errors.length) {
        throw new Error(`Docs install packages that they can't:\n${errors.map((line) => `  ${line}`).join('\n')}`);
      }
      return { records };
    },
  };
};
