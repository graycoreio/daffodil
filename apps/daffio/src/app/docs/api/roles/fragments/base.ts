import { DaffApiDocBase } from '@daffodil/docs';

import { DaffioDocsApiBaseFragmentComponent } from '../../components/fragments/base/base.component';
import { DaffioDocsApiExamplesFragmentComponent } from '../../components/fragments/examples/examples.component';
import {
  daffioDocsApiFragment,
  DaffioDocsApiFragmentDef,
} from '../../dynamic-content/fragment.type';

export const DAFFIO_DOCS_API_BASE_FRAGMENTS: ReadonlyArray<DaffioDocsApiFragmentDef<DaffApiDocBase>> = [
  daffioDocsApiFragment(DaffioDocsApiBaseFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiExamplesFragmentComponent),
];
