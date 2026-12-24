import { DaffIdentifiable } from '@daffodil/core';

import { DaffRouteData } from './route-data';
import { DaffExternalRouteType } from './route-type';

/**
 * A `DaffExternallyResolvedUrl` describes the relationship between a "type" of route
 * as determined by an external platform and a URI.
 *
 * @example
 * ```ts
 * export const resolvedRoute: DaffExternallyResolvedUrl = {
 *  id: "id-of-resource",
 * 	url: "some/path/to-a-resource",
 * 	type: "RESOURCE_TYPE",
 * 	code: 200
 * }
 * ```
 */
export interface DaffExternallyResolvedUrl extends DaffIdentifiable {
  /**
   * The URL that will be used for the path of the route inserted
   * into the Angular routing config.
   * Should not contain URL fragments, query parameters, or leading slashes.
   */
  url: string;

  /**
   * The type of the route
   *
   * @see {@link DaffExternalRouteType}
   */
  type: DaffExternalRouteType;

  /**
   * The HTTP status code for the resolvable route.
   */
  code: number;

  /**
   * Additional route data. Note that this is not guaranteed to come from
   * the driver, its only available when the driver makes it available.
   */
  data?: DaffRouteData;
}

/**
 * The resolution of a URL that the external platform has no route for.
 */
export interface DaffExternalRouterNotFoundResolution {
  id: null;
  url: null;
  type: null;
  code: 404;
}

/**
 * The resolution of a URL by an external platform:
 * a {@link DaffExternallyResolvedUrl}, or a {@link DaffExternalRouterNotFoundResolution}
 * if the platform has no route for the URL.
 * The `url` of a resolution is `null` only if the platform has no route for the URL.
 */
export type DaffExternallyResolvableUrl = DaffExternallyResolvedUrl | DaffExternalRouterNotFoundResolution;
