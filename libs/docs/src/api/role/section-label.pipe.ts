import {
  Pipe,
  PipeTransform,
} from '@angular/core';

import { daffDocsApiRoleGetSectionLabel } from './labels';

@Pipe({
  name: 'daffDocsApiRoleSectionLabel',
})
export class DaffDocsApiRoleSectionLabelPipe implements PipeTransform {
  transform(role: string | undefined) {
    return daffDocsApiRoleGetSectionLabel(role);
  }
}
