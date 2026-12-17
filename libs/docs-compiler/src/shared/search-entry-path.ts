import { crossOsFilename } from '../contract/cross-os-filename';

/**
 * Gets the path of the file that holds the search index entry of a page, relative to the docs assets folder.
 * The entries have the same layout as the pages, in a `search-index` folder in the first folder of the page's path,
 * so the entry of `/docs/api/cart/DaffCart` is `docs/search-index/api/cart/d_affc_art.json`
 * and the entry of `/handbook/intro` is `handbook/search-index/intro.json`.
 * Capital letters are made safe with `crossOsFilename`, as in `daffDocsGetAssetPath`.
 *
 * @param path the URL path of the page, with a leading slash, such as `/docs/api/cart/DaffCart`.
 * @throws if the path has fewer than two segments, or a segment that is empty, `.` or `..`,
 * so that an entry can never be written outside the docs assets folder.
 * Unlike `daffDocsGetAssetPath`, it needs two segments, because the first one holds the `search-index` folder.
 */
export const daffDocsGetSearchEntryPath = (path: string): string => {
  const segments = path.startsWith('/') ? path.slice(1).split('/') : [];
  if (segments.length < 2 || segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(`${path} is not the path of a page.`);
  }
  const [top, ...page] = segments;
  return `${top}/search-index/${crossOsFilename(page.join('/'))}.json`;
};
