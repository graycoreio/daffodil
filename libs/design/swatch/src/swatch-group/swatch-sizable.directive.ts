import { Directive } from '@angular/core';

import {
  DaffSizableDirective,
  DaffSizeLargeType,
  DaffSizeMediumType,
  DaffSizeSmallType,
} from '@daffodil/design';

/**
 * The sizes that {@link DaffSwatchGroupComponent} supports.
 */
export type DaffSwatchSize = DaffSizeSmallType | DaffSizeMediumType | DaffSizeLargeType;

/**
 * Sets the size of {@link DaffSwatchGroupComponent}.
 */
@Directive({})
export class DaffSwatchSizableDirective extends DaffSizableDirective<DaffSwatchSize> {}
