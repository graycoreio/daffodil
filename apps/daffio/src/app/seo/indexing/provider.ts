import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';

/**
 * Tells search engines not to index any page of a site that shouldn't be indexed.
 * The tag is added once at startup, so it is part of every prerendered page.
 *
 * Crawlers have to be allowed to fetch a page to see this tag,
 * so don't also block the site in robots.txt.
 *
 * @param indexable whether search engines may index the site.
 */
export const provideDaffioIndexing = (indexable: boolean): EnvironmentProviders => makeEnvironmentProviders(
  indexable ? [] : [
    provideAppInitializer(() => {
      inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    }),
  ],
);
