import { DaffioDocsApiBaseFragmentComponent } from '../../components/fragments/base/base.component';
import { DaffioDocsApiExamplesFragmentComponent } from '../../components/fragments/examples/examples.component';
import {
  DaffioDocsApiParamsFragmentComponent,
  DaffioDocsApiParamsFragmentDoc,
} from '../../components/fragments/params/params.component';
import {
  daffioDocsApiFragment,
  DaffioDocsApiFragmentDef,
} from '../../dynamic-content/fragment.type';

export const DAFFIO_DOCS_API_FUNCTION_FRAGMENTS: ReadonlyArray<DaffioDocsApiFragmentDef<DaffioDocsApiParamsFragmentDoc>> = [
  daffioDocsApiFragment(DaffioDocsApiBaseFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiParamsFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiExamplesFragmentComponent),
];
