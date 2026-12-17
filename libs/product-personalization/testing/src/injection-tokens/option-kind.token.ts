import { createServicesInjectionToken } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

export const {
  /**
   * The factories that {@link DaffPersonalizationOptionKindFactory} picks from.
   * The built-in option factories are registered by `provideDaffProductPersonalizationTesting`.
   */
  token: DAFF_PERSONALIZATION_OPTION_KIND_FACTORIES,

  /**
   * Registers option factories for {@link DaffPersonalizationOptionKindFactory}. Use this to generate custom option types.
   */
  provider: provideDaffPersonalizationOptionKindFactories,
} = createServicesInjectionToken<DaffModelFactory<DaffPersonalizationOptionBase>>(
  'DAFF_PERSONALIZATION_OPTION_KIND_FACTORIES',
  { providedIn: 'root' },
);
