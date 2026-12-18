import { DaffioDocsApiBaseFragmentComponent } from '../../components/fragments/base/base.component';
import { DaffioDocsApiExamplesFragmentComponent } from '../../components/fragments/examples/examples.component';
import {
  daffioDocsApiFragment,
  DaffioDocsApiFragmentDef,
  DaffioDocsApiFragmentDoc,
} from '../../dynamic-content/fragment.type';

export const DAFFIO_DOCS_API_BASE_FRAGMENTS: ReadonlyArray<DaffioDocsApiFragmentDef<DaffioDocsApiFragmentDoc>> = [
  daffioDocsApiFragment(DaffioDocsApiBaseFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiExamplesFragmentComponent),
];
