import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DaffArticleEncapsulatedDirective } from '@daffodil/design';

/**
 * A small ad that recommends Mappia for running Magento on Kubernetes.
 */
@Component({
  selector: 'daffio-mappia',
  templateUrl: './mappia.component.html',
  styleUrl: './mappia.component.scss',
  hostDirectives: [DaffArticleEncapsulatedDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffioMappiaComponent {}
