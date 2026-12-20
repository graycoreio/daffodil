import {
  Pipe,
  PipeTransform,
} from '@angular/core';

import { daffDocsApiRoleGetTagLabel } from './labels';

@Pipe({
  name: 'daffDocsApiRoleTagLabel',
})
export class DaffDocsApiRoleTagLabelPipe implements PipeTransform {
  transform(role: string | undefined) {
    return daffDocsApiRoleGetTagLabel(role);
  }
}
