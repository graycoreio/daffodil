import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { daffDocsInputExists } from '../inputs/inputs';

/**
 * Finds the nearest `tsconfig.json`, starting at `from` and going up.
 * Returns `undefined` if there is none.
 * The files that it looks for are inputs of the build, since one that appears nearer changes the tsconfig.
 */
export const daffDocsFindTsconfig = (from: string): string | undefined => {
  for (let folder = path.resolve(from); ; folder = path.dirname(folder)) {
    const candidate = path.join(folder, 'tsconfig.json');
    if (daffDocsInputExists(candidate)) {
      return candidate;
    }
    if (path.dirname(folder) === folder) {
      return undefined;
    }
  }
};

/**
 * The functions that are told the URL of every module that the ESM hooks load.
 */
const importListeners = new Set<(url: string) => void>();

/**
 * Registers the tsx hooks for `require` and `import`, and returns a function that removes them.
 */
const register = async (tsconfig: string | undefined): Promise<() => Promise<void>> => {
  const [cjs, esm] = await Promise.all([import('tsx/cjs/api'), import('tsx/esm/api')]);
  // the CommonJS hooks only read the tsconfig from the environment, when they are registered
  const previous = process.env.TSX_TSCONFIG_PATH;
  if (tsconfig) {
    process.env.TSX_TSCONFIG_PATH = tsconfig;
  }
  try {
    const unregisterCjs = cjs.register();
    const unregisterEsm = esm.register({ tsconfig, onImport: (url) => importListeners.forEach((listener) => listener(url)) });
    return async () => {
      unregisterCjs();
      await unregisterEsm();
    };
  } finally {
    if (previous === undefined) {
      delete process.env.TSX_TSCONFIG_PATH;
    } else {
      process.env.TSX_TSCONFIG_PATH = previous;
    }
  }
};

let registration: Promise<() => Promise<void>> | undefined;
let users = 0;

/**
 * The files of the modules that the ESM hooks loaded while a load ran.
 */
export interface DaffDocsModuleLog {
  files: Set<string>;
  /**
   * Whether every module is known to be in `files`.
   */
  complete: boolean;
}

/**
 * How long to wait for the hooks to report the modules that they loaded.
 */
const REPORT_TIMEOUT_MS = 5000;

/**
 * Waits until the hooks reported every module that they loaded so far.
 * The hooks report a module after it loads, in order, so the report of a module that is imported last comes last.
 * Resolves with whether it came in time.
 */
const reported = (): Promise<boolean> => {
  const marker = `data:text/javascript,export default ${JSON.stringify(`${process.pid}:${performance.now()}:${Math.random()}`)}`;
  let resolveReported: (complete: boolean) => void = () => undefined;
  const result = new Promise<boolean>((resolve) => {
    resolveReported = resolve;
  });
  const listener = (url: string) => {
    if (url === marker) {
      resolveReported(true);
    }
  };
  const timeout = setTimeout(() => resolveReported(false), REPORT_TIMEOUT_MS);
  importListeners.add(listener);
  import(marker).catch(() => resolveReported(false));
  return result.finally(() => {
    clearTimeout(timeout);
    importListeners.delete(listener);
  });
};

/**
 * Runs `load` while TypeScript files can be imported and required.
 *
 * The files are compiled by [tsx](https://tsx.is), which also resolves imports without an extension
 * and applies the `paths` of the nearest `tsconfig.json` to the config file.
 * The hooks are removed when `load` settles, so they do not change how the rest of the process loads modules.
 * Calls that overlap share one registration, made with the tsconfig of the first.
 *
 * @param configFile the absolute path of the config file, which the tsconfig is looked up from.
 * @param modules where to add the files of the modules that are imported while `load` runs.
 * Modules that were imported before are not imported again, so they are not added.
 */
export const daffDocsWithTypeScript = async <T>(configFile: string, load: () => Promise<T>, modules?: DaffDocsModuleLog): Promise<T> => {
  users += 1;
  registration ??= register(daffDocsFindTsconfig(path.dirname(configFile)));
  const listener = (url: string) => {
    if (url.startsWith('file:')) {
      modules?.files.add(fileURLToPath(url));
    }
  };
  try {
    await registration;
    if (modules) {
      importListeners.add(listener);
    }
    const loaded = await load();
    if (modules && !await reported()) {
      modules.complete = false;
    }
    return loaded;
  } finally {
    importListeners.delete(listener);
    users -= 1;
    if (users === 0) {
      const done = registration;
      registration = undefined;
      // a registration that failed has nothing to remove
      const unregister = await done?.catch(() => undefined);
      await unregister?.();
    }
  }
};
