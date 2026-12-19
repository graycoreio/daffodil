import * as path from 'node:path';

import type { DaffDocsSassItem } from './item.type';
import { processSassDocData } from './value-parser';
import { daffDocsGlob } from '../../fs/glob';
import { daffDocsReadInput } from '../../inputs/inputs';

/**
 * The parts of SassDoc that the builder uses. SassDoc has no types.
 */
interface SassDoc {
  ensureEnvironment: (config: object) => object;
  Parser: new (env: object) => {
    parse: (code: string, id: string) => Array<DaffDocsSassItem>;
    postProcess: (data: Array<DaffDocsSassItem>) => Promise<Array<DaffDocsSassItem>>;
  };
}

/**
 * The `.scss` files of a folder that the builder reads.
 */
export interface DaffDocsSassFiles {
  /**
   * The folder, relative to the root.
   */
  folder: string;
  include: Array<string>;
  exclude: Array<string>;
}

/**
 * Lists the `.scss` files that a source reads, relative to its folder.
 *
 * @param root the absolute path of the root.
 */
export const daffDocsSassFiles = (files: DaffDocsSassFiles, root: string): Array<string> =>
  daffDocsGlob(files.include, files.exclude, path.resolve(root, files.folder));

/**
 * Parses the `///` comments of `.scss` files with SassDoc, and parses the values of their variables.
 * The files are read with the compiler's helpers, so that they are inputs of the build.
 * Items come in SassDoc's order: by group, then by file, then by line.
 *
 * @param root the absolute path of the root.
 */
export const daffDocsReadSass = async (files: DaffDocsSassFiles, root: string): Promise<Array<DaffDocsSassItem>> => {
  // SassDoc is only loaded by a build that has a Sass source
  // @ts-expect-error SassDoc has no types
  const loaded = await import('sassdoc');
  // the named exports of the CommonJS module are on the module or on its default export, depending on the loader
  const sassdoc: SassDoc = loaded.Parser ? loaded : loaded.default;
  const parser = new sassdoc.Parser(sassdoc.ensureEnvironment({ verbose: false }));
  const folder = path.resolve(root, files.folder);

  const items = daffDocsSassFiles(files, root).flatMap((file) =>
    parser.parse(daffDocsReadInput(path.join(folder, file)) ?? '', path.basename(file))
      .map((item) => ({ ...item, file: { path: file, name: path.basename(file) }})),
  );

  // SassDoc leaves out what it can't tell the kind of, such as a comment that documents nothing
  return processSassDocData(await parser.postProcess(items.filter((item) => item.context.type !== 'unknown')));
};
