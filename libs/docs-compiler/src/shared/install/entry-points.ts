import * as path from 'node:path';
import { preProcessFile } from 'typescript';

import {
  daffDocsReadInput,
  daffDocsReadInputFolder,
} from '../../inputs/inputs';

/**
 * An entry point of a package and what its code imports.
 */
export interface InstallEntryPoint {
  /**
   * The path of the entry point in the package, such as `state` or `driver/magento/2.4.7`. The main entry point's is `''`.
   */
  path: string;
  /**
   * The modules that the entry point's bundled code imports, other than relative ones, such as `@ngrx/store` and `@daffodil/core/state`.
   */
  imports: Array<string>;
}

/**
 * Lists the folders of a package that are entry points, the ones with an `ng-package.json`, relative to the package folder.
 */
const entryPointFolders = (folder: string, relative = ''): Array<string> => {
  const entries = daffDocsReadInputFolder(path.join(folder, relative));
  const own = entries.some((entry) => entry.isFile() && entry.name === 'ng-package.json') ? [relative] : [];
  return [
    ...own,
    ...entries
      .filter((entry) => entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.'))
      .flatMap((entry) => entryPointFolders(folder, relative ? `${relative}/${entry.name}` : entry.name)),
  ];
};

/**
 * Returns the modules that a TypeScript file imports or exports from.
 */
const importsOf = (content: string): Array<string> =>
  preProcessFile(content, true, true).importedFiles.map((imported) => imported.fileName);

/**
 * Reads the TypeScript file that a relative import leads to, `<path>.ts` or `<path>/index.ts`.
 * Returns the file and its content, or `undefined` if there is none.
 */
const readModule = (file: string): [string, string] | undefined => {
  for (const candidate of file.endsWith('.ts') ? [file] : [`${file}.ts`, path.join(file, 'index.ts')]) {
    const content = daffDocsReadInput(candidate);
    if (content !== undefined) {
      return [candidate, content];
    }
  }
  return undefined;
};

/**
 * Returns the modules, other than relative ones, that an entry file imports, and that the files it imports relatively import.
 * These are the files that ng-packagr bundles into the entry point.
 */
const bundledImports = (entryFile: string): Array<string> => {
  const imports = new Set<string>();
  const seen = new Set<string>();
  const queue = [entryFile];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    const module = readModule(file);
    if (!module || seen.has(module[0])) {
      continue;
    }
    seen.add(module[0]);
    importsOf(module[1]).forEach((imported) => {
      if (imported.startsWith('.')) {
        queue.push(path.join(path.dirname(module[0]), imported));
      } else if (!imported.startsWith('/')) {
        imports.add(imported);
      }
    });
  }
  return Array.from(imports).sort();
};

/**
 * Returns the entry file of an entry point folder, from its `ng-package.json`, or ng-packagr's default, `src/public_api.ts`.
 */
const entryFileOf = (folder: string): string => {
  let entryFile: string | undefined;
  try {
    entryFile = JSON.parse(daffDocsReadInput(path.join(folder, 'ng-package.json')) ?? '{}').lib?.entryFile;
  } catch {
    entryFile = undefined;
  }
  return path.join(folder, entryFile ?? 'src/public_api.ts');
};

/**
 * Reads the entry points of a package folder, the folders with an `ng-package.json`,
 * and what the code that ng-packagr bundles into each imports:
 * its entry file, from its `ng-package.json`, and the files that it imports relatively.
 *
 * @param folder the absolute path of the package folder.
 */
export const readInstallEntryPoints = (folder: string): Array<InstallEntryPoint> =>
  entryPointFolders(folder).map((relative) => ({
    path: relative,
    imports: bundledImports(entryFileOf(path.join(folder, relative))),
  }));

/**
 * Returns the name of the package that a module belongs to, such as `@ngrx/store` for `@ngrx/store/testing`.
 */
export const packageOfModule = (module: string): string =>
  module.split('/').slice(0, module.startsWith('@') ? 2 : 1).join('/');
