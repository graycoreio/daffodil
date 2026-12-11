import { DocumentNode } from 'graphql';

import { createMultiInjectionToken } from '@daffodil/core';

export const {
  /**
   * Extra fragments on `CustomizableOptionInterface` that are spread into the product's `options`.
   * Use them to fetch the fields a custom option transform needs.
   */
  token: MAGENTO_PRODUCT_PERSONALIZATION_EXTRA_OPTION_FRAGMENTS,

  /**
   * Provides fragments for {@link MAGENTO_PRODUCT_PERSONALIZATION_EXTRA_OPTION_FRAGMENTS}.
   *
   * ```ts
   * providers: [
   *   ...provideMagentoProductPersonalizationExtraOptionFragments(gql`
   *     fragment fileOption on CustomizableFileOption {
   *       file_value: value { uid file_extension }
   *     }
   *   `),
   * ]
   * ```
   */
  provider: provideMagentoProductPersonalizationExtraOptionFragments,
} = createMultiInjectionToken<DocumentNode>('MAGENTO_PRODUCT_PERSONALIZATION_EXTRA_OPTION_FRAGMENTS');
