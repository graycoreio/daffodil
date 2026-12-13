import { DaffBaseDoc } from '@daffodil/docs-utils';

import { DaffOgImageCard } from './type';
import { humanize } from '../utils/humanize';
import { pathSegments } from '../utils/path-segments';

/**
 * Builds the text of a doc's Open Graph image from its title, path and breadcrumbs.
 *
 * A doc that belongs to a package gets the package's name as its context, followed by the folders between the package and the doc.
 * A subpackage, such as `@daffodil/order/driver/magento`, gets its package's name as its context, and the rest of its name as its title.
 * Any other doc gets the folders of its path, without the leading `docs` folder.
 */
export const getOgImageCardText = (doc: Pick<DaffBaseDoc, 'title' | 'path' | 'breadcrumbs'>): DaffOgImageCard => {
  const segments = pathSegments(doc.path);
  const pkg = (doc.breadcrumbs || []).find((breadcrumb) => breadcrumb.label.startsWith('@'));

  if (pkg && doc.title.startsWith(`${pkg.label}/`)) {
    return {
      title: doc.title.slice(pkg.label.length + 1),
      context: { text: pkg.label, isPackage: true },
    };
  }

  if (pkg && doc.title !== pkg.label) {
    return {
      title: doc.title,
      context: {
        text: [pkg.label, ...segments.slice(pathSegments(pkg.path).length, -1)].join(' / '),
        isPackage: true,
      },
    };
  }

  return {
    title: doc.title,
    context: {
      text: segments.slice(1, -1).map(humanize).join(' / '),
      isPackage: false,
    },
  };
};
