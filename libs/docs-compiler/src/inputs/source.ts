import type { DaffDocsInputLog } from './inputs';
import type { DaffDocsConfig } from '../model/public_api';

/**
 * Where a config that {@link daffDocsLoadConfig} returned came from, so that a build of it can be skipped
 * when none of its inputs changed.
 */
export interface DaffDocsConfigSource {
  /**
   * The absolute path of the config file.
   */
  file: string;
  /**
   * What loading the config read: the config file, the modules that it imported, the tsconfig files,
   * the lockfile, and what the builders read while they set up the sections.
   */
  inputs: DaffDocsInputLog;
  /**
   * The default export of the config file, before its sections were resolved.
   */
  exported: unknown;
  /**
   * Why a build of the config can't be skipped, such as a plugin that is not cacheable.
   */
  untracked?: string;
  /**
   * The parts of the config that hold functions, as they were loaded.
   * A config whose functions were replaced after it was loaded has no source.
   */
  collections: DaffDocsConfig['collections'];
  plugins: DaffDocsConfig['plugins'];
  card: unknown;
}

// the key is the collections of the loaded config, which a copy of the config with other folders keeps
const sources = new WeakMap<object, DaffDocsConfigSource>();

/**
 * Remembers where a loaded config came from.
 */
export const daffDocsSetConfigSource = (config: DaffDocsConfig, source: DaffDocsConfigSource): void => {
  sources.set(config.collections, source);
};

/**
 * Returns where a config came from, if {@link daffDocsLoadConfig} loaded it,
 * and its collections, plugins and Open Graph card are the ones that it loaded.
 */
export const daffDocsConfigSource = (config: DaffDocsConfig): DaffDocsConfigSource | undefined => {
  const source = sources.get(config.collections);
  return source && source.plugins === config.plugins && source.card === config.openGraph?.card ? source : undefined;
};

/**
 * Serializes a value with sorted keys, so that equal values have equal strings.
 * A function is written as its name: the module that defines it is an input of its own.
 */
export const daffDocsStableStringify = (value: unknown): string => {
  const seen = new Set<unknown>();
  const visit = (current: unknown): unknown => {
    if (typeof current === 'function') {
      return `[function ${current.name}]`;
    }
    if (typeof current === 'bigint' || typeof current === 'symbol') {
      return current.toString();
    }
    if (current instanceof RegExp) {
      return `[regexp ${current.toString()}]`;
    }
    if (!current || typeof current !== 'object') {
      return current;
    }
    if (seen.has(current)) {
      return '[circular]';
    }
    seen.add(current);
    const result = Array.isArray(current) || current instanceof Set
      ? Array.from(current, visit)
      : current instanceof Map
        ? Array.from(current, ([key, item]) => [visit(key), visit(item)])
        : Object.fromEntries(Object.keys(current).sort().map((key) => [key, visit((<any>current)[key])]));
    seen.delete(current);
    return result;
  };
  return JSON.stringify(visit(value)) ?? 'undefined';
};
