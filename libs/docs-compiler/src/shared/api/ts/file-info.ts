import * as path from 'node:path';

import type { TS } from './typescript';

/**
 * Where a declaration comes from.
 */
export interface FileInfo {
  /**
   * The file name that the program gave the source file.
   * It is relative to the base path for files that were reached by relative imports,
   * and absolute for files that were reached through path mappings.
   */
  relativePath: string;
  /**
   * The absolute path of the file.
   */
  filePath: string;
  /**
   * The extension of the file without the dot.
   */
  extension: string;
  /**
   * The path of the file relative to the base path.
   */
  projectRelativePath: string;
  basePath: string;
  /**
   * The zero based line of the start of the declaration, including its leading trivia.
   */
  startLine: number;
  /**
   * The zero based character of the start of the declaration, including its leading trivia.
   */
  startCharacter: number;
  /**
   * The zero based line of the end of the declaration.
   */
  endLine: number;
}

type FilePaths = Pick<FileInfo, 'relativePath' | 'filePath' | 'extension' | 'projectRelativePath' | 'basePath'>;

const pathsOfFiles = new WeakMap<TS.SourceFile, FilePaths>();

/**
 * Returns the paths of a source file. They are computed once, since a file can have thousands of declarations.
 */
const filePaths = (sourceFile: TS.SourceFile, basePath: string): FilePaths => {
  const known = pathsOfFiles.get(sourceFile);
  // programs with different base paths share the files in `node_modules`
  if (known?.basePath === basePath) {
    return known;
  }
  const relativePath = sourceFile.fileName;
  const filePath = path.posix.resolve(basePath, relativePath);
  const paths = {
    relativePath,
    filePath,
    extension: path.posix.extname(filePath).replace(/^\./, ''),
    projectRelativePath: path.posix.relative(basePath, filePath),
    basePath,
  };
  pathsOfFiles.set(sourceFile, paths);
  return paths;
};

/**
 * Describes the file of a declaration.
 */
export const fileInfo = (declaration: TS.Node, basePath: string): FileInfo => {
  const sourceFile = declaration.getSourceFile();
  const start = sourceFile.getLineAndCharacterOfPosition(declaration.pos);
  return {
    ...filePaths(sourceFile, basePath),
    startLine: start.line,
    startCharacter: start.character,
    endLine: sourceFile.getLineAndCharacterOfPosition(declaration.end).line,
  };
};
