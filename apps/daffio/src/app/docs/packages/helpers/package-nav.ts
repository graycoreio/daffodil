import { DaffDocsNavList } from '@daffodil/docs-compiler/contract';

const containsPath = (node: DaffDocsNavList, path: string): boolean =>
  node.path === path || !!node.children?.some((child) => containsPath(child, path));

/**
 * Gets the path of the first page of a package.
 * A package that has several guides has no page of its own, so its first guide is used.
 */
export const daffioDocsPackagePath = (pkg: DaffDocsNavList): string => {
  if (pkg.path) {
    return pkg.path;
  }

  for (const child of pkg.children ?? []) {
    const path = daffioDocsPackagePath(child);
    if (path) {
      return path;
    }
  }

  return '';
};

/**
 * Finds the package that has a page at the given path.
 */
export const daffioDocsFindPackage = (index: DaffDocsNavList, path: string): DaffDocsNavList | null =>
  index.children?.find((pkg) => containsPath(pkg, path)) ?? null;

/**
 * Builds the nav list of the guides of a single package.
 * A package that has a single page gets an overview entry for that page.
 */
export const daffioDocsPackageGuideList = (pkg: DaffDocsNavList): DaffDocsNavList => ({
  ...pkg,
  children: pkg.children?.length
    ? pkg.children
    : [{ id: pkg.id, title: 'Overview', path: pkg.path, children: []}],
});
