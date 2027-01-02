import { ActivatedRouteSnapshot } from '@angular/router';

import { DaffBaseDoc } from '@daffodil/docs-compiler/contract';

import { daffioGetBreadcrumbSchema } from './schema';

/**
 * Adds the `BreadcrumbList` schema of a doc to the data of the route that resolves it,
 * where `provideDaffSeoRouterSchema` looks for the schema of a page.
 * A doc without breadcrumbs leaves the route as it is.
 *
 * Call it from the resolver of the doc.
 * The router merges what a route resolves into the route's data after its resolvers finish,
 * so data set while resolving is kept.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 * @param route the route that resolves the doc.
 * @param doc the doc that the page shows.
 */
export const daffioSetRouteBreadcrumbSchema = (siteUrl: string, route: ActivatedRouteSnapshot, doc: DaffBaseDoc): void => {
  const schema = daffioGetBreadcrumbSchema(siteUrl, doc);

  if (!schema) {
    return;
  }

  route.data = {
    ...route.data,
    daffSeoData: {
      ...route.data?.['daffSeoData'],
      schema,
    },
  };
};
