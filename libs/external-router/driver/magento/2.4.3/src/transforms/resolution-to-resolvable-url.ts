import {
  daffUriTruncateLeadingSlash,
  daffUriTruncateQueryFragment,
} from '@daffodil/core/routing';
import { DaffExternallyResolvableUrl } from '@daffodil/external-router';
import { DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION } from '@daffodil/external-router/driver';
import {
  magentoTransformRedirectToHttpCode,
  MagentoCategoryRoute,
  MagentoCmsPageRoute,
  MagentoProductRoute,
  MagentoRoute,
} from '@daffodil/external-router/driver/magento';

import { transformSchema } from './schema/transform-schema';

const transformRoute = (
  resolution: MagentoCategoryRoute | MagentoCmsPageRoute | MagentoProductRoute,
  id: string | null | undefined,
  canonicalUrl: string | null | undefined,
  title: string,
): DaffExternallyResolvableUrl => id && resolution.relative_url
  ? {
    id,
    url: daffUriTruncateLeadingSlash(daffUriTruncateQueryFragment(resolution.relative_url)),
    type: resolution.type,
    code: magentoTransformRedirectToHttpCode(resolution.redirect_code),
    data: {
      canonical_url: canonicalUrl ?? undefined,
      title,
      meta_description: resolution.meta_description ?? undefined,
      schema: {
        ...transformSchema(resolution),
      },
    },
  }
  : DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION;

export const transformResolutionToResolvableUrlv243 = (
  resolution: MagentoRoute,
): DaffExternallyResolvableUrl => {
  switch (resolution.type) {
    case 'CMS_PAGE':
      return transformRoute(
        resolution,
        resolution.identifier,
        resolution.url_key,
        resolution.meta_title ?? resolution.title ?? '',
      );
    case 'CATEGORY':
    case 'PRODUCT':
      return transformRoute(
        resolution,
        resolution.uid,
        resolution.canonical_url,
        resolution.meta_title ?? resolution.name ?? '',
      );
    default:
      return DAFF_EXTERNAL_ROUTER_NOT_FOUND_RESOLUTION;
  }
};
