import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  APP_ID,
  ApplicationConfig,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
  provideRouter,
  TitleStrategy,
  withEnabledBlockingInitialNavigation,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';
import { FaConfig } from '@fortawesome/angular-fontawesome';
import { EffectsModule } from '@ngrx/effects';
import {
  FullRouterStateSerializer,
  StoreRouterConnectingModule,
} from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { DAFF_THEME_INITIALIZER } from '@daffodil/design';
import { provideDaffArticle } from '@daffodil/design/article';
import { withMermaid } from '@daffodil/design/article/mermaid';
import { provideDaffRouterDataServiceConfig } from '@daffodil/router';
import {
  daffSeoRouterMetaProvider,
  provideDaffSeoRouterSchema,
} from '@daffodil/seo/router';

import { appRoutes } from './app.routes';
import { environment } from '../environments/environment';
import { provideDaffioOpenGraph } from './core/open-graph/provider';
import { daffioRouterDataServiceConfig } from './core/router/data-service-config';
import { provideScrollOffset } from './core/scrolling/provide-scroll-offset';
import { provideDaffioSidebarFeature } from './core/sidebar/provider';
import { DaffioTitleStrategy } from './core/title/strategy';
import { provideDaffioCanonical } from './seo/canonical/provider';
import { provideDaffioDescription } from './seo/description/provider';
import { provideDaffioIndexing } from './seo/indexing/provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // eventCoalescing is intentionally left off: it defers change detection past the
    // router's anchor/scroll-restoration step, so the target content isn't rendered
    // yet when the router tries to scroll to it.
    provideZoneChangeDetection(),
    provideAnimations(),
    importProvidersFrom(
      StoreModule.forRoot({}),
      EffectsModule.forRoot(),
      StoreRouterConnectingModule.forRoot({ serializer: FullRouterStateSerializer,
        /*
					They stateKey defines the name of the state used by the router-store reducer.
					This matches the key defined in the map of reducers
				*/
        stateKey: 'router' }),
      StoreDevtoolsModule.instrument({
        maxAge: 25, // Retains last 25 states
        logOnly: environment.production, // Restrict extension to log-only mode
        connectInZone: true,
      }),
      ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
    ),
    provideRouter(
      appRoutes,
      withEnabledBlockingInitialNavigation(),
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      }),
      withRouterConfig({
        onSameUrlNavigation: 'reload',
      }),
    ),
    DAFF_THEME_INITIALIZER,
    provideDaffArticle(
      withMermaid(),
    ),
    {
      provide: APP_ID,
      useValue: 'serverApp',
    },
    provideDaffSeoRouterSchema(),
    daffSeoRouterMetaProvider(),
    provideDaffioOpenGraph(environment.siteUrl),
    provideDaffioDescription(),
    provideDaffioIndexing(environment.indexable),
    provideDaffioCanonical(environment.siteUrl),
    { provide: TitleStrategy, useClass: DaffioTitleStrategy },
    provideHttpClient(withInterceptorsFromDi()),
    provideDaffRouterDataServiceConfig(daffioRouterDataServiceConfig),
    provideDaffioSidebarFeature(),
    provideScrollOffset(),
    // Font Awesome's styles are loaded globally from project.json instead of
    // being inlined into every prerendered page.
    provideAppInitializer(() => {
      inject(FaConfig).autoAddCss = false;
    }),
  ],
};
