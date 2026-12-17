import * as fs from 'node:fs';
import * as path from 'node:path';

import type {
  TS,
  TsModule,
} from './typescript';
import {
  DAFF_DOCS_INPUT_EXISTS,
  daffDocsHash,
  daffDocsLogFile,
} from '../../../inputs/inputs';

export interface TsProgramOptions {
  /**
   * The files of the program, relative to `basePath`.
   */
  fileNames: ReadonlyArray<string>;
  /**
   * The folder that file names are relative to.
   */
  basePath: string;
  compilerOptions: TS.CompilerOptions;
  /**
   * The extensions tried for an import without one, in order.
   */
  extensions?: ReadonlyArray<string>;
  /**
   * The program of the last build, whose unchanged source files are reused.
   */
  oldProgram?: TS.Program;
  /**
   * Reads a source file. Defaults to reading it from disk.
   * It is called with absolute paths and throws for a missing file, like `fs.readFileSync`.
   */
  readFile?: (absolutePath: string) => string;
  /**
   * Whether a file exists, for module resolution. Defaults to looking on disk.
   */
  fileExists?: (absolutePath: string) => boolean;
}

/**
 * Whether a file or folder is in `node_modules`, or is that folder.
 * The lockfile stands in for those files in the inputs of a build.
 */
const isDependency = (file: string): boolean => file.includes('/node_modules/') || file.endsWith('/node_modules');

/**
 * Reads a file from disk. The files of the repository are inputs of the build, whether they exist or not:
 * a file that appears where an import looked for one can change the program.
 */
const readFromDisk = (file: string): string => {
  let content: string;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch (error) {
    const code = (<NodeJS.ErrnoException>error).code;
    if (!isDependency(file) && (code === 'ENOENT' || code === 'ENOTDIR' || code === 'EISDIR')) {
      daffDocsLogFile(file, code === 'EISDIR' ? DAFF_DOCS_INPUT_EXISTS : null);
    }
    throw error;
  }
  if (!isDependency(file)) {
    daffDocsLogFile(file, daffDocsHash(content));
  }
  return content;
};

const existsOnDisk = (file: string): boolean => {
  const exists = fs.existsSync(file);
  if (!isDependency(file)) {
    daffDocsLogFile(file, exists ? DAFF_DOCS_INPUT_EXISTS : null);
  }
  return exists;
};

/**
 * Returns a function that tells whether a folder exists, and looks each folder up once.
 * TypeScript asks it before it looks for files in a folder, such as the `node_modules` folders above a source file,
 * most of which don't exist. Without it, TypeScript looks for every file that could be in them.
 */
const createFolderExists = (): ((folder: string) => boolean) => {
  const known = new Map<string, boolean>();
  return (folder) => {
    // the empty path is the folder of a module that is looked for in the working directory
    const exists = known.get(folder) ?? existsOnDisk(folder || '.');
    known.set(folder, exists);
    return exists;
  };
};

/**
 * The parsed files in `node_modules`, shared by every program of the process. See {@link sharedDependency}.
 */
const sharedDependencies = new Map<string, TS.SourceFile>();

/**
 * Whether a version of TypeScript keeps the module resolutions of a program in the program rather than on its source files.
 * TypeScript does since 5.3.
 */
const keepsResolutionsInProgram = (ts: TsModule): boolean => {
  const [major, minor] = ts.versionMajorMinor.split('.').map(Number);
  return major > 5 || (major === 5 && minor >= 3);
};

/**
 * Returns the key that a parsed file in `node_modules` is shared by, or `undefined` if it can't be shared.
 *
 * Sharing a source file between programs is safe, as the language service of TypeScript does it with its document registry:
 * - The parser, and the binder, which binds a file once, only depend on the text, the name, and the options.
 *   The key holds all of those, and the whole compiler options rather than only the ones that matter.
 * - Each checker keeps what it learns about nodes and symbols in its own tables.
 * - A program sets the name and the paths of a file it loads to the name it asked for. That name is in the key, and
 *   only absolute names are shared, so every program sets the same values. TypeScript asks for files that it resolves
 *   in `node_modules` by their absolute paths, whatever the base path of the program.
 * - The programs keep the module resolutions of a file themselves, in versions of TypeScript that do.
 *
 * Only `node_modules` files are shared. They are most of the parsing, the same in every program, and not inputs of the build.
 * The files of the repository are only reused from the old program.
 */
