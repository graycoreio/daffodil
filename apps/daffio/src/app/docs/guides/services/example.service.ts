import {
  EnvironmentProviders,
  Injectable,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  EMPTY,
  Observable,
} from 'rxjs';

import {
  DAFF_DOCS_EXAMPLE_SERVICE,
  DaffDocsExampleServiceInterface,
} from '@daffodil/docs';
import { DaffDocsDesignExample } from '@daffodil/docs-utils';

/**
 * Guides only embed interactive widgets, which have no source files to show.
 */
@Injectable()
export class DaffioGuidesExampleService implements DaffDocsExampleServiceInterface {
  get(): Observable<DaffDocsDesignExample> {
    return EMPTY;
  }
}

export const provideDaffioGuidesExampleService = (): EnvironmentProviders => makeEnvironmentProviders([
  DaffioGuidesExampleService,
  { provide: DAFF_DOCS_EXAMPLE_SERVICE, useExisting: DaffioGuidesExampleService },
]);
