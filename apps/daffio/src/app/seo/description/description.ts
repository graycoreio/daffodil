import { ActivatedRouteSnapshot } from '@angular/router';

import { DaffSeoMetaDefinition } from '@daffodil/seo';

import { daffioGetRouteDoc } from '../../core/open-graph/route-doc';

/**
 * Finds the description of a page.
 * A page that shows a doc uses the description of the doc.
 * Any other page uses the `description` in the data of its deepest route that has one.
 * Returns `undefined` for a page without a description.
 */
export const daffioGetRouteDescription = (root: ActivatedRouteSnapshot): string | undefined => {
  let description: string | undefined = daffioGetRouteDoc(root)?.meta?.description;

  if (description) {
    return description;
  }

  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    description = route.data?.['description'] || description;
  }

  return description;
};

/**
 * Builds the `description` tag of a page, which search engines show below the page's title.
 * Returns `undefined` for a page without a description.
 */
export const daffioGetDescriptionMeta = (description: string | undefined): DaffSeoMetaDefinition | undefined =>
  description ? { name: 'description', content: description } : undefined;

/**
 * Builds the `og:description` tag of a page, which link previews show below the page's title.
 * Returns `undefined` for a page without a description.
 */
export const daffioGetOgDescriptionMeta = (description: string | undefined): DaffSeoMetaDefinition | undefined =>
  description ? { property: 'og:description', content: description } : undefined;
