import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  classifyOutputFile,
  isOwnFormatFile,
  type OutputFamily,
  type OutputLayout,
  outputTopFolders,
  validateOutputFile,
} from './validate';

/**
 * A problem with one output file.
 */
export interface OutputProblem {
  /**
   * The path of the file relative to the output folder.
   */
  file: string;
  message: string;
}

/**
 * The result of checking an output tree.
 */
export interface OutputCheck {
  /**
   * The number of files of each family.
   */
  counts: Partial<Record<OutputFamily, number>>;
  problems: Array<OutputProblem>;
  /**
   * Files of folders whose builders write a format of their own. They are not checked.
   */
  ownFormat: Array<string>;
  /**
   * Files that belong to no family and to no folder of their own format. Each one is a failure, since nothing says what it should contain.
   */
  unclassified: Array<string>;
}

const listFiles = (folder: string, base: string = folder): Array<string> =>
  fs.readdirSync(folder, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap((entry) => {
      const entryPath = path.join(folder, entry.name);
      return entry.isDirectory() ? listFiles(entryPath, base) : [path.relative(base, entryPath).split(path.sep).join('/')];
    });

/**
 * Checks the files of a build against the contract of their family.
 * The layout says where the trees and outputs of the build wrote their files and what they are.
 * Every file in the top folders of the layout, such as `docs` for `/docs/guides`, is checked,
 * except the files of folders that a builder writes in a format of its own, which have no `output`.
 *
 * @param outDir the output folder of the build.
 * @param projectRoot the absolute path of the repo. A file that contains it depends on the machine that built it.
 */
export const checkOutput = (outDir: string, layout: OutputLayout, projectRoot?: string): OutputCheck => {
  const result: OutputCheck = { counts: {}, problems: [], ownFormat: [], unclassified: []};
  const files = [
    ...outputTopFolders(layout)
      .filter((top) => fs.existsSync(path.join(outDir, top)))
      .flatMap((top) => fs.statSync(path.join(outDir, top)).isDirectory() ? listFiles(path.join(outDir, top), outDir) : [top]),
    ...layout.routesFile && !layout.routesFile.includes('/') && fs.existsSync(path.join(outDir, layout.routesFile)) ? [layout.routesFile] : [],
  ];

  files.forEach((file) => {
    const family = classifyOutputFile(file, layout);
    if (!family) {
      (isOwnFormatFile(file, layout) ? result.ownFormat : result.unclassified).push(file);
      return;
    }
    result.counts[family] = (result.counts[family] ?? 0) + 1;
    const content = fs.readFileSync(path.join(outDir, file), 'utf8');
    result.problems.push(...validateOutputFile(family, content, file).map((message) => ({ file, message })));
    if (projectRoot && content.includes(projectRoot)) {
      result.problems.push({ file, message: `contains the absolute path of the repo, ${projectRoot}` });
    }
  });

  return result;
};

/**
 * Formats the result of a check for the console.
 */
export const formatOutputCheck = (check: OutputCheck): string => [
  ...Object.entries(check.counts).map(([family, count]) => `${family}: ${count}`),
  ...check.ownFormat.length ? [`not checked, written in a builder's own format: ${check.ownFormat.length}`] : [],
  ...check.problems.map(({ file, message }) => `${file}: ${message}`),
  ...check.unclassified.map((file) => `${file}: belongs to no family`),
  `${check.problems.length} problems, ${check.unclassified.length} unclassified files`,
].join('\n');
