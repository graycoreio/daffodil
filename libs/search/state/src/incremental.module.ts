import {
  ModuleWithProviders,
  NgModule,
} from '@angular/core';
import { EffectsModule } from '@ngrx/effects';

import {
  DaffSearchStateConfig,
  provideDaffSearchStateConfig,
  DAFF_SEARCH_STATE_CONFIG_DEFAULT,
} from './config/public_api';
import { DaffSearchIncrementalEffects } from './effects/incremental.effects';
import { DaffSearchStateModule } from './search.module';

/**
 * @deprecated in favor of {@link withDaffSearchIncremental}, passed to {@link provideDaffSearchState}: `provideDaffSearchState(withDaffSearchIncremental())`. Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    EffectsModule.forFeature([
      DaffSearchIncrementalEffects,
    ]),
    DaffSearchStateModule,
  ],
})
export class DaffSearchIncrementalStateModule {
  static withConfig(config: DaffSearchStateConfig = DAFF_SEARCH_STATE_CONFIG_DEFAULT): ModuleWithProviders<DaffSearchIncrementalStateModule> {
    return {
      ngModule: DaffSearchIncrementalStateModule,
      providers: [
        provideDaffSearchStateConfig(config),
      ],
    };
  }
}
