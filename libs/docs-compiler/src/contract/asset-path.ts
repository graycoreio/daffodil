import { crossOsFilename } from './cross-os-filename';

/**
 * Gets the path of the file that holds the doc of a page, relative to the docs assets folder.
 * The docs build writes the file there and the docs site fetches it from there.
 * The file has the same path as the page, so the file of `/handbook/intro` is `handbook/intro.json`.
 *
 * Capital letters are made safe with `crossOsFilename`,
 * so that two pages whose paths differ only in case have different files on case-insensitive file systems.
 * The file of `/docs/api/cart/DaffCart` is `docs/api/cart/d_affc_art.json`.
 *
 * @param path the URL path of the page, with a leading slash, such as `/docs/api/cart/DaffCart`.
 * @throws if the path has no segments, or a segment that is empty, `.` or `..`,
 * so that a URL can never read a file outside the docs assets folder.
 */
export const daffDocsGetAssetPath = (path: string): string => {
  const segments = path.startsWith('/') ? path.slice(1).split('/') : [];
  if (segments.length < 1 || segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(`${path} is not the path of a page.`);
  }
  return `${crossOsFilename(segments.join('/'))}.json`;
};