const sharedDependency = (
  ts: TsModule,
  compilerOptions: TS.CompilerOptions,
  fileName: string,
  file: string,
  sourceFileOptions: TS.ScriptTarget | TS.CreateSourceFileOptions,
): string | undefined => {
  if (!isDependency(file) || !path.posix.isAbsolute(fileName) || !keepsResolutionsInProgram(ts)) {
    return undefined;
  }
  // the options of a source file can hold a function that is derived from the compiler options
  return JSON.stringify([compilerOptions, sourceFileOptions, fileName, file]);
};

/**
 * Creates a compiler host that reads files relative to a base path.
 * The program names each source file with the name it asked for:
 * root files keep their relative names, and files that are reached through a path mapping get absolute names.
 *
 * The host lists no directories, so no `@types` packages are included automatically.
 *
 * @param oldFiles the source files of the last build by name, which are reused if their text is the same.
 * A program keeps its host, so the host must not keep the old program itself.
 */
export const createTsHost = (
  ts: TsModule,
  options: Omit<TsProgramOptions, 'oldProgram'>,
  oldFiles: ReadonlyMap<string, TS.SourceFile> = new Map(),
): TS.CompilerHost => {
  const { basePath } = options;
  const extensions = options.extensions ?? ['.ts', '.js'];
  const readFile = options.readFile ?? readFromDisk;

  // the program names each source file with the name it asked for
  const getSourceFile = (fileName: string, languageVersion: TS.ScriptTarget | TS.CreateSourceFileOptions): TS.SourceFile | undefined => {
    const createSourceFile = (name: string, text: string): TS.SourceFile => {
      const old = oldFiles.get(fileName);
      // an unchanged file is reused, so that the program can reuse what it knew about it
      if (old && old.text === text) {
        return old;
      }
      const key = sharedDependency(ts, options.compilerOptions, fileName, path.posix.resolve(basePath, name), languageVersion);
      if (!key) {
        return ts.createSourceFile(name, text, languageVersion);
      }
      const shared = sharedDependencies.get(key);
      if (shared && shared.text === text) {
        return shared;
      }
      const created = ts.createSourceFile(name, text, languageVersion);
      sharedDependencies.set(key, created);
      return created;
    };

    let resolved = path.posix.resolve(basePath, fileName);
    try {
      return createSourceFile(path.posix.relative(basePath, resolved), readFile(resolved));
    } catch (e) {
      if ((<NodeJS.ErrnoException>e).code === 'EISDIR') {
        return getSourceFile(`${fileName}/index.ts`, languageVersion);
      }
    }
    // try the extensions on the file name without its own
    resolved = path.posix.resolve(basePath, fileName.replace(/\.[^./]+$/, ''));
    const relative = path.posix.relative(basePath, resolved);
    for (const extension of extensions) {
      try {
        return createSourceFile(relative + extension, readFile(resolved + extension));
      } catch {
        // try the next extension
      }
    }
    // TypeScript asks for every file of the old program to see which changed, and a file may have been removed since
    if (oldFiles.has(fileName)) {
      return undefined;
    }
    throw new Error(`No SourceFile found with path ${fileName}`);
  };

  return {
    getSourceFile,
    // the docs read the comments from the text of the files. Versions of TypeScript before 5.3 always parse them
    jsDocParsingMode: ts.JSDocParsingMode?.ParseNone,
    getDefaultLibFileName: (compilerOptions) => path.posix.resolve(path.posix.dirname(ts.sys.getExecutingFilePath()), ts.getDefaultLibFileName(compilerOptions)),
    writeFile: () => {},
    getCurrentDirectory: () => basePath,
    getDirectories: () => [],
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    getCanonicalFileName: (fileName) => ts.sys.useCaseSensitiveFileNames ? fileName : fileName.toLowerCase(),
    getNewLine: () => '\n',
    fileExists: options.fileExists ?? existsOnDisk,
    directoryExists: options.fileExists ? undefined : createFolderExists(),
    readFile: (fileName) => readFile(fileName),
  };
};

/**
 * Creates a program from files relative to a base path.
 * Files are named like the TypeScript reader of Dgeni names them,
 * so that module ids are relative to the base path or absolute in the same cases.
 */
export const createTsProgram = (ts: TsModule, { oldProgram, ...options }: TsProgramOptions): TS.Program => {
  const oldFiles = new Map(oldProgram?.getSourceFiles().map((file) => [file.fileName, file]) ?? []);
  const program = ts.createProgram([...options.fileNames], options.compilerOptions, createTsHost(ts, options, oldFiles), oldProgram);
  // the files that were replaced are not needed anymore, and the program would keep them through its host
  oldFiles.clear();
  return program;
};
