import { DaffApiType } from '@daffodil/docs-compiler/contract';

import { DaffioDocsApiBaseFragmentComponent } from '../../components/fragments/base/base.component';
import { DaffioDocsApiExamplesFragmentComponent } from '../../components/fragments/examples/examples.component';
import { DaffioDocsApiMethodsFragmentComponent } from '../../components/fragments/methods/methods.component';
import { DaffioDocsApiPropsFragmentComponent } from '../../components/fragments/props/props.component';
import {
  daffioDocsApiFragment,
  DaffioDocsApiFragmentDef,
  DaffioDocsApiFragmentDoc,
} from '../../dynamic-content/fragment.type';

export const DAFFIO_DOCS_API_TYPE_FRAGMENTS: ReadonlyArray<DaffioDocsApiFragmentDef<DaffioDocsApiFragmentDoc<DaffApiType>>> = [
  daffioDocsApiFragment(DaffioDocsApiBaseFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiPropsFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiMethodsFragmentComponent),
  daffioDocsApiFragment(DaffioDocsApiExamplesFragmentComponent),
];
