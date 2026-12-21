import { ActivatedRouteSnapshot } from '@angular/router';

import { DaffBaseDoc } from '@daffodil/docs-compiler/contract';

/**
 * Finds the doc that the deepest route with a resolved doc shows.
 * Returns `undefined` for pages that don't show a doc.
 */
export const daffioGetRouteDoc = (root: ActivatedRouteSnapshot): DaffBaseDoc | undefined => {
  let doc: DaffBaseDoc | undefined;

  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    doc = route.data?.['doc'] || doc;
  }

  return doc;
};
