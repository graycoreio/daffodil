import { InputSignal } from '@angular/core';

import { DaffBaseDoc } from '@daffodil/docs-compiler/contract';

export interface DaffioDocsDynamicContent<T extends DaffBaseDoc = DaffBaseDoc> {
  doc: InputSignal<T>;
}
