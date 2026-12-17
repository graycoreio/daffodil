/**
 * The parts of a source path that doc ids leave out.
 */
export const DOC_ID_SEGMENTS: ReadonlyArray<string | RegExp> = [
  'src/',
  'docs/',
  'guides/',
  '/README',
  /\.\w*$/,
];

/**
 * Builds a doc id from a path relative to its collection's base by removing segments.
 * Strings are removed everywhere, regexes once.
 */
export const sanitizeId = (relativePath: string, segments: ReadonlyArray<string | RegExp>): string =>
  segments.reduce<string>(
    (acc, segment) => typeof segment === 'string' ? acc.replaceAll(segment, '') : acc.replace(segment, ''),
    relativePath,
  );

/**
 * The id of the folder that an `index.json` file orders, `''` for the base.
 * `guides/` is left out like it is in doc ids.
 */
export const navOrderId = (relativePath: string): string =>
  relativePath.replace(/index\.json$/, '').replaceAll('guides/', '').replace(/\/$/, '');
