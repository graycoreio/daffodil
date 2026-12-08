import { NgModule } from '@angular/core';

import { DaffSearchProductStateCoreModule } from './core.module';

/**
 * @deprecated in favor of {@link withDaffSearchProduct}, passed to {@link provideDaffSearchState} alongside {@link provideDaffProductState}: `provideDaffProductState(), provideDaffSearchState(withDaffSearchProduct())` Deprecated in version 0.95.0. Will be removed in version 0.98.0.
 */
@NgModule({
  imports: [
    DaffSearchProductStateCoreModule,
  ],
})
export class DaffSearchProductStateModule {
}
