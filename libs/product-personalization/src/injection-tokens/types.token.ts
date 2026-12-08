import { createMultiInjectionToken } from '@daffodil/core';

import { DaffPersonalizationTypeDefinition } from '../models/public_api';

export const {
  /**
   * The registered personalization type definitions.
   * The built-in types are registered by the personalization state and in-memory driver providers.
   * Index them with {@link daffPersonalizationTypeMap} before passing them to the personalization helpers.
   */
  token: DAFF_PERSONALIZATION_TYPES,

  /**
   * Registers personalization type definitions. Use this to add support for a custom type.
   *
   * ```ts
   * providers: [
   *   ...provideDaffPersonalizationTypes(myFileType),
   * ]
   * ```
   */
  provider: provideDaffPersonalizationTypes,
} = createMultiInjectionToken<DaffPersonalizationTypeDefinition<any, any>>('DAFF_PERSONALIZATION_TYPES');

