
import { Provider } from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import { DaffApiDocBase } from '@daffodil/docs';

import { DaffioDocsApiDynamicContentFragments } from './fragment.type';

export interface DaffioDocsApiDynamicContentFragmentInjection<T extends DaffApiDocBase = DaffApiDocBase> extends DaffioDocsApiDynamicContentFragments<T> {
  role: string;
}

export const {
  token: DAFFIO_DOCS_API_DYNAMIC_FRAGMENTS,
  provider: provideDaffioDocsApiDynamicFragments,
} = createMultiInjectionToken<DaffioDocsApiDynamicContentFragmentInjection>('DAFFIO_DOCS_API_DYNAMIC_FRAGMENTS', { factory: () => []});

export const provideDaffioDocsApiDynamicMultiRoleFragment = <T extends DaffApiDocBase = DaffApiDocBase>(fragment: DaffioDocsApiDynamicContentFragments<T>, ...roles: Array<string>): Array<Provider> =>
  roles.map((role) => ({
    provide: DAFFIO_DOCS_API_DYNAMIC_FRAGMENTS,
    useValue: Object.assign({ role }, fragment),
    multi: true,
  }));
