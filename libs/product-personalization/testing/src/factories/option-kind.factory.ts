import {
  Inject,
  Injectable,
} from '@angular/core';

import { sample } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

import { DAFF_PERSONALIZATION_OPTION_KIND_FACTORIES } from '../injection-tokens/public_api';

/**
 * Creates personalization options of a random registered type.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizationOptionKindFactory extends DaffModelFactory<DaffPersonalizationOptionBase> {
  constructor(
    @Inject(DAFF_PERSONALIZATION_OPTION_KIND_FACTORIES) private kindFactories: Array<DaffModelFactory<DaffPersonalizationOptionBase>>,
  ) {
    super(null);
  }

  create(partial: Partial<DaffPersonalizationOptionBase> = {}): DaffPersonalizationOptionBase {
    if (!this.kindFactories.length) {
      throw new Error('No personalization option factories are registered. Provide them with `provideDaffProductPersonalizationTesting` or `provideDaffPersonalizationOptionKindFactories`.');
    }

    return sample(this.kindFactories).create(partial);
  }
}
