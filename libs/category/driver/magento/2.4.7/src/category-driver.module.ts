import { CommonModule } from '@angular/common';
import {
  ModuleWithProviders,
  NgModule,
} from '@angular/core';

import { provideDaffCategoryMagentoDriver } from './provider';

/**
 * A module that provides the {@link DaffMagentoCategoryService} as the {@link DaffCategoryDriver}.
 *
 * @deprecated in favor of {@link provideDaffCategoryMagentoDriver} Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    CommonModule,
  ],
})
export class DaffCategoryMagentoDriverModule {
  static forRoot(): ModuleWithProviders<DaffCategoryMagentoDriverModule> {
    return {
      ngModule: DaffCategoryMagentoDriverModule,
      providers: [
        provideDaffCategoryMagentoDriver(),
      ],
    };
  }
}
